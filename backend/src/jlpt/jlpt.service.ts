import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface JLPTQuestion {
  id: string;
  type: 'vocab' | 'kanji' | 'grammar' | 'reading';
  question: string;
  questionVi?: string;
  options?: { text: string; isCorrect: boolean }[];
  correctAnswer: string;
  data?: any; // Additional data (vocabCard, kanji, grammar, reading passage)
}

export interface JLPTTestConfig {
  vocabCount: number;
  kanjiCount: number;
  grammarCount: number;
  readingCount: number;
  timeLimit: number; // minutes
  passingScore: number; // 0-100
}

// JLPT Level Configurations
const JLPT_CONFIGS: Record<string, JLPTTestConfig> = {
  N5: {
    vocabCount: 20,
    kanjiCount: 15,
    grammarCount: 15,
    readingCount: 5,
    timeLimit: 60, // 60 minutes
    passingScore: 60, // 60% to pass
  },
  N4: {
    vocabCount: 25,
    kanjiCount: 20,
    grammarCount: 20,
    readingCount: 8,
    timeLimit: 90,
    passingScore: 60,
  },
  N3: {
    vocabCount: 30,
    kanjiCount: 25,
    grammarCount: 25,
    readingCount: 10,
    timeLimit: 120,
    passingScore: 60,
  },
  N2: {
    vocabCount: 35,
    kanjiCount: 30,
    grammarCount: 30,
    readingCount: 12,
    timeLimit: 150,
    passingScore: 60,
  },
  N1: {
    vocabCount: 40,
    kanjiCount: 35,
    grammarCount: 35,
    readingCount: 15,
    timeLimit: 180,
    passingScore: 60,
  },
};

@Injectable()
export class JLPTService {
  private readonly logger = new Logger(JLPTService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Get JLPT test configuration for a level
   */
  getConfig(jlptLevel: string): JLPTTestConfig {
    const config = JLPT_CONFIGS[jlptLevel.toUpperCase()];
    if (!config) {
      throw new BadRequestException(`Invalid JLPT level: ${jlptLevel}`);
    }
    return config;
  }

  /**
   * Start a new JLPT test
   */
  async startTest(userId: number, jlptLevel: string) {
    const config = this.getConfig(jlptLevel);

    // Check if user has an active test
    const activeTest = await this.prisma.jLPTTest.findFirst({
      where: {
        userId,
        status: { in: ['pending', 'in_progress'] },
      },
    });

    if (activeTest) {
      throw new BadRequestException('You already have an active test. Please complete it first.');
    }

    // Generate questions
    const questions = await this.generateQuestions(jlptLevel, config);

    // Create test
    const test = await this.prisma.jLPTTest.create({
      data: {
        userId,
        jlptLevel: jlptLevel.toUpperCase(),
        status: 'pending',
        timeLimit: config.timeLimit,
        questions: JSON.stringify(questions),
        totalQuestions: questions.length,
        startedAt: new Date(),
      },
    });

    return {
      ...test,
      questions,
      status: 'in_progress',
    };
  }

  /**
   * Generate questions for JLPT test
   */
  private async generateQuestions(
    jlptLevel: string,
    config: JLPTTestConfig,
  ): Promise<JLPTQuestion[]> {
    const questions: JLPTQuestion[] = [];

    // Generate Vocabulary questions
    const vocabQuestions = await this.generateVocabQuestions(jlptLevel, config.vocabCount);
    questions.push(...vocabQuestions);

    // Generate Kanji questions
    const kanjiQuestions = await this.generateKanjiQuestions(jlptLevel, config.kanjiCount);
    questions.push(...kanjiQuestions);

    // Generate Grammar questions
    const grammarQuestions = await this.generateGrammarQuestions(jlptLevel, config.grammarCount);
    questions.push(...grammarQuestions);

    // Generate Reading questions
    const readingQuestions = await this.generateReadingQuestions(jlptLevel, config.readingCount);
    questions.push(...readingQuestions);

    // Shuffle questions
    return questions.sort(() => Math.random() - 0.5);
  }

  /**
   * Generate Vocabulary questions
   */
  private async generateVocabQuestions(
    jlptLevel: string,
    count: number,
  ): Promise<JLPTQuestion[]> {
    const vocabCards = await this.prisma.vocabCard.findMany({
      where: { jlptLevel: jlptLevel.toUpperCase() },
      take: count * 3, // Get more for options
    });

    if (vocabCards.length < count) {
      throw new BadRequestException(`Not enough vocabulary cards for ${jlptLevel}`);
    }

    const shuffled = vocabCards.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);
    const questions: JLPTQuestion[] = [];

    for (const card of selected) {
      const wrongCards = shuffled
        .filter((c) => c.id !== card.id)
        .slice(0, 3);

      const options = [
        { text: card.meaning, isCorrect: true },
        ...wrongCards.map((c) => ({ text: c.meaning, isCorrect: false })),
      ].sort(() => Math.random() - 0.5);

      questions.push({
        id: `vocab_${card.id}`,
        type: 'vocab',
        question: `Nghĩa của từ "${card.kana}" (${card.romaji}) là gì?`,
        questionVi: `Nghĩa của từ "${card.kana}" (${card.romaji}) là gì?`,
        options,
        correctAnswer: card.meaning,
        data: {
          vocabCardId: card.id,
          kanji: card.kanji,
          kana: card.kana,
          romaji: card.romaji,
        },
      });
    }

    return questions;
  }

  /**
   * Generate Kanji questions
   */
  private async generateKanjiQuestions(
    jlptLevel: string,
    count: number,
  ): Promise<JLPTQuestion[]> {
    const kanjiList = await this.prisma.kanji.findMany({
      where: { jlptLevel: jlptLevel.toUpperCase() },
      take: count * 3,
    });

    if (kanjiList.length < count) {
      throw new BadRequestException(`Not enough kanji for ${jlptLevel}`);
    }

    const shuffled = kanjiList.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);
    const questions: JLPTQuestion[] = [];

    for (const kanji of selected) {
      const wrongKanji = shuffled
        .filter((k) => k.id !== kanji.id)
        .slice(0, 3);

      const options = [
        { text: kanji.meaningVi || kanji.meaning, isCorrect: true },
        ...wrongKanji.map((k) => ({
          text: k.meaningVi || k.meaning,
          isCorrect: false,
        })),
      ].sort(() => Math.random() - 0.5);

      questions.push({
        id: `kanji_${kanji.id}`,
        type: 'kanji',
        question: `Nghĩa của chữ "${kanji.character}" là gì?`,
        questionVi: `Nghĩa của chữ "${kanji.character}" là gì?`,
        options,
        correctAnswer: kanji.meaningVi || kanji.meaning,
        data: {
          kanjiId: kanji.id,
          character: kanji.character,
          onYomi: kanji.onYomi,
          kunYomi: kanji.kunYomi,
        },
      });
    }

    return questions;
  }

  /**
   * Generate Grammar questions
   */
  private async generateGrammarQuestions(
    jlptLevel: string,
    count: number,
  ): Promise<JLPTQuestion[]> {
    const grammarList = await this.prisma.grammar.findMany({
      where: { jlptLevel: jlptLevel.toUpperCase() },
      take: count * 3,
    });

    if (grammarList.length < count) {
      throw new BadRequestException(`Not enough grammar for ${jlptLevel}`);
    }

    const shuffled = grammarList.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);
    const questions: JLPTQuestion[] = [];

    for (const grammar of selected) {
      try {
        const examples = JSON.parse(grammar.examples || '[]');
        const example = examples[0] || { japanese: grammar.structure };

        const wrongGrammar = shuffled
          .filter((g) => g.id !== grammar.id)
          .slice(0, 3);

        const options = [
          { text: grammar.meaningVi || grammar.meaning, isCorrect: true },
          ...wrongGrammar.map((g) => ({
            text: g.meaningVi || g.meaning,
            isCorrect: false,
          })),
        ].sort(() => Math.random() - 0.5);

        questions.push({
          id: `grammar_${grammar.id}`,
          type: 'grammar',
          question: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
          questionVi: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
          options,
          correctAnswer: grammar.meaningVi || grammar.meaning,
          data: {
            grammarId: grammar.id,
            structure: grammar.structure,
            example: example.japanese,
          },
        });
      } catch (error) {
        this.logger.warn(`Failed to parse grammar examples for ${grammar.id}`);
      }
    }

    return questions;
  }

  /**
   * Generate Reading comprehension questions
   */
  private async generateReadingQuestions(
    jlptLevel: string,
    count: number,
  ): Promise<JLPTQuestion[]> {
    // Simple reading questions using grammar examples
    const grammarList = await this.prisma.grammar.findMany({
      where: { jlptLevel: jlptLevel.toUpperCase() },
      take: count * 2,
    });

    const questions: JLPTQuestion[] = [];
    const shuffled = grammarList.sort(() => Math.random() - 0.5);

    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      const grammar = shuffled[i];
      try {
        const examples = JSON.parse(grammar.examples || '[]');
        if (examples.length === 0) continue;

        const example = examples[0];
        const passage = example.japanese || grammar.structure;
        const meaning = example.meaningVi || example.meaning || grammar.meaningVi || grammar.meaning;

        // Create simple comprehension question
        const wrongOptions = [
          'Không có trong đoạn văn',
          'Ngược lại với ý chính',
          'Không liên quan',
        ];

        const options = [
          { text: meaning, isCorrect: true },
          ...wrongOptions.map((text) => ({ text, isCorrect: false })),
        ].sort(() => Math.random() - 0.5);

        questions.push({
          id: `reading_${grammar.id}`,
          type: 'reading',
          question: `Đọc đoạn văn sau và chọn nghĩa đúng:\n\n${passage}`,
          questionVi: `Đọc đoạn văn sau và chọn nghĩa đúng:\n\n${passage}`,
          options,
          correctAnswer: meaning,
          data: {
            passage,
            grammarId: grammar.id,
          },
        });
      } catch (error) {
        continue;
      }
    }

    return questions;
  }

  /**
   * Submit answer for a question
   */
  async submitAnswer(testId: number, questionId: string, answer: string) {
    const test = await this.prisma.jLPTTest.findUnique({
      where: { id: testId },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    if (test.status !== 'in_progress') {
      throw new BadRequestException('Test is not in progress');
    }

    const questions: JLPTQuestion[] = JSON.parse(test.questions);
    const question = questions.find((q) => q.id === questionId);

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // Check answer
    const isCorrect = this.checkAnswer(question, answer);

    // Update answers
    const answers = test.answers ? JSON.parse(test.answers) : {};
    
    // ✅ FIX: Check if question was already answered
    const existingAnswer = answers[questionId];
    const wasCorrect = existingAnswer?.isCorrect;
    
    // Update answer
    answers[questionId] = {
      answer,
      isCorrect,
      submittedAt: new Date().toISOString(),
    };

    // ✅ FIX: Calculate delta for correctAnswers
    // Only increment/decrement if answer changed
    let correctAnswersDelta = 0;
    if (wasCorrect === undefined) {
      // First time answering
      correctAnswersDelta = isCorrect ? 1 : 0;
    } else if (wasCorrect !== isCorrect) {
      // Answer changed from correct to incorrect or vice versa
      correctAnswersDelta = isCorrect ? 1 : -1;
    }
    // If wasCorrect === isCorrect, no change needed (delta = 0)

    // Update test
    const updatedTest = await this.prisma.jLPTTest.update({
      where: { id: testId },
      data: {
        answers: JSON.stringify(answers),
        correctAnswers: correctAnswersDelta !== 0
          ? { increment: correctAnswersDelta }
          : undefined,
      },
    });

    return {
      isCorrect,
      correctAnswer: question.correctAnswer,
    };
  }

  /**
   * Check if answer is correct
   */
  private checkAnswer(question: JLPTQuestion, answer: string): boolean {
    const normalizedAnswer = answer.trim().toLowerCase();
    const normalizedCorrect = question.correctAnswer.trim().toLowerCase();

    // Exact match
    if (normalizedAnswer === normalizedCorrect) {
      return true;
    }

    // Check options
    if (question.options) {
      const selectedOption = question.options.find(
        (opt) => opt.text.trim().toLowerCase() === normalizedAnswer,
      );
      return selectedOption?.isCorrect || false;
    }

    return false;
  }

  /**
   * Complete test and calculate score
   */
  async completeTest(testId: number) {
    const test = await this.prisma.jLPTTest.findUnique({
      where: { id: testId },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    if (test.status === 'completed') {
      return test;
    }

    // ✅ FIX: Check time limit before completing
    if (test.startedAt) {
      const elapsedMinutes = (Date.now() - new Date(test.startedAt).getTime()) / 1000 / 60;
      if (elapsedMinutes > test.timeLimit) {
        // Mark as expired if significantly over time limit
        if (elapsedMinutes > test.timeLimit * 1.1) {
          await this.prisma.jLPTTest.update({
            where: { id: testId },
            data: { status: 'expired' },
          });
          throw new BadRequestException('Test time limit exceeded. Test has expired.');
        }
      }
    }

    const config = this.getConfig(test.jlptLevel);
    const answers = test.answers ? JSON.parse(test.answers) : {};
    const questions: JLPTQuestion[] = JSON.parse(test.questions);

    // ✅ FIX: Recalculate score from answers (not from correctAnswers field)
    // This ensures accuracy even if there were bugs in submitAnswer
    let correctCount = 0;
    for (const question of questions) {
      const answerData = answers[question.id];
      if (answerData && answerData.isCorrect) {
        correctCount++;
      }
    }

    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= config.passingScore;

    // Update test
    const updatedTest = await this.prisma.jLPTTest.update({
      where: { id: testId },
      data: {
        status: 'completed',
        score,
        correctAnswers: correctCount, // ✅ Set from recalculation, not increment
        passed,
        completedAt: new Date(),
      },
    });

    // Update user stats if passed
    if (passed) {
      await this.prisma.user.update({
        where: { id: test.userId },
        data: {
          exp: { increment: 200 },
          gold: { increment: 100 },
        },
      });
    }

    return updatedTest;
  }

  /**
   * Get test by ID
   */
  async getTest(testId: number, userId: number) {
    const test = await this.prisma.jLPTTest.findUnique({
      where: { id: testId },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    if (test.userId !== userId) {
      throw new BadRequestException('You do not have access to this test');
    }

    const questions: JLPTQuestion[] = JSON.parse(test.questions);
    const answers = test.answers ? JSON.parse(test.answers) : {};

    return {
      ...test,
      questions: test.status === 'completed' ? questions : questions.map((q) => ({
        ...q,
        correctAnswer: test.status === 'completed' ? q.correctAnswer : undefined,
      })),
      answers,
    };
  }

  /**
   * Get user's test history
   */
  async getUserTests(userId: number, jlptLevel?: string) {
    const where: any = { userId };
    if (jlptLevel) {
      where.jlptLevel = jlptLevel.toUpperCase();
    }

    return this.prisma.jLPTTest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  /**
   * Get test statistics for user
   */
  async getTestStatistics(userId: number) {
    const tests = await this.prisma.jLPTTest.findMany({
      where: {
        userId,
        status: 'completed',
      },
    });

    const stats = {
      totalTests: tests.length,
      passedTests: tests.filter((t) => t.passed).length,
      failedTests: tests.filter((t) => t.passed === false).length,
      averageScore: 0,
      byLevel: {} as Record<string, any>,
    };

    if (tests.length > 0) {
      const totalScore = tests.reduce((sum, t) => sum + (t.score || 0), 0);
      stats.averageScore = Math.round(totalScore / tests.length);
    }

    // Group by level
    for (const test of tests) {
      if (!stats.byLevel[test.jlptLevel]) {
        stats.byLevel[test.jlptLevel] = {
          total: 0,
          passed: 0,
          failed: 0,
          averageScore: 0,
        };
      }

      const levelStats = stats.byLevel[test.jlptLevel];
      levelStats.total++;
      if (test.passed) {
        levelStats.passed++;
      } else {
        levelStats.failed++;
      }
    }

    // Calculate average score per level
    for (const level in stats.byLevel) {
      const levelTests = tests.filter((t) => t.jlptLevel === level);
      if (levelTests.length > 0) {
        const totalScore = levelTests.reduce((sum, t) => sum + (t.score || 0), 0);
        stats.byLevel[level].averageScore = Math.round(totalScore / levelTests.length);
      }
    }

    return stats;
  }
}
