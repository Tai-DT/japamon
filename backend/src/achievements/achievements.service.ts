import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AchievementsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Unlock achievement
   */
  async unlockAchievement(userId: number, type: string, title: string, description: string) {
    // Check if already unlocked
    const existing = await this.prisma.achievement.findUnique({
      where: {
        userId_type: {
          userId,
          type,
        },
      },
    });

    if (existing) {
      return existing; // Already unlocked
    }

    // Create achievement
    const achievement = await this.prisma.achievement.create({
      data: {
        userId,
        type,
        title,
        description,
      },
    });

    return achievement;
  }

  /**
   * Get user achievements
   */
  async getUserAchievements(userId: number) {
    return this.prisma.achievement.findMany({
      where: { userId },
      orderBy: {
        unlockedAt: 'desc',
      },
    });
  }

  /**
   * Check and unlock achievements based on stats
   */
  async checkAchievements(userId: number) {
    const achievements: any[] = [];

    // Get user stats
    const studyProgress = await this.prisma.studyProgress.findMany({
      where: { userId },
    });

    const streak = await this.prisma.studyStreak.findUnique({
      where: { userId },
    });

    const challenges = await this.prisma.vocabChallenge.findMany({
      where: {
        OR: [
          { challengerId: userId, status: 'completed', winnerId: userId },
          { opponentId: userId, status: 'completed', winnerId: userId },
        ],
      },
    });

    // Check vocab master achievements
    const masteredCards = studyProgress.filter((p) => p.masteryScore >= 70).length;
    if (masteredCards >= 100) {
      const ach = await this.unlockAchievement(
        userId,
        'vocab_master_100',
        'Vocab Master',
        'Mastered 100 vocabulary cards',
      );
      achievements.push(ach);
    }
    if (masteredCards >= 500) {
      const ach = await this.unlockAchievement(
        userId,
        'vocab_master_500',
        'Vocab Expert',
        'Mastered 500 vocabulary cards',
      );
      achievements.push(ach);
    }

    // Check streak achievements
    if (streak) {
      if (streak.currentStreak >= 7) {
        const ach = await this.unlockAchievement(
          userId,
          'streak_7',
          'Week Warrior',
          'Maintained a 7-day study streak',
        );
        achievements.push(ach);
      }
      if (streak.currentStreak >= 30) {
        const ach = await this.unlockAchievement(
          userId,
          'streak_30',
          'Monthly Master',
          'Maintained a 30-day study streak',
        );
        achievements.push(ach);
      }
    }

    // Check challenge achievements
    if (challenges.length >= 10) {
      const ach = await this.unlockAchievement(
        userId,
        'challenge_winner_10',
        'Challenge Champion',
        'Won 10 vocabulary challenges',
      );
      achievements.push(ach);
    }

    return achievements;
  }
}
