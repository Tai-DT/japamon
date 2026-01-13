import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

// Tribulation JLPT level mapping by realm
const REALM_JLPT_MAPPING = {
  1: null, // Mortal - no tribulation
  2: 'N5', // Qi Refining
  3: 'N5', // Foundation
  4: 'N4', // Core Formation
  5: 'N4', // Nascent Soul
  6: 'N3', // Soul Transformation
  7: 'N3', // Void Refinement
  8: 'N2', // Body Integration
  9: 'N2', // Mahayana
  10: 'N1', // Tribulation
};

// Lifespan (days) by realm level - higher realm = less time
const REALM_LIFESPAN = {
  1: 0, // No deadline
  2: 30, // 30 days
  3: 25,
  4: 20,
  5: 15,
  6: 12,
  7: 10,
  8: 7,
  9: 5,
  10: 3, // Only 3 days for final tribulation
};

// Exp penalty percentage by realm
const REALM_EXP_PENALTY = {
  1: 0,
  2: 0.1, // 10%
  3: 0.15,
  4: 0.2,
  5: 0.25,
  6: 0.3,
  7: 0.35,
  8: 0.4,
  9: 0.45,
  10: 0.5, // 50% exp loss
};

@Injectable()
export class TribulationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Check if user needs to face tribulation
   * Called when user reaches Đỉnh Phong (peak) of a realm
   */
  async checkTribulationRequired(userId: number): Promise<{
    required: boolean;
    deadline?: Date;
    jlptLevel?: string;
    message?: string;
  }> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      return { required: false };
    }

    // Check if at Đỉnh Phong (sub-level 4) and not already in tribulation
    if (cultivation.subLevel === 4 && cultivation.tribulationStatus === 'none') {
      const nextRealm = await this.prisma.cultivationRealm.findFirst({
        where: { level: cultivation.realm.level + 1 },
      });

      if (!nextRealm) {
        return { required: false, message: 'Already at highest realm' };
      }

      const jlptLevel = REALM_JLPT_MAPPING[nextRealm.level] || 'N5';
      const lifespanDays = REALM_LIFESPAN[nextRealm.level] || 30;
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + lifespanDays);

      return {
        required: true,
        deadline,
        jlptLevel,
        message: `Bạn đã đạt Đỉnh Phong ${cultivation.realm.nameVi}! Phải vượt qua Độ Kiếp ${nextRealm.nameVi} trong ${lifespanDays} ngày.`,
      };
    }

    return { required: false };
  }

  /**
   * Trigger tribulation when user reaches peak
   */
  async triggerTribulation(userId: number): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      throw new NotFoundException('Cultivation not found');
    }

    if (cultivation.isAccountLocked) {
      throw new ForbiddenException('Tài khoản đã bị khoá do không vượt qua Độ Kiếp');
    }

    if (cultivation.subLevel !== 4) {
      throw new BadRequestException('Phải đạt Đỉnh Phong mới có thể Độ Kiếp');
    }

    if (cultivation.tribulationStatus === 'pending') {
      throw new BadRequestException('Đang chờ Độ Kiếp');
    }

    // Get next realm info
    const nextRealm = await this.prisma.cultivationRealm.findFirst({
      where: { level: cultivation.realm.level + 1 },
    });

    if (!nextRealm) {
      throw new BadRequestException('Đã đạt cảnh giới cao nhất');
    }

    // Set lifespan deadline
    const lifespanDays = REALM_LIFESPAN[nextRealm.level] || 30;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + lifespanDays);

    // Update cultivation to pending tribulation
    await this.prisma.userCultivation.update({
      where: { userId },
      data: {
        tribulationStatus: 'pending',
        lifespanDeadline: deadline,
      },
    });

    return {
      message: `Độ Kiếp ${nextRealm.nameVi} đã bắt đầu!`,
      deadline,
      lifespanDays,
      jlptLevel: REALM_JLPT_MAPPING[nextRealm.level] || 'N5',
      warning: `Nếu không vượt qua trong ${lifespanDays} ngày, tài khoản sẽ bị khoá!`,
    };
  }

  /**
   * Start a tribulation test
   */
  async startTribulationTest(userId: number): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      throw new NotFoundException('Cultivation not found');
    }

    if (cultivation.isAccountLocked) {
      throw new ForbiddenException('Tài khoản đã bị khoá');
    }

    if (cultivation.tribulationStatus !== 'pending') {
      throw new BadRequestException('Không có Độ Kiếp đang chờ');
    }

    // Check for existing in-progress test
    const existingTest = await this.prisma.tribulationTest.findFirst({
      where: {
        userCultivationId: cultivation.id,
        status: 'in_progress',
      },
    });

    if (existingTest) {
      throw new BadRequestException('Đang có bài thi Độ Kiếp chưa hoàn thành');
    }

    // Get next realm
    const nextRealm = await this.prisma.cultivationRealm.findFirst({
      where: { level: cultivation.realm.level + 1 },
    });

    if (!nextRealm) {
      throw new BadRequestException('Không tìm thấy cảnh giới tiếp theo');
    }

    // Generate test
    const jlptLevel = REALM_JLPT_MAPPING[nextRealm.level] || 'N5';
    const questionCount = nextRealm.tribulationQuestions || 20;
    const passingScore = nextRealm.tribulationPassScore || 70;
    const timeLimit = nextRealm.tribulationTimeLimit || 30;

    // Get questions from vocab cards and kanji
    const questions = await this.generateTribulationQuestions(jlptLevel, questionCount);

    // Calculate test expiry
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + timeLimit);

    // Create test
    const test = await this.prisma.tribulationTest.create({
      data: {
        userCultivationId: cultivation.id,
        realmId: nextRealm.id,
        jlptLevel,
        questionCount,
        passingScore,
        timeLimit,
        questions: JSON.stringify(questions),
        expiresAt,
      },
      include: { realm: true },
    });

    // Update status
    await this.prisma.userCultivation.update({
      where: { userId },
      data: {
        tribulationStatus: 'in_progress',
        tribulationAttempts: { increment: 1 },
        lastTribulationAt: new Date(),
      },
    });

    return {
      testId: test.id,
      realmName: nextRealm.nameVi,
      jlptLevel,
      questionCount,
      passingScore,
      timeLimit,
      expiresAt,
      questions: questions.map((q: any) => ({
        id: q.id,
        type: q.type,
        question: q.question,
        options: q.options,
      })),
      warning: 'Trả lời sai sẽ mất kinh nghiệm tu luyện!',
    };
  }

  /**
   * Generate tribulation questions from vocab/kanji
   */
  private async generateTribulationQuestions(
    jlptLevel: string,
    count: number,
  ): Promise<any[]> {
    // Get random vocab cards
    const vocabCards = await this.prisma.vocabCard.findMany({
      where: { jlptLevel },
      take: Math.ceil(count * 0.7), // 70% vocab
    });

    // Get random kanji
    const kanji = await this.prisma.kanji.findMany({
      where: { jlptLevel },
      take: Math.floor(count * 0.3), // 30% kanji
    });

    const questions: any[] = [];
    let questionId = 1;

    // Generate vocab questions
    for (const card of vocabCards) {
      if (questions.length >= count) break;

      // Random question type
      const types = ['meaning', 'kana', 'kanji'];
      const type = types[Math.floor(Math.random() * types.length)];

      let question: any;
      if (type === 'meaning') {
        // Get wrong answers
        const wrongAnswers = await this.prisma.vocabCard.findMany({
          where: { jlptLevel, id: { not: card.id } },
          take: 3,
        });

        question = {
          id: questionId++,
          type: 'vocab_meaning',
          question: `「${card.kana}」の意味は？`,
          questionVi: `Nghĩa của「${card.kana}」là gì?`,
          options: this.shuffleArray([
            card.meaning,
            ...wrongAnswers.map((w) => w.meaning),
          ]),
          correctAnswer: card.meaning,
          vocabCardId: card.id,
        };
      } else if (type === 'kana') {
        const wrongAnswers = await this.prisma.vocabCard.findMany({
          where: { jlptLevel, id: { not: card.id } },
          take: 3,
        });

        question = {
          id: questionId++,
          type: 'vocab_reading',
          question: `「${card.meaning}」は日本語で？`,
          questionVi: `"${card.meaning}" trong tiếng Nhật là gì?`,
          options: this.shuffleArray([
            card.kana,
            ...wrongAnswers.map((w) => w.kana),
          ]),
          correctAnswer: card.kana,
          vocabCardId: card.id,
        };
      } else if (card.kanji) {
        const wrongAnswers = await this.prisma.vocabCard.findMany({
          where: { jlptLevel, id: { not: card.id }, kanji: { not: null } },
          take: 3,
        });

        question = {
          id: questionId++,
          type: 'vocab_kanji',
          question: `「${card.kana}」の漢字は？`,
          questionVi: `Kanji của「${card.kana}」là gì?`,
          options: this.shuffleArray([
            card.kanji,
            ...wrongAnswers.filter((w) => w.kanji).map((w) => w.kanji),
          ]),
          correctAnswer: card.kanji,
          vocabCardId: card.id,
        };
      }

      if (question) {
        questions.push(question);
      }
    }

    // Generate kanji questions
    for (const k of kanji) {
      if (questions.length >= count) break;

      const wrongAnswers = await this.prisma.kanji.findMany({
        where: { jlptLevel, id: { not: k.id } },
        take: 3,
      });

      questions.push({
        id: questionId++,
        type: 'kanji_meaning',
        question: `「${k.character}」の意味は？`,
        questionVi: `Nghĩa của「${k.character}」là gì?`,
        options: this.shuffleArray([
          k.meaning,
          ...wrongAnswers.map((w) => w.meaning),
        ]),
        correctAnswer: k.meaning,
        kanjiId: k.id,
      });
    }

    return this.shuffleArray(questions).slice(0, count);
  }

  /**
   * Submit tribulation test answer
   */
  async submitAnswer(
    userId: number,
    testId: number,
    questionId: number,
    answer: string,
  ): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
    });

    if (!cultivation) {
      throw new NotFoundException('Cultivation not found');
    }

    const test = await this.prisma.tribulationTest.findFirst({
      where: {
        id: testId,
        userCultivationId: cultivation.id,
        status: 'in_progress',
      },
    });

    if (!test) {
      throw new NotFoundException('Test not found or already completed');
    }

    // Check if test expired
    if (new Date() > test.expiresAt) {
      await this.failTribulation(userId, testId, 'Hết thời gian làm bài');
      throw new BadRequestException('Hết thời gian! Độ Kiếp thất bại.');
    }

    const questions = JSON.parse(test.questions);
    const question = questions.find((q: any) => q.id === questionId);

    if (!question) {
      throw new BadRequestException('Câu hỏi không tồn tại');
    }

    // Check answer
    const isCorrect = answer === question.correctAnswer;

    // Update answers
    const answers = test.answers ? JSON.parse(test.answers) : {};
    answers[questionId] = { answer, isCorrect };

    const correctCount = Object.values(answers).filter(
      (a: any) => a.isCorrect,
    ).length;

    await this.prisma.tribulationTest.update({
      where: { id: testId },
      data: {
        answers: JSON.stringify(answers),
        correctAnswers: correctCount,
      },
    });

    return {
      isCorrect,
      correctAnswer: question.correctAnswer,
      currentScore: Math.round((correctCount / test.questionCount) * 100),
      questionsAnswered: Object.keys(answers).length,
      totalQuestions: test.questionCount,
    };
  }

  /**
   * Complete tribulation test
   */
  async completeTribulation(userId: number, testId: number): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      throw new NotFoundException('Cultivation not found');
    }

    const test = await this.prisma.tribulationTest.findFirst({
      where: {
        id: testId,
        userCultivationId: cultivation.id,
        status: 'in_progress',
      },
      include: { realm: true },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    // Calculate final score
    const score = Math.round((test.correctAnswers / test.questionCount) * 100);
    const passed = score >= test.passingScore;

    if (passed) {
      return this.passTribulation(userId, testId, score);
    } else {
      return this.failTribulation(userId, testId, `Điểm ${score}% < ${test.passingScore}%`);
    }
  }

  /**
   * Pass tribulation - advance to next realm
   */
  private async passTribulation(
    userId: number,
    testId: number,
    score: number,
  ): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    const test = await this.prisma.tribulationTest.findUnique({
      where: { id: testId },
      include: { realm: true },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    // Update test
    await this.prisma.tribulationTest.update({
      where: { id: testId },
      data: {
        status: 'passed',
        score,
        completedAt: new Date(),
      },
    });

    // Advance to next realm
    await this.prisma.userCultivation.update({
      where: { userId },
      data: {
        realmId: test.realmId,
        subLevel: 1, // Reset to Sơ Kỳ of new realm
        cultivationExp: 0,
        tribulationStatus: 'none',
        lifespanDeadline: null,
        tribulationsPassed: { increment: 1 },
      },
    });

    return {
      success: true,
      message: `🎉 ĐỘ KIẾP THÀNH CÔNG! Chúc mừng bạn đã tiến vào ${test.realm.nameVi}!`,
      score,
      newRealm: test.realm,
      newSubLevel: 'Sơ Kỳ',
    };
  }

  /**
   * Fail tribulation - lose exp
   */
  private async failTribulation(
    userId: number,
    testId: number,
    reason: string,
  ): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      throw new NotFoundException('Cultivation not found');
    }

    const test = await this.prisma.tribulationTest.findUnique({
      where: { id: testId },
      include: { realm: true },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    // Calculate exp penalty (capped at 50% of total cultivation EXP to prevent excessive loss)
    const penaltyPercent = REALM_EXP_PENALTY[test.realm.level] || 0.2;
    const expLostFromCurrent = Math.floor(cultivation.cultivationExp * penaltyPercent);
    // Cap: Don't lose more than 50% of total cultivation EXP
    const maxAllowedLoss = Math.floor(cultivation.totalCultivationExp * 0.5);
    const expLost = Math.min(expLostFromCurrent, maxAllowedLoss);
    const newExp = Math.max(0, cultivation.cultivationExp - expLost);

    // Update test
    await this.prisma.tribulationTest.update({
      where: { id: testId },
      data: {
        status: 'failed',
        score: Math.round((test.correctAnswers / test.questionCount) * 100),
        completedAt: new Date(),
        expPenalty: expLost,
      },
    });

    // Update cultivation - back to pending for retry
    await this.prisma.userCultivation.update({
      where: { userId },
      data: {
        cultivationExp: newExp,
        tribulationStatus: 'pending', // Can retry
        tribulationsFailed: { increment: 1 },
        totalExpLost: { increment: expLost },
      },
    });

    return {
      success: false,
      message: `⚡ ĐỘ KIẾP THẤT BẠI! ${reason}`,
      expLost,
      penaltyPercent: Math.round(penaltyPercent * 100),
      remainingExp: newExp,
      canRetry: true,
      lifespanRemaining: cultivation.lifespanDeadline
        ? Math.ceil(
            (cultivation.lifespanDeadline.getTime() - Date.now()) /
              (1000 * 60 * 60 * 24),
          )
        : null,
      warning: 'Hãy tu luyện thêm và thử lại trước khi hết thọ nguyên!',
    };
  }

  /**
   * Check expired lifespan for a single user (backup check on login)
   */
  async checkUserLifespan(userId: number): Promise<boolean> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      return false;
    }

    // Only check if in pending tribulation status
    if (cultivation.tribulationStatus !== 'pending' || !cultivation.lifespanDeadline) {
      return false;
    }

    const now = new Date();
    if (cultivation.lifespanDeadline <= now && !cultivation.isAccountLocked) {
      // Lock the account
      await this.prisma.userCultivation.update({
        where: { id: cultivation.id },
        data: {
          isAccountLocked: true,
          lockedAt: now,
          lockedReason: `Thọ nguyên đã hết. Không vượt qua Độ Kiếp ${cultivation.realm.nameVi} trong thời hạn.`,
          tribulationStatus: 'failed',
        },
      });
      return true; // Account was locked
    }

    return false; // Account not locked
  }

  /**
   * Check and lock expired accounts (Cron job)
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkExpiredLifespans(): Promise<void> {
    const now = new Date();

    // Find users with expired lifespan
    const expiredUsers = await this.prisma.userCultivation.findMany({
      where: {
        tribulationStatus: 'pending',
        lifespanDeadline: { lte: now },
        isAccountLocked: false,
      },
      include: { user: true, realm: true },
    });

    for (const cultivation of expiredUsers) {
      // Lock the account
      await this.prisma.userCultivation.update({
        where: { id: cultivation.id },
        data: {
          isAccountLocked: true,
          lockedAt: now,
          lockedReason: `Thọ nguyên đã hết. Không vượt qua Độ Kiếp ${cultivation.realm.nameVi} trong thời hạn.`,
          tribulationStatus: 'failed',
        },
      });

      console.log(
        `Account locked: User ${cultivation.userId} - Failed tribulation for ${cultivation.realm.nameVi}`,
      );
    }
  }

  /**
   * Unlock account (Admin only or by special item)
   */
  async unlockAccount(
    userId: number,
    penalty: 'reset_realm' | 'reset_exp' | 'none' = 'reset_exp',
  ): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      throw new NotFoundException('Cultivation not found');
    }

    if (!cultivation.isAccountLocked) {
      throw new BadRequestException('Account is not locked');
    }

    let updateData: any = {
      isAccountLocked: false,
      lockedAt: null,
      lockedReason: null,
      tribulationStatus: 'none',
      lifespanDeadline: null,
    };

    let message = '';

    switch (penalty) {
      case 'reset_realm':
        // Reset to level 1 realm
        const firstRealm = await this.prisma.cultivationRealm.findFirst({
          where: { level: 1 },
        });
        if (firstRealm) {
          updateData.realmId = firstRealm.id;
        }
        updateData.subLevel = 1;
        updateData.cultivationExp = 0;
        updateData.totalCultivationExp = 0;
        message = 'Tài khoản đã được mở khoá. Tu vi đã bị reset về Phàm Nhân.';
        break;

      case 'reset_exp':
        // Reset exp to 0 but keep realm
        updateData.subLevel = 1;
        updateData.cultivationExp = 0;
        message = 'Tài khoản đã được mở khoá. Kinh nghiệm tu luyện đã bị reset.';
        break;

      case 'none':
        message = 'Tài khoản đã được mở khoá (Admin).';
        break;
    }

    await this.prisma.userCultivation.update({
      where: { userId },
      data: updateData,
    });

    return { success: true, message };
  }

  /**
   * Get tribulation status
   */
  async getTribulationStatus(userId: number): Promise<any> {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      return { status: 'not_cultivating' };
    }

    // Get next realm
    const nextRealm = await this.prisma.cultivationRealm.findFirst({
      where: { level: cultivation.realm.level + 1 },
    });

    // Get current tribulation test if any
    const currentTest = await this.prisma.tribulationTest.findFirst({
      where: {
        userCultivationId: cultivation.id,
        status: 'in_progress',
      },
    });

    // Get test history
    const testHistory = await this.prisma.tribulationTest.findMany({
      where: { userCultivationId: cultivation.id },
      include: { realm: true },
      orderBy: { startedAt: 'desc' },
      take: 10,
    });

    return {
      currentRealm: cultivation.realm,
      subLevel: cultivation.subLevel,
      tribulationStatus: cultivation.tribulationStatus,
      isAccountLocked: cultivation.isAccountLocked,
      lockedReason: cultivation.lockedReason,
      lifespanDeadline: cultivation.lifespanDeadline,
      lifespanRemaining: cultivation.lifespanDeadline
        ? Math.max(
            0,
            Math.ceil(
              (cultivation.lifespanDeadline.getTime() - Date.now()) /
                (1000 * 60 * 60 * 24),
            ),
          )
        : null,
      nextRealm,
      currentTest: currentTest
        ? {
            id: currentTest.id,
            jlptLevel: currentTest.jlptLevel,
            questionCount: currentTest.questionCount,
            passingScore: currentTest.passingScore,
            expiresAt: currentTest.expiresAt,
            timeRemaining: Math.max(
              0,
              Math.ceil(
                (currentTest.expiresAt.getTime() - Date.now()) / (1000 * 60),
              ),
            ),
          }
        : null,
      stats: {
        totalAttempts: cultivation.tribulationAttempts,
        passed: cultivation.tribulationsPassed,
        failed: cultivation.tribulationsFailed,
        totalExpLost: cultivation.totalExpLost,
      },
      history: testHistory.map((t) => ({
        id: t.id,
        realm: t.realm.nameVi,
        status: t.status,
        score: t.score,
        expPenalty: t.expPenalty,
        startedAt: t.startedAt,
        completedAt: t.completedAt,
      })),
    };
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}
