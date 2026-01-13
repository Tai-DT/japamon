import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { KanjiService } from './kanji.service';

export interface KanjiQuestion {
  id: number;
  kanjiId: number;
  type: 'meaning' | 'reading' | 'character' | 'stroke';
  question: string;
  questionVi?: string;
  options?: { text: string; isCorrect: boolean }[];
  correctAnswer: string;
  kanji: {
    character: string;
    meaning: string;
    meaningVi?: string;
    onYomi?: string;
    kunYomi?: string;
    strokeCount: number;
  };
}

@Injectable()
export class KanjiQuizService {
  private readonly logger = new Logger(KanjiQuizService.name);

  constructor(
    private prisma: PrismaService,
    private kanjiService: KanjiService,
  ) {}

  /**
   * Generate quiz questions for Kanji
   */
  async generateQuiz(
    userId: number,
    jlptLevel: string = 'N5',
    questionCount: number = 10,
    questionTypes?: ('meaning' | 'reading' | 'character' | 'stroke')[],
  ): Promise<KanjiQuestion[]> {
    // Get kanji based on user's study progress
    const studyProgress = await this.prisma.kanjiStudyProgress.findMany({
      where: { userId },
      include: { kanji: true },
      orderBy: { nextReviewDate: 'asc' },
      take: 50,
    });

    // If user hasn't studied many kanji, get random N5 kanji
    let kanjiList;
    if (studyProgress.length < questionCount) {
      kanjiList = await this.prisma.kanji.findMany({
        where: { jlptLevel },
        take: questionCount * 2,
      });
    } else {
      kanjiList = studyProgress.map((sp) => sp.kanji);
    }

    // Shuffle and take needed amount
    const shuffled = kanjiList.sort(() => Math.random() - 0.5);
    const selectedKanji = shuffled.slice(0, questionCount);

    const types = questionTypes || ['meaning', 'reading', 'character', 'stroke'];
    const questions: KanjiQuestion[] = [];

    for (let i = 0; i < selectedKanji.length; i++) {
      const kanji = selectedKanji[i];
      const type = types[i % types.length];

      let question: KanjiQuestion;

      switch (type) {
        case 'meaning':
          question = await this.generateMeaningQuestion(kanji, kanjiList);
          break;
        case 'reading':
          question = await this.generateReadingQuestion(kanji, kanjiList);
          break;
        case 'character':
          question = await this.generateCharacterQuestion(kanji, kanjiList);
          break;
        case 'stroke':
          question = await this.generateStrokeQuestion(kanji, kanjiList);
          break;
        default:
          question = await this.generateMeaningQuestion(kanji, kanjiList);
      }

      questions.push(question);
    }

    return questions;
  }

  /**
   * Question Type 1: Show kanji character, ask for meaning
   */
  private async generateMeaningQuestion(
    kanji: any,
    allKanji: any[],
  ): Promise<KanjiQuestion> {
    const wrongKanji = allKanji
      .filter((k) => k.id !== kanji.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [
      { text: kanji.meaningVi || kanji.meaning, isCorrect: true },
      ...wrongKanji.map((k) => ({
        text: k.meaningVi || k.meaning,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: Date.now() + Math.random(),
      kanjiId: kanji.id,
      type: 'meaning',
      question: `Nghĩa của chữ "${kanji.character}" là gì?`,
      questionVi: `Nghĩa của chữ "${kanji.character}" là gì?`,
      options,
      correctAnswer: kanji.meaningVi || kanji.meaning,
      kanji: {
        character: kanji.character,
        meaning: kanji.meaning,
        meaningVi: kanji.meaningVi,
        onYomi: kanji.onYomi,
        kunYomi: kanji.kunYomi,
        strokeCount: kanji.strokeCount,
      },
    };
  }

  /**
   * Question Type 2: Show meaning, ask for kanji character
   */
  private async generateCharacterQuestion(
    kanji: any,
    allKanji: any[],
  ): Promise<KanjiQuestion> {
    const wrongKanji = allKanji
      .filter((k) => k.id !== kanji.id && k.character)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [
      { text: kanji.character, isCorrect: true },
      ...wrongKanji.map((k) => ({
        text: k.character,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: Date.now() + Math.random(),
      kanjiId: kanji.id,
      type: 'character',
      question: `Chữ kanji nào có nghĩa là "${kanji.meaningVi || kanji.meaning}"?`,
      questionVi: `Chữ kanji nào có nghĩa là "${kanji.meaningVi || kanji.meaning}"?`,
      options,
      correctAnswer: kanji.character,
      kanji: {
        character: kanji.character,
        meaning: kanji.meaning,
        meaningVi: kanji.meaningVi,
        onYomi: kanji.onYomi,
        kunYomi: kanji.kunYomi,
        strokeCount: kanji.strokeCount,
      },
    };
  }

  /**
   * Question Type 3: Show kanji character, ask for reading (on-yomi or kun-yomi)
   */
  private async generateReadingQuestion(
    kanji: any,
    allKanji: any[],
  ): Promise<KanjiQuestion> {
    if (!kanji.onYomi && !kanji.kunYomi) {
      // Fallback to meaning question if no readings
      return this.generateMeaningQuestion(kanji, allKanji);
    }

    const readings = [
      ...(kanji.onYomi ? kanji.onYomi.split(',').map((r: string) => r.trim()) : []),
      ...(kanji.kunYomi ? kanji.kunYomi.split(',').map((r: string) => r.trim()) : []),
    ];

    if (readings.length === 0) {
      return this.generateMeaningQuestion(kanji, allKanji);
    }

    const correctReading = readings[0];
    const wrongKanji = allKanji
      .filter((k) => k.id !== kanji.id && (k.onYomi || k.kunYomi))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const wrongReadings: string[] = [];
    wrongKanji.forEach((k) => {
      if (k.onYomi) {
        wrongReadings.push(...k.onYomi.split(',').map((r: string) => r.trim()));
      }
      if (k.kunYomi) {
        wrongReadings.push(...k.kunYomi.split(',').map((r: string) => r.trim()));
      }
    });

    const options = [
      { text: correctReading, isCorrect: true },
      ...wrongReadings
        .filter((r) => r !== correctReading)
        .slice(0, 3)
        .map((r) => ({ text: r, isCorrect: false })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: Date.now() + Math.random(),
      kanjiId: kanji.id,
      type: 'reading',
      question: `Cách đọc của chữ "${kanji.character}" là gì?`,
      questionVi: `Cách đọc của chữ "${kanji.character}" là gì?`,
      options,
      correctAnswer: correctReading,
      kanji: {
        character: kanji.character,
        meaning: kanji.meaning,
        meaningVi: kanji.meaningVi,
        onYomi: kanji.onYomi,
        kunYomi: kanji.kunYomi,
        strokeCount: kanji.strokeCount,
      },
    };
  }

  /**
   * Question Type 4: Show kanji character, ask for stroke count
   */
  private async generateStrokeQuestion(
    kanji: any,
    allKanji: any[],
  ): Promise<KanjiQuestion> {
    const wrongCounts = [
      kanji.strokeCount - 1,
      kanji.strokeCount + 1,
      kanji.strokeCount + 2,
      kanji.strokeCount - 2,
    ]
      .filter((c) => c > 0 && c !== kanji.strokeCount)
      .slice(0, 3);

    const options = [
      { text: kanji.strokeCount.toString(), isCorrect: true },
      ...wrongCounts.map((c) => ({
        text: c.toString(),
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: Date.now() + Math.random(),
      kanjiId: kanji.id,
      type: 'stroke',
      question: `Chữ "${kanji.character}" có bao nhiêu nét?`,
      questionVi: `Chữ "${kanji.character}" có bao nhiêu nét?`,
      options,
      correctAnswer: kanji.strokeCount.toString(),
      kanji: {
        character: kanji.character,
        meaning: kanji.meaning,
        meaningVi: kanji.meaningVi,
        onYomi: kanji.onYomi,
        kunYomi: kanji.kunYomi,
        strokeCount: kanji.strokeCount,
      },
    };
  }

  /**
   * Submit answer and update study progress
   */
  async submitAnswer(
    userId: number,
    kanjiId: number,
    answer: string,
    responseTime: number,
  ) {
    const kanji = await this.prisma.kanji.findUnique({
      where: { id: kanjiId },
    });

    if (!kanji) {
      throw new Error('Kanji not found');
    }

    // Check answer (flexible matching)
    const normalizedAnswer = answer.trim().toLowerCase();
    const isCorrect =
      normalizedAnswer === kanji.character.toLowerCase() ||
      normalizedAnswer === (kanji.meaningVi || kanji.meaning).toLowerCase() ||
      (kanji.onYomi &&
        kanji.onYomi
          .split(',')
          .some((r) => r.trim().toLowerCase() === normalizedAnswer)) ||
      (kanji.kunYomi &&
        kanji.kunYomi
          .split(',')
          .some((r) => r.trim().toLowerCase() === normalizedAnswer)) ||
      normalizedAnswer === kanji.strokeCount.toString();

    // Update study progress
    await this.kanjiService.updateStudyProgress(userId, kanjiId, isCorrect);

    return {
      isCorrect,
      correctAnswer: kanji.character,
      meaning: kanji.meaningVi || kanji.meaning,
      kanji,
    };
  }

  /**
   * Get practice session with random kanji
   */
  async getPracticeSession(
    userId: number,
    jlptLevel: string = 'N5',
    count: number = 20,
  ) {
    const questions = await this.generateQuiz(userId, jlptLevel, count);
    return {
      sessionId: Date.now(),
      questions,
      totalQuestions: questions.length,
    };
  }
}
