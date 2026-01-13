import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get learning analytics for user
   */
  async getLearningAnalytics(userId: number, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get study progress stats
    const studyProgress = await this.prisma.studyProgress.findMany({
      where: {
        userId,
      },
      include: {
        vocabCard: true,
      },
    });

    // Get review sessions
    const reviewSessions = await this.prisma.reviewSession.findMany({
      where: {
        userId,
        startedAt: {
          gte: startDate,
        },
      },
    });

    // Calculate stats
    const totalCards = studyProgress.length;
    const masteredCards = studyProgress.filter((p) => p.masteryScore >= 70).length;
    const averageMastery = totalCards > 0
      ? studyProgress.reduce((sum, p) => sum + p.masteryScore, 0) / totalCards
      : 0;

    // Mastery distribution
    const masteryDistribution = {
      beginner: studyProgress.filter((p) => p.masteryScore < 30).length,
      intermediate: studyProgress.filter((p) => p.masteryScore >= 30 && p.masteryScore < 60).length,
      advanced: studyProgress.filter((p) => p.masteryScore >= 60 && p.masteryScore < 80).length,
      mastered: studyProgress.filter((p) => p.masteryScore >= 80).length,
    };

    // JLPT level breakdown
    const jlptBreakdown = this.calculateJLPTBreakdown(studyProgress);

    // Topic breakdown
    const topicBreakdown = this.calculateTopicBreakdown(studyProgress);

    // Weekly progress (last 4 weeks)
    const weeklyProgress = await this.calculateWeeklyProgress(userId, 4);

    // Learning velocity (cards per day)
    const learningVelocity = this.calculateLearningVelocity(studyProgress, days);

    // Review session stats
    const totalReviewSessions = reviewSessions.length;
    const totalCardsReviewed = reviewSessions.reduce((sum, s) => sum + s.cardsReviewed, 0);
    const averageAccuracy = totalCardsReviewed > 0
      ? reviewSessions.reduce((sum, s) => {
          const accuracy = s.cardsReviewed > 0 ? (s.correctCount / s.cardsReviewed) * 100 : 0;
          return sum + accuracy;
        }, 0) / totalReviewSessions
      : 0;

    return {
      overview: {
        totalCards,
        masteredCards,
        averageMastery: Math.round(averageMastery * 100) / 100,
        masteryPercentage: totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0,
      },
      masteryDistribution,
      jlptBreakdown,
      topicBreakdown,
      weeklyProgress,
      learningVelocity,
      reviewStats: {
        totalSessions: totalReviewSessions,
        totalCardsReviewed,
        averageAccuracy: Math.round(averageAccuracy * 100) / 100,
      },
    };
  }

  /**
   * Calculate JLPT level breakdown
   */
  private calculateJLPTBreakdown(studyProgress: any[]) {
    const breakdown: Record<string, { total: number; mastered: number }> = {};

    studyProgress.forEach((progress) => {
      const level = progress.vocabCard.jlptLevel || 'unknown';
      if (!breakdown[level]) {
        breakdown[level] = { total: 0, mastered: 0 };
      }
      breakdown[level].total++;
      if (progress.masteryScore >= 70) {
        breakdown[level].mastered++;
      }
    });

    return breakdown;
  }

  /**
   * Calculate topic breakdown
   */
  private calculateTopicBreakdown(studyProgress: any[]) {
    const breakdown: Record<string, { total: number; mastered: number }> = {};

    studyProgress.forEach((progress) => {
      const topic = progress.vocabCard.topic || 'unknown';
      if (!breakdown[topic]) {
        breakdown[topic] = { total: 0, mastered: 0 };
      }
      breakdown[topic].total++;
      if (progress.masteryScore >= 70) {
        breakdown[topic].mastered++;
      }
    });

    return breakdown;
  }

  /**
   * Calculate weekly progress
   */
  private async calculateWeeklyProgress(userId: number, weeks: number) {
    const weeklyData: any[] = [];

    for (let i = weeks - 1; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      // Count cards studied in this week
      const cardsStudied = await this.prisma.studyProgress.count({
        where: {
          userId,
          updatedAt: {
            gte: weekStart,
            lt: weekEnd,
          },
        },
      });

      // Count correct answers
      const progressInWeek = await this.prisma.studyProgress.findMany({
        where: {
          userId,
          updatedAt: {
            gte: weekStart,
            lt: weekEnd,
          },
        },
      });

      const correctCount = progressInWeek.reduce((sum, p) => sum + p.correctCount, 0);
      const totalReviews = progressInWeek.reduce((sum, p) => sum + p.reviewCount, 0);
      const accuracy = totalReviews > 0 ? (correctCount / totalReviews) * 100 : 0;

      weeklyData.push({
        week: i + 1,
        startDate: weekStart.toISOString(),
        endDate: weekEnd.toISOString(),
        cardsStudied,
        accuracy: Math.round(accuracy * 100) / 100,
      });
    }

    return weeklyData;
  }

  /**
   * Calculate learning velocity (cards per day)
   */
  private calculateLearningVelocity(studyProgress: any[], days: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const recentProgress = studyProgress.filter((p) => {
      const updatedAt = new Date(p.updatedAt);
      return updatedAt >= startDate;
    });

    const cardsPerDay = days > 0 ? recentProgress.length / days : 0;

    return {
      cardsPerDay: Math.round(cardsPerDay * 100) / 100,
      totalCardsInPeriod: recentProgress.length,
      periodDays: days,
    };
  }

  /**
   * Get performance trends
   */
  async getPerformanceTrends(userId: number, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const reviewSessions = await this.prisma.reviewSession.findMany({
      where: {
        userId,
        startedAt: {
          gte: startDate,
        },
        completedAt: {
          not: null,
        },
      },
      orderBy: {
        startedAt: 'asc',
      },
    });

    // Group by day
    const dailyTrends: Record<string, { accuracy: number; cardsReviewed: number }> = {};

    reviewSessions.forEach((session) => {
      const date = new Date(session.startedAt).toISOString().split('T')[0];
      if (!dailyTrends[date]) {
        dailyTrends[date] = { accuracy: 0, cardsReviewed: 0 };
      }

      const accuracy = session.cardsReviewed > 0
        ? (session.correctCount / session.cardsReviewed) * 100
        : 0;

      dailyTrends[date].accuracy = accuracy;
      dailyTrends[date].cardsReviewed = session.cardsReviewed;
    });

    return Object.entries(dailyTrends).map(([date, data]) => ({
      date,
      accuracy: Math.round(data.accuracy * 100) / 100,
      cardsReviewed: data.cardsReviewed,
    }));
  }
}
