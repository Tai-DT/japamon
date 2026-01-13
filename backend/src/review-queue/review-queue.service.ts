import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewQueueService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get review queue for user (cards that need review)
   */
  async getReviewQueue(userId: number, limit: number = 50) {
    const now = new Date();

    // Get cards that need review (nextReviewDate <= now)
    const progressToReview = await this.prisma.studyProgress.findMany({
      where: {
        userId,
        nextReviewDate: {
          lte: now,
        },
      },
      include: {
        vocabCard: true,
      },
      orderBy: [
        { nextReviewDate: 'asc' }, // Oldest first
        { masteryScore: 'asc' }, // Lower mastery first
      ],
      take: limit,
    });

    // Also get cards with low mastery score (< 50) that haven't been reviewed recently
    const lowMasteryCards = await this.prisma.studyProgress.findMany({
      where: {
        userId,
        masteryScore: {
          lt: 50,
        },
        nextReviewDate: {
          gt: now, // Not due yet but low mastery
        },
      },
      include: {
        vocabCard: true,
      },
      orderBy: {
        masteryScore: 'asc',
      },
      take: Math.floor(limit / 2), // Half of limit
    });

    // Combine and deduplicate
    const allCards = [...progressToReview];
    const existingIds = new Set(progressToReview.map((p) => p.vocabCardId));
    
    for (const card of lowMasteryCards) {
      if (!existingIds.has(card.vocabCardId)) {
        allCards.push(card);
      }
    }

    return allCards.slice(0, limit);
  }

  /**
   * Start a review session
   */
  async startReviewSession(userId: number) {
    const session = await this.prisma.reviewSession.create({
      data: {
        userId,
        startedAt: new Date(),
        cardsReviewed: 0,
        correctCount: 0,
        incorrectCount: 0,
      },
    });

    return session;
  }

  /**
   * Update review session
   */
  async updateReviewSession(
    sessionId: number,
    isCorrect: boolean,
  ) {
    const session = await this.prisma.reviewSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new Error('Review session not found');
    }

    const updated = await this.prisma.reviewSession.update({
      where: { id: sessionId },
      data: {
        cardsReviewed: { increment: 1 },
        correctCount: isCorrect ? { increment: 1 } : undefined,
        incorrectCount: !isCorrect ? { increment: 1 } : undefined,
      },
    });

    return updated;
  }

  /**
   * Complete review session
   */
  async completeReviewSession(sessionId: number) {
    const session = await this.prisma.reviewSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new Error('Review session not found');
    }

    const updated = await this.prisma.reviewSession.update({
      where: { id: sessionId },
      data: {
        completedAt: new Date(),
      },
    });

    return updated;
  }

  /**
   * Get review session history
   */
  async getReviewSessionHistory(userId: number, limit: number = 20) {
    return this.prisma.reviewSession.findMany({
      where: { userId },
      orderBy: {
        startedAt: 'desc',
      },
      take: limit,
    });
  }
}
