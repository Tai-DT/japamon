import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserJapamonsService } from '../user-japamons/user-japamons.service';
import { UsersService } from '../users/users.service';
import { BattleEnvironmentsService } from '../battle-environments/battle-environments.service';
import { KanjiService } from '../kanji/kanji.service';
import { GrammarService } from '../grammar/grammar.service';
import { CultivationService } from '../cultivation/cultivation.service';
import { ENERGY_COSTS, MASTERY_THRESHOLDS, BATTLE_REWARDS } from '../common/constants';
import { isVipActive, clampMasteryScore } from '../common/helpers';

type BattleType = 'vocab' | 'kanji' | 'writing' | 'grammar';

@Injectable()
export class BattlesService {
  constructor(
    private prisma: PrismaService,
    private userJapamonsService: UserJapamonsService,
    private usersService: UsersService,
    @Inject(forwardRef(() => BattleEnvironmentsService))
    private environmentsService: BattleEnvironmentsService,
    private kanjiService: KanjiService,
    private grammarService: GrammarService,
    @Inject(forwardRef(() => CultivationService))
    private cultivationService: CultivationService,
  ) { }

  async createVocabBattle(
    player1Id: number,
    player1JapamonId: number,
    battleType: BattleType,
    player2Id: number,
    player2JapamonId: number,
  ) {
    // Check PK access
    const player1 = await this.usersService.findById(player1Id);
    if (!this.canAccessPK(player1)) {
      throw new BadRequestException('PK access not unlocked. Complete level test or upgrade to VIP');
    }

    // Check VIP status
    const vipActive = await isVipActive(this.prisma, player1Id);

    // Check energy (skip if VIP)
    if (!vipActive && player1.energy < ENERGY_COSTS.BATTLE) {
      throw new BadRequestException(`Insufficient energy. Need ${ENERGY_COSTS.BATTLE} energy to start a battle.`);
    }

    // Check free attempts
    if (!player1.isPremium && player1.freePkAttempts <= 0) {
      throw new BadRequestException('No free PK attempts remaining');
    }

    // Require opponent
    if (!player2Id || !player2JapamonId) {
      throw new BadRequestException('Opponent and opponent Japamon are required');
    }

    // Get player1 japamon
    const player1Japamon = await this.prisma.userJapamon.findUnique({
      where: { id: player1JapamonId },
      include: { japamon: true, user: true },
    });

    if (!player1Japamon || player1Japamon.userId !== player1Id) {
      throw new NotFoundException('Player1 Japamon not found');
    }

    // Get learned vocab cards for battle
    const player1LearnedVocabs = await this.prisma.studyProgress.findMany({
      where: {
        userId: player1Id,
        masteryScore: { gte: MASTERY_THRESHOLDS.BATTLE },
      },
      include: { vocabCard: true },
      take: 30,
    });

    if (player1LearnedVocabs.length < 10) {
      throw new BadRequestException('Need at least 10 learned vocab cards to battle');
    }

    // Get player2 learned vocab
    const player2LearnedVocabs = await this.prisma.studyProgress.findMany({
      where: {
        userId: player2Id,
        masteryScore: { gte: MASTERY_THRESHOLDS.BATTLE },
      },
      include: { vocabCard: true },
      take: 30,
    });

    if (player2LearnedVocabs.length < 10) {
      throw new BadRequestException('Opponent needs at least 10 learned vocab cards');
    }

    // Combine vocab cards (intersection of both players' learned vocab for fairness)
    const player1Ids = new Set(player1LearnedVocabs.map((sp) => sp.vocabCardId));
    const commonVocabIds = player2LearnedVocabs
      .map((sp) => sp.vocabCardId)
      .filter((id) => player1Ids.has(id));

    let battleVocabCards = await this.prisma.vocabCard.findMany({
      where: { id: { in: commonVocabIds } },
      take: 20,
    });

    // Fallback: If not enough common cards, add random N5 cards
    if (battleVocabCards.length < 10) {
      const needed = 10 - battleVocabCards.length;
      const existingIds = battleVocabCards.map(c => c.id);

      // Fetch random N5 cards (not in current list)
      // Since specific random order in Prisma is hard, we fetch a chunk and pick
      const randomN5 = await this.prisma.vocabCard.findMany({
        where: {
          jlptLevel: 'N5',
          id: { notIn: existingIds }
        },
        take: 50, // Fetch pool
      });

      // Shuffle and pick needed
      const shuffled = randomN5.sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, needed);

      battleVocabCards = [...battleVocabCards, ...selected];
    }

    // Final check (should theoretically pass unless DB is empty of N5 cards)
    if (battleVocabCards.length < 10) {
      // Only throw if we truly can't find enough cards in the entire system
      throw new BadRequestException('Not enough vocab cards in system to start battle.');
    }

    // Get player2 japamon
    const player2Japamon = await this.prisma.userJapamon.findUnique({
      where: { id: player2JapamonId },
      include: { japamon: true, user: true },
    });

    if (!player2Japamon || player2Japamon.userId !== player2Id) {
      throw new NotFoundException('Player2 Japamon not found');
    }

    // Get random environment
    const environment = await this.environmentsService.getRandomEnvironment();
    const environmentId = environment?.id || null;

    const battle = await this.prisma.battle.create({
      data: {
        player1Id,
        player2Id,
        player1JapamonId,
        player2JapamonId,
        battleType,
        environmentId,
        status: 'active',
        turn: 1,
        currentPlayerId: player1Id,
      },
      include: {
        player1: true,
        player2: true,
        player1Japamon: {
          include: { japamon: true },
        },
        player2Japamon: {
          include: { japamon: true },
        },
        environment: true,
      },
    });

    // Deduct energy (skip if VIP)
    if (!vipActive) {
      await this.prisma.user.update({
        where: { id: player1Id },
        data: { energy: { decrement: ENERGY_COSTS.BATTLE } },
      });
    }

    // Deduct free attempt
    if (!player1.isPremium) {
      await this.prisma.user.update({
        where: { id: player1Id },
        data: { freePkAttempts: { decrement: 1 } },
      });
    }

    // Add cultivation EXP for both players
    try {
      await this.cultivationService.addCultivationExp(player1Id, 1);
      await this.cultivationService.addCultivationExp(player2Id, 1);
    } catch (error) {
      console.error('Failed to add cultivation EXP:', error);
      // Don't throw, just log
    }

    // Generate questions based on battle type
    let questions: any[] = [];
    switch (battleType) {
      case 'vocab':
        questions = await this.generateVocabQuestions(battleVocabCards);
        break;
      case 'kanji':
        questions = await this.generateKanjiQuestionsFromKanji(battleVocabCards, player1Id, player2Id);
        break;
      case 'writing':
        questions = await this.generateWritingQuestions(battleVocabCards);
        break;
      case 'grammar':
        questions = await this.generateGrammarQuestionsFromGrammar(battleVocabCards, player1Id, player2Id);
        break;
      default:
        questions = await this.generateVocabQuestions(battleVocabCards);
    }

    return {
      ...battle,
      player1Hp: 100,
      player2Hp: 100,
      questions,
    };
  }

  async generateVocabQuestions(vocabCards: any[]) {
    const questions: any[] = [];
    for (const card of vocabCards) {
      const otherCards = vocabCards.filter((c) => c.id !== card.id);
      const wrongCard = otherCards[Math.floor(Math.random() * otherCards.length)];

      const options = [
        { text: card.meaning, isCorrect: true },
        { text: wrongCard.meaning, isCorrect: false },
      ].sort(() => Math.random() - 0.5);

      questions.push({
        vocabCardId: card.id,
        kanji: card.kanji,
        kana: card.kana,
        romaji: card.romaji,
        imageUrl: card.imageUrl,
        options,
        type: 'vocab',
      });
    }
    return questions;
  }

  async generateKanjiQuestions(vocabCards: any[]) {
    // PK Hán tự: Hiển thị nghĩa, chọn Kanji đúng
    const questions: any[] = [];
    const cardsWithKanji = vocabCards.filter((c) => c.kanji);

    for (const card of cardsWithKanji.slice(0, 20)) {
      const otherCards = cardsWithKanji.filter((c) => c.id !== card.id && c.kanji);
      const wrongCard = otherCards[Math.floor(Math.random() * otherCards.length)];

      const options = [
        { text: card.kanji, isCorrect: true },
        { text: wrongCard.kanji, isCorrect: false },
      ].sort(() => Math.random() - 0.5);

      questions.push({
        vocabCardId: card.id,
        meaning: card.meaning,
        kana: card.kana,
        romaji: card.romaji,
        imageUrl: card.imageUrl,
        options,
        type: 'kanji',
      });
    }
    return questions;
  }

  async generateWritingQuestions(vocabCards: any[]) {
    // PK Viết: Hiển thị nghĩa, gõ từ vựng (Kana/Romaji)
    const questions: any[] = [];
    for (const card of vocabCards) {
      questions.push({
        vocabCardId: card.id,
        meaning: card.meaning,
        imageUrl: card.imageUrl,
        correctAnswer: card.kana, // User needs to type kana
        alternativeAnswer: card.romaji, // Also accept romaji
        type: 'writing',
      });
    }
    return questions;
  }

  async generateGrammarQuestions(vocabCards: any[]) {
    // PK Ngữ pháp: Điền vào chỗ trống với từ vựng
    const questions: any[] = [];
    for (const card of vocabCards.slice(0, 15)) {
      // Create a simple sentence with blank
      const sentence = `これは___です。`; // "This is ___."
      const otherCards = vocabCards.filter((c) => c.id !== card.id);
      const wrongCard = otherCards[Math.floor(Math.random() * otherCards.length)];

      const options = [
        { text: card.kana, isCorrect: true },
        { text: wrongCard.kana, isCorrect: false },
      ].sort(() => Math.random() - 0.5);

      questions.push({
        vocabCardId: card.id,
        sentence,
        meaning: card.meaning,
        options,
        correctAnswer: card.kana,
        type: 'grammar',
      });
    }
    return questions;
  }

  /**
   * Generate kanji questions using Kanji model
   */
  async generateKanjiQuestionsFromKanji(
    vocabCards: any[],
    player1Id: number,
    player2Id: number,
  ) {
    // Get learned kanji for both players
    const player1LearnedKanji = await this.prisma.kanjiStudyProgress.findMany({
      where: {
        userId: player1Id,
        masteryScore: { gte: MASTERY_THRESHOLDS.BATTLE },
      },
      include: { kanji: true },
      take: 30,
    });

    const player2LearnedKanji = await this.prisma.kanjiStudyProgress.findMany({
      where: {
        userId: player2Id,
        masteryScore: { gte: MASTERY_THRESHOLDS.BATTLE },
      },
      include: { kanji: true },
      take: 30,
    });

    // Combine kanji (intersection)
    const kanjiIds = new Set([
      ...player1LearnedKanji.map((sp) => sp.kanjiId),
      ...player2LearnedKanji.map((sp) => sp.kanjiId),
    ]);

    const battleKanji = await this.prisma.kanji.findMany({
      where: { id: { in: Array.from(kanjiIds) } },
      take: 20,
    });

    if (battleKanji.length < 10) {
      // Fallback to vocab-based kanji questions
      return this.generateKanjiQuestions(vocabCards);
    }

    const questions: any[] = [];
    for (const kanji of battleKanji.slice(0, 20)) {
      const otherKanji = battleKanji.filter((k) => k.id !== kanji.id);
      const wrongOptions = otherKanji
        .slice(0, 3)
        .map((k) => ({ text: k.meaningVi || k.meaning, isCorrect: false }));

      questions.push({
        kanjiId: kanji.id,
        question: `Nghĩa của chữ "${kanji.character}" là gì?`,
        questionVi: `Nghĩa của chữ "${kanji.character}" là gì?`,
        options: [
          { text: kanji.meaningVi || kanji.meaning, isCorrect: true },
          ...wrongOptions,
        ].sort(() => Math.random() - 0.5),
        type: 'kanji',
        kanji: {
          character: kanji.character,
          meaning: kanji.meaningVi || kanji.meaning,
        },
      });
    }
    return questions;
  }

  /**
   * Generate grammar questions using Grammar model
   */
  async generateGrammarQuestionsFromGrammar(
    vocabCards: any[],
    player1Id: number,
    player2Id: number,
  ) {
    // Get learned grammar for both players
    const player1LearnedGrammar = await this.prisma.grammarStudyProgress.findMany({
      where: {
        userId: player1Id,
        masteryScore: { gte: MASTERY_THRESHOLDS.BATTLE },
      },
      include: { grammar: true },
      take: 30,
    });

    const player2LearnedGrammar = await this.prisma.grammarStudyProgress.findMany({
      where: {
        userId: player2Id,
        masteryScore: { gte: MASTERY_THRESHOLDS.BATTLE },
      },
      include: { grammar: true },
      take: 30,
    });

    // Combine grammar (intersection)
    const grammarIds = new Set([
      ...player1LearnedGrammar.map((sp) => sp.grammarId),
      ...player2LearnedGrammar.map((sp) => sp.grammarId),
    ]);

    const battleGrammar = await this.prisma.grammar.findMany({
      where: { id: { in: Array.from(grammarIds) } },
      take: 20,
    });

    if (battleGrammar.length < 10) {
      // Fallback to vocab-based grammar questions
      return this.generateGrammarQuestions(vocabCards);
    }

    const questions: any[] = [];
    for (const grammar of battleGrammar.slice(0, 15)) {
      try {
        const examples = JSON.parse(grammar.examples || '[]');
        if (examples.length === 0) continue;

        const example = examples[0];
        const otherGrammar = battleGrammar.filter((g) => g.id !== grammar.id);
        const wrongOptions = otherGrammar
          .slice(0, 3)
          .map((g) => ({ text: g.structure, isCorrect: false }));

        questions.push({
          grammarId: grammar.id,
          question: `Câu nào sử dụng đúng cấu trúc "${grammar.structure}"?`,
          questionVi: `Câu nào sử dụng đúng cấu trúc "${grammar.structure}"?`,
          options: [
            { text: example.japanese || grammar.structure, isCorrect: true },
            ...wrongOptions,
          ].sort(() => Math.random() - 0.5),
          type: 'grammar',
          grammar: {
            structure: grammar.structure,
            meaning: grammar.meaningVi || grammar.meaning,
          },
        });
      } catch (error) {
        // Skip if parsing fails
        continue;
      }
    }
    return questions;
  }

  async submitVocabAnswer(
    battleId: number,
    playerId: number,
    vocabCardId: number,
    selectedAnswer: string,
    responseTime: number,
  ) {
    const battle = await this.prisma.battle.findUnique({
      where: { id: battleId },
      include: {
        player1Japamon: { include: { japamon: true } },
        player2Japamon: { include: { japamon: true } },
        battleMoves: true,
        environment: true,
      },
    });

    if (!battle) {
      throw new NotFoundException('Battle not found');
    }

    if (battle.status !== 'active') {
      throw new BadRequestException('Battle is not active');
    }

    if (battle.currentPlayerId !== playerId) {
      throw new BadRequestException('Not your turn');
    }

    const vocabCard = await this.prisma.vocabCard.findUnique({
      where: { id: vocabCardId },
    });

    if (!vocabCard) {
      throw new NotFoundException('Vocab card not found');
    }

    // Check answer based on battle type
    let isCorrect = false;
    switch (battle.battleType) {
      case 'vocab':
        isCorrect = selectedAnswer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();
        break;
      case 'kanji':
        // Check if question uses Kanji model
        const kanjiMove = battle.battleMoves.find(
          (m) => m.vocabCardId === vocabCardId && m.turnNumber === battle.turn,
        );
        if (kanjiMove) {
          // Try to find kanji by vocab card relation
          const vocabKanjiRelation = await this.prisma.vocabKanjiRelation.findFirst({
            where: { vocabCardId },
            include: { kanji: true },
          });
          if (vocabKanjiRelation) {
            const normalizedAnswer = selectedAnswer.trim().toLowerCase();
            isCorrect =
              normalizedAnswer === vocabKanjiRelation.kanji.character.toLowerCase() ||
              normalizedAnswer === (vocabKanjiRelation.kanji.meaningVi || vocabKanjiRelation.kanji.meaning).toLowerCase();
          } else {
            // Fallback to vocab card kanji
            isCorrect = selectedAnswer.trim() === vocabCard.kanji?.trim();
          }
        } else {
          isCorrect = selectedAnswer.trim() === vocabCard.kanji?.trim();
        }
        break;
      case 'writing':
        // Accept both kana and romaji
        isCorrect =
          selectedAnswer.trim() === vocabCard.kana.trim() ||
          selectedAnswer.toLowerCase().trim() === vocabCard.romaji.toLowerCase().trim();
        break;
      case 'grammar':
        // Check if question uses Grammar model
        const grammarMove = battle.battleMoves.find(
          (m) => m.vocabCardId === vocabCardId && m.turnNumber === battle.turn,
        );
        if (grammarMove) {
          // Try to find grammar by structure in vocab card
          const normalizedAnswer = selectedAnswer.trim().toLowerCase();
          const grammar = await this.prisma.grammar.findFirst({
            where: {
              structure: { contains: vocabCard.kana },
            },
          });
          if (grammar) {
            isCorrect =
              normalizedAnswer === grammar.structure.toLowerCase() ||
              normalizedAnswer === (grammar.meaningVi || grammar.meaning).toLowerCase();
          } else {
            isCorrect = normalizedAnswer === vocabCard.kana.toLowerCase();
          }
        } else {
          isCorrect = selectedAnswer.trim() === vocabCard.kana.trim();
        }
        break;
      default:
        isCorrect = selectedAnswer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();
    }

    const isPlayer1 = battle.player1Id === playerId;

    // Calculate damage with element advantages and environment effects
    // When player answers correctly, they deal damage to opponent based on their Japamon's element
    let baseDamage = isCorrect ? 10 : 0;

    if (!isCorrect && battle.environment) {
      // Get attacker (the player who answered) and defender (opponent) elements
      const attackerJapamon = isPlayer1 ? battle.player1Japamon : battle.player2Japamon;
      const defenderJapamon = isPlayer1 ? battle.player2Japamon : battle.player1Japamon;

      if (attackerJapamon?.japamon && defenderJapamon?.japamon) {
        const attackerElement = attackerJapamon.japamon.element;
        const defenderElement = defenderJapamon.japamon.element;

        // Calculate damage multiplier (element advantage + environment)
        // This determines how much damage the attacker deals to defender
        const damageMultiplier = this.environmentsService.calculateDamageMultiplier(
          attackerElement,
          defenderElement,
          battle.environment,
        );

        // Apply multiplier to base damage
        // Higher multiplier = more damage dealt to opponent when attacker answers correctly
        baseDamage = Math.round(baseDamage * damageMultiplier);
      }
    }

    const hpLoss = baseDamage;

    const move = await this.prisma.battleMove.create({
      data: {
        battleId,
        playerId,
        moveType: 'attack',
        damage: hpLoss,
        turnNumber: battle.turn,
        vocabCardId,
        isCorrect,
        responseTime,
      },
    });

    // Calculate HP based on total damage received (from opponent's correct attacks)
    // Player 1's HP = 100 - total damage from Player 2's attacks
    // Player 2's HP = 100 - total damage from Player 1's attacks

    const player1DamageReceived = battle.battleMoves
      .filter((m) => m.playerId === battle.player2Id && m.isCorrect === true)
      .reduce((sum, m) => sum + (m.damage || 10), 0) + (!isPlayer1 && isCorrect ? hpLoss : 0);

    const player2DamageReceived = battle.battleMoves
      .filter((m) => m.playerId === battle.player1Id && m.isCorrect === true)
      .reduce((sum, m) => sum + (m.damage || 10), 0) + (isPlayer1 && isCorrect ? hpLoss : 0);

    const player1CurrentHp = Math.max(0, 100 - player1DamageReceived);
    const player2CurrentHp = Math.max(0, 100 - player2DamageReceived);

    const nextTurn = battle.turn + 1;
    const nextPlayerId = isPlayer1 ? battle.player2Id : battle.player1Id;

    let status = battle.status;
    let winnerId: number | null = null;
    let completedAt: Date | null = null;

    if (player1CurrentHp <= 0 || player2CurrentHp <= 0 || nextTurn > 20) {
      status = 'completed';

      if (player1CurrentHp > player2CurrentHp) {
        winnerId = battle.player1Id;
      } else if (player2CurrentHp > player1CurrentHp) {
        winnerId = battle.player2Id;
      } else {
        winnerId = null;
      }

      completedAt = new Date();

      if (winnerId) {
        await this.usersService.updateGameStats(winnerId, {
          exp: 100,
          gold: 50,
        });

        const loserId = winnerId === battle.player1Id ? battle.player2Id : battle.player1Id;
        if (loserId) {
          const wrongVocabIds = battle.battleMoves
            .filter((m) => m.playerId === loserId && m.isCorrect === false)
            .map((m) => m.vocabCardId)
            .filter((id): id is number => id !== null);

          // Apply reduced penalty instead of reset to 0
          for (const vocabId of wrongVocabIds) {
            const progress = await this.prisma.studyProgress.findUnique({
              where: {
                userId_vocabCardId: {
                  userId: loserId,
                  vocabCardId: vocabId,
                },
              },
            });

            if (progress) {
              const newMasteryScore = clampMasteryScore(
                progress.masteryScore + BATTLE_REWARDS.LOSER_MASTERY_PENALTY
              );

              await this.prisma.studyProgress.update({
                where: {
                  userId_vocabCardId: {
                    userId: loserId,
                    vocabCardId: vocabId,
                  },
                },
                data: {
                  masteryScore: newMasteryScore,
                },
              });
            }
          }
        }
      }
    }

    const updatedBattle = await this.prisma.battle.update({
      where: { id: battleId },
      data: {
        turn: nextTurn,
        currentPlayerId: nextPlayerId,
        status,
        winnerId,
        completedAt,
      },
      include: {
        player1Japamon: { include: { japamon: true } },
        player2Japamon: { include: { japamon: true } },
        battleMoves: {
          orderBy: { createdAt: 'asc' },
          include: { vocabCard: true },
        },
        environment: true,
      },
    });

    return {
      battle: updatedBattle,
      move,
      isCorrect,
      hpLoss,
      player1CurrentHp,
      player2CurrentHp,
      isPlayer1Turn: nextPlayerId === battle.player1Id,
    };
  }

  async createBattle(
    player1Id: number,
    player1JapamonId: number,
    battleType: BattleType,
    player2Id: number,
    player2JapamonId: number,
  ) {
    return this.createVocabBattle(player1Id, player1JapamonId, battleType, player2Id, player2JapamonId);
  }

  async makeMove(battleId: number, playerId: number, moveType: 'attack' | 'defend' | 'special') {
    throw new BadRequestException('Use submitVocabAnswer instead for vocab-based battles');
  }

  async getBattle(battleId: number) {
    const battle = await this.prisma.battle.findUnique({
      where: { id: battleId },
      include: {
        player1: true,
        player2: true,
        player1Japamon: { include: { japamon: true } },
        player2Japamon: { include: { japamon: true } },
        battleMoves: {
          orderBy: { createdAt: 'asc' },
          include: { vocabCard: true },
        },
        environment: true,
      },
    });

    if (!battle) {
      throw new NotFoundException('Battle not found');
    }

    // Calculate HP based on total damage received (from opponent's correct attacks)
    const player1DamageReceived = battle.battleMoves
      .filter((m) => m.playerId === battle.player2Id && m.isCorrect === true)
      .reduce((sum, m) => sum + (m.damage || 10), 0);

    const player2DamageReceived = battle.battleMoves
      .filter((m) => m.playerId === battle.player1Id && m.isCorrect === true)
      .reduce((sum, m) => sum + (m.damage || 10), 0);

    const player1CurrentHp = Math.max(0, 100 - player1DamageReceived);
    const player2CurrentHp = Math.max(0, 100 - player2DamageReceived);

    return {
      ...battle,
      player1CurrentHp,
      player2CurrentHp,
    };
  }

  async getUserBattles(userId: number) {
    return this.prisma.battle.findMany({
      where: {
        OR: [
          { player1Id: userId },
          { player2Id: userId },
        ],
      },
      include: {
        player1: true,
        player2: true,
        player1Japamon: { include: { japamon: true } },
        player2Japamon: { include: { japamon: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  async findOpponent(userId: number, minLevel?: number, maxLevel?: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const levelRange = 2;
    const min = minLevel || Math.max(1, user.level - levelRange);
    const max = maxLevel || user.level + levelRange;

    const opponents = await this.prisma.user.findMany({
      where: {
        id: { not: userId },
        level: { gte: min, lte: max },
        pkAccessUnlocked: true,
      },
      take: 10,
    });

    return opponents;
  }

  private canAccessPK(user: any): boolean {
    return user.pkAccessUnlocked || user.isPremium || user.vipLevel > 0;
  }
}
