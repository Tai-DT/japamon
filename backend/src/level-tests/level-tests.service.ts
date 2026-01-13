import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class LevelTestsService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
  ) {}

  async createTest(userId: number, level: number) {
    // Lấy từ vựng theo cấp độ
    const jlptLevel = this.getJlptLevel(level);
    const vocabCards = await this.prisma.vocabCard.findMany({
      where: { jlptLevel },
      take: 20, // 20 câu hỏi
    });

    if (vocabCards.length < 10) {
      throw new BadRequestException('Not enough vocab cards for this level');
    }

    // Shuffle và chọn 10 câu
    const selectedCards = this.shuffleArray(vocabCards).slice(0, 10);
    const cardIds = selectedCards.map((c: any) => c.id);

    const test = await this.prisma.levelTest.create({
      data: {
        userId,
        level,
        vocabCardIds: JSON.stringify(cardIds),
        userAnswers: JSON.stringify({}),
      },
    });

    return {
      testId: test.id,
      vocabCards: selectedCards.map((c: any) => ({
        id: c.id,
        kanji: c.kanji,
        kana: c.kana,
        romaji: c.romaji,
        // Không trả về meaning
      })),
    };
  }

  async submitTest(testId: number, userId: number, answers: Record<number, string>) {
    const test = await this.prisma.levelTest.findUnique({
      where: { id: testId },
    });

    if (!test || test.userId !== userId) {
      throw new BadRequestException('Test not found');
    }

    if (test.completedAt) {
      throw new BadRequestException('Test already completed');
    }

    const cardIds: number[] = JSON.parse(test.vocabCardIds);
    const vocabCards = await this.prisma.vocabCard.findMany({
      where: { id: { in: cardIds } },
    });

    let correctCount = 0;
    const results: Record<number, boolean> = {};

    for (const card of vocabCards) {
      const userAnswer = answers[card.id];
      const isCorrect = userAnswer?.toLowerCase().trim() === card.meaning.toLowerCase().trim();
      results[card.id] = isCorrect;
      if (isCorrect) correctCount++;
    }

    const score = Math.round((correctCount / vocabCards.length) * 100);
    const passed = score >= 70; // Cần 70% để pass

    const updatedTest = await this.prisma.levelTest.update({
      where: { id: testId },
      data: {
        userAnswers: JSON.stringify(answers),
        score,
        passed,
        completedAt: new Date(),
      },
    });

    if (passed) {
      // Update user: unlock PK access và tăng level tests passed
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          pkAccessUnlocked: true,
          levelTestsPassed: { increment: 1 },
        },
      });
    }

    return {
      test: updatedTest,
      results,
      correctCount,
      totalCount: vocabCards.length,
      score,
      passed,
    };
  }

  async getUserTests(userId: number) {
    return this.prisma.levelTest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  private getJlptLevel(level: number): string {
    if (level <= 1) return 'N5';
    if (level <= 2) return 'N4';
    if (level <= 3) return 'N3';
    if (level <= 4) return 'N2';
    return 'N1';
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



