"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattlesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const user_japamons_service_1 = require("../user-japamons/user-japamons.service");
const users_service_1 = require("../users/users.service");
const battle_environments_service_1 = require("../battle-environments/battle-environments.service");
const kanji_service_1 = require("../kanji/kanji.service");
const grammar_service_1 = require("../grammar/grammar.service");
const cultivation_service_1 = require("../cultivation/cultivation.service");
const constants_1 = require("../common/constants");
const helpers_1 = require("../common/helpers");
let BattlesService = class BattlesService {
    prisma;
    userJapamonsService;
    usersService;
    environmentsService;
    kanjiService;
    grammarService;
    cultivationService;
    constructor(prisma, userJapamonsService, usersService, environmentsService, kanjiService, grammarService, cultivationService) {
        this.prisma = prisma;
        this.userJapamonsService = userJapamonsService;
        this.usersService = usersService;
        this.environmentsService = environmentsService;
        this.kanjiService = kanjiService;
        this.grammarService = grammarService;
        this.cultivationService = cultivationService;
    }
    async createVocabBattle(player1Id, player1JapamonId, battleType, player2Id, player2JapamonId) {
        const player1 = await this.usersService.findById(player1Id);
        if (!this.canAccessPK(player1)) {
            throw new common_1.BadRequestException('PK access not unlocked. Complete level test or upgrade to VIP');
        }
        const vipActive = await (0, helpers_1.isVipActive)(this.prisma, player1Id);
        if (!vipActive && player1.energy < constants_1.ENERGY_COSTS.BATTLE) {
            throw new common_1.BadRequestException(`Insufficient energy. Need ${constants_1.ENERGY_COSTS.BATTLE} energy to start a battle.`);
        }
        if (!player1.isPremium && player1.freePkAttempts <= 0) {
            throw new common_1.BadRequestException('No free PK attempts remaining');
        }
        if (!player2Id || !player2JapamonId) {
            throw new common_1.BadRequestException('Opponent and opponent Japamon are required');
        }
        const player1Japamon = await this.prisma.userJapamon.findUnique({
            where: { id: player1JapamonId },
            include: { japamon: true, user: true },
        });
        if (!player1Japamon || player1Japamon.userId !== player1Id) {
            throw new common_1.NotFoundException('Player1 Japamon not found');
        }
        const player1LearnedVocabs = await this.prisma.studyProgress.findMany({
            where: {
                userId: player1Id,
                masteryScore: { gte: constants_1.MASTERY_THRESHOLDS.BATTLE },
            },
            include: { vocabCard: true },
            take: 30,
        });
        if (player1LearnedVocabs.length < 10) {
            throw new common_1.BadRequestException('Need at least 10 learned vocab cards to battle');
        }
        const player2LearnedVocabs = await this.prisma.studyProgress.findMany({
            where: {
                userId: player2Id,
                masteryScore: { gte: constants_1.MASTERY_THRESHOLDS.BATTLE },
            },
            include: { vocabCard: true },
            take: 30,
        });
        if (player2LearnedVocabs.length < 10) {
            throw new common_1.BadRequestException('Opponent needs at least 10 learned vocab cards');
        }
        const player1Ids = new Set(player1LearnedVocabs.map((sp) => sp.vocabCardId));
        const commonVocabIds = player2LearnedVocabs
            .map((sp) => sp.vocabCardId)
            .filter((id) => player1Ids.has(id));
        let battleVocabCards = await this.prisma.vocabCard.findMany({
            where: { id: { in: commonVocabIds } },
            take: 20,
        });
        if (battleVocabCards.length < 10) {
            const needed = 10 - battleVocabCards.length;
            const existingIds = battleVocabCards.map(c => c.id);
            const randomN5 = await this.prisma.vocabCard.findMany({
                where: {
                    jlptLevel: 'N5',
                    id: { notIn: existingIds }
                },
                take: 50,
            });
            const shuffled = randomN5.sort(() => 0.5 - Math.random());
            const selected = shuffled.slice(0, needed);
            battleVocabCards = [...battleVocabCards, ...selected];
        }
        if (battleVocabCards.length < 10) {
            throw new common_1.BadRequestException('Not enough vocab cards in system to start battle.');
        }
        const player2Japamon = await this.prisma.userJapamon.findUnique({
            where: { id: player2JapamonId },
            include: { japamon: true, user: true },
        });
        if (!player2Japamon || player2Japamon.userId !== player2Id) {
            throw new common_1.NotFoundException('Player2 Japamon not found');
        }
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
        if (!vipActive) {
            await this.prisma.user.update({
                where: { id: player1Id },
                data: { energy: { decrement: constants_1.ENERGY_COSTS.BATTLE } },
            });
        }
        if (!player1.isPremium) {
            await this.prisma.user.update({
                where: { id: player1Id },
                data: { freePkAttempts: { decrement: 1 } },
            });
        }
        try {
            await this.cultivationService.addCultivationExp(player1Id, 1);
            await this.cultivationService.addCultivationExp(player2Id, 1);
        }
        catch (error) {
            console.error('Failed to add cultivation EXP:', error);
        }
        let questions = [];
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
    async generateVocabQuestions(vocabCards) {
        const questions = [];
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
    async generateKanjiQuestions(vocabCards) {
        const questions = [];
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
    async generateWritingQuestions(vocabCards) {
        const questions = [];
        for (const card of vocabCards) {
            questions.push({
                vocabCardId: card.id,
                meaning: card.meaning,
                imageUrl: card.imageUrl,
                correctAnswer: card.kana,
                alternativeAnswer: card.romaji,
                type: 'writing',
            });
        }
        return questions;
    }
    async generateGrammarQuestions(vocabCards) {
        const questions = [];
        for (const card of vocabCards.slice(0, 15)) {
            const sentence = `これは___です。`;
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
    async generateKanjiQuestionsFromKanji(vocabCards, player1Id, player2Id) {
        const player1LearnedKanji = await this.prisma.kanjiStudyProgress.findMany({
            where: {
                userId: player1Id,
                masteryScore: { gte: constants_1.MASTERY_THRESHOLDS.BATTLE },
            },
            include: { kanji: true },
            take: 30,
        });
        const player2LearnedKanji = await this.prisma.kanjiStudyProgress.findMany({
            where: {
                userId: player2Id,
                masteryScore: { gte: constants_1.MASTERY_THRESHOLDS.BATTLE },
            },
            include: { kanji: true },
            take: 30,
        });
        const kanjiIds = new Set([
            ...player1LearnedKanji.map((sp) => sp.kanjiId),
            ...player2LearnedKanji.map((sp) => sp.kanjiId),
        ]);
        const battleKanji = await this.prisma.kanji.findMany({
            where: { id: { in: Array.from(kanjiIds) } },
            take: 20,
        });
        if (battleKanji.length < 10) {
            return this.generateKanjiQuestions(vocabCards);
        }
        const questions = [];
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
    async generateGrammarQuestionsFromGrammar(vocabCards, player1Id, player2Id) {
        const player1LearnedGrammar = await this.prisma.grammarStudyProgress.findMany({
            where: {
                userId: player1Id,
                masteryScore: { gte: constants_1.MASTERY_THRESHOLDS.BATTLE },
            },
            include: { grammar: true },
            take: 30,
        });
        const player2LearnedGrammar = await this.prisma.grammarStudyProgress.findMany({
            where: {
                userId: player2Id,
                masteryScore: { gte: constants_1.MASTERY_THRESHOLDS.BATTLE },
            },
            include: { grammar: true },
            take: 30,
        });
        const grammarIds = new Set([
            ...player1LearnedGrammar.map((sp) => sp.grammarId),
            ...player2LearnedGrammar.map((sp) => sp.grammarId),
        ]);
        const battleGrammar = await this.prisma.grammar.findMany({
            where: { id: { in: Array.from(grammarIds) } },
            take: 20,
        });
        if (battleGrammar.length < 10) {
            return this.generateGrammarQuestions(vocabCards);
        }
        const questions = [];
        for (const grammar of battleGrammar.slice(0, 15)) {
            try {
                const examples = JSON.parse(grammar.examples || '[]');
                if (examples.length === 0)
                    continue;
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
            }
            catch (error) {
                continue;
            }
        }
        return questions;
    }
    async submitVocabAnswer(battleId, playerId, vocabCardId, selectedAnswer, responseTime) {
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
            throw new common_1.NotFoundException('Battle not found');
        }
        if (battle.status !== 'active') {
            throw new common_1.BadRequestException('Battle is not active');
        }
        if (battle.currentPlayerId !== playerId) {
            throw new common_1.BadRequestException('Not your turn');
        }
        const vocabCard = await this.prisma.vocabCard.findUnique({
            where: { id: vocabCardId },
        });
        if (!vocabCard) {
            throw new common_1.NotFoundException('Vocab card not found');
        }
        let isCorrect = false;
        switch (battle.battleType) {
            case 'vocab':
                isCorrect = selectedAnswer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();
                break;
            case 'kanji':
                const kanjiMove = battle.battleMoves.find((m) => m.vocabCardId === vocabCardId && m.turnNumber === battle.turn);
                if (kanjiMove) {
                    const vocabKanjiRelation = await this.prisma.vocabKanjiRelation.findFirst({
                        where: { vocabCardId },
                        include: { kanji: true },
                    });
                    if (vocabKanjiRelation) {
                        const normalizedAnswer = selectedAnswer.trim().toLowerCase();
                        isCorrect =
                            normalizedAnswer === vocabKanjiRelation.kanji.character.toLowerCase() ||
                                normalizedAnswer === (vocabKanjiRelation.kanji.meaningVi || vocabKanjiRelation.kanji.meaning).toLowerCase();
                    }
                    else {
                        isCorrect = selectedAnswer.trim() === vocabCard.kanji?.trim();
                    }
                }
                else {
                    isCorrect = selectedAnswer.trim() === vocabCard.kanji?.trim();
                }
                break;
            case 'writing':
                isCorrect =
                    selectedAnswer.trim() === vocabCard.kana.trim() ||
                        selectedAnswer.toLowerCase().trim() === vocabCard.romaji.toLowerCase().trim();
                break;
            case 'grammar':
                const grammarMove = battle.battleMoves.find((m) => m.vocabCardId === vocabCardId && m.turnNumber === battle.turn);
                if (grammarMove) {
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
                    }
                    else {
                        isCorrect = normalizedAnswer === vocabCard.kana.toLowerCase();
                    }
                }
                else {
                    isCorrect = selectedAnswer.trim() === vocabCard.kana.trim();
                }
                break;
            default:
                isCorrect = selectedAnswer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();
        }
        const isPlayer1 = battle.player1Id === playerId;
        let baseDamage = isCorrect ? 10 : 0;
        if (!isCorrect && battle.environment) {
            const attackerJapamon = isPlayer1 ? battle.player1Japamon : battle.player2Japamon;
            const defenderJapamon = isPlayer1 ? battle.player2Japamon : battle.player1Japamon;
            if (attackerJapamon?.japamon && defenderJapamon?.japamon) {
                const attackerElement = attackerJapamon.japamon.element;
                const defenderElement = defenderJapamon.japamon.element;
                const damageMultiplier = this.environmentsService.calculateDamageMultiplier(attackerElement, defenderElement, battle.environment);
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
        let winnerId = null;
        let completedAt = null;
        if (player1CurrentHp <= 0 || player2CurrentHp <= 0 || nextTurn > 20) {
            status = 'completed';
            if (player1CurrentHp > player2CurrentHp) {
                winnerId = battle.player1Id;
            }
            else if (player2CurrentHp > player1CurrentHp) {
                winnerId = battle.player2Id;
            }
            else {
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
                        .filter((id) => id !== null);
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
                            const newMasteryScore = (0, helpers_1.clampMasteryScore)(progress.masteryScore + constants_1.BATTLE_REWARDS.LOSER_MASTERY_PENALTY);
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
    async createBattle(player1Id, player1JapamonId, battleType, player2Id, player2JapamonId) {
        return this.createVocabBattle(player1Id, player1JapamonId, battleType, player2Id, player2JapamonId);
    }
    async makeMove(battleId, playerId, moveType) {
        throw new common_1.BadRequestException('Use submitVocabAnswer instead for vocab-based battles');
    }
    async getBattle(battleId) {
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
            throw new common_1.NotFoundException('Battle not found');
        }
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
    async getUserBattles(userId) {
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
    async findOpponent(userId, minLevel, maxLevel) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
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
    canAccessPK(user) {
        return user.pkAccessUnlocked || user.isPremium || user.vipLevel > 0;
    }
};
exports.BattlesService = BattlesService;
exports.BattlesService = BattlesService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Inject)((0, common_1.forwardRef)(() => battle_environments_service_1.BattleEnvironmentsService))),
    __param(6, (0, common_1.Inject)((0, common_1.forwardRef)(() => cultivation_service_1.CultivationService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        user_japamons_service_1.UserJapamonsService,
        users_service_1.UsersService,
        battle_environments_service_1.BattleEnvironmentsService,
        kanji_service_1.KanjiService,
        grammar_service_1.GrammarService,
        cultivation_service_1.CultivationService])
], BattlesService);
//# sourceMappingURL=battles.service.js.map