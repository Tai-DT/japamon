import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccountLimitsService } from '../account-limits/account-limits.service';

@Injectable()
export class StudyStreakService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => AccountLimitsService))
    private accountLimitsService: AccountLimitsService,
  ) {}

  /**
   * Update streak khi user học từ vựng
   */
  async updateStreak(userId: number) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Get or create streak
    let streak = await this.prisma.studyStreak.findUnique({
      where: { userId },
    });

    if (!streak) {
      // Create new streak
      streak = await this.prisma.studyStreak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastStudyDate: today,
        },
      });
      return streak;
    }

    // Check if last study was today
    const lastStudyDate = streak.lastStudyDate
      ? new Date(streak.lastStudyDate.getFullYear(), streak.lastStudyDate.getMonth(), streak.lastStudyDate.getDate())
      : null;

    const isToday = lastStudyDate && lastStudyDate.getTime() === today.getTime();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = lastStudyDate && lastStudyDate.getTime() === yesterday.getTime();

    let newCurrentStreak = streak.currentStreak;
    let newLongestStreak = streak.longestStreak;

    if (isToday) {
      // Already studied today, don't update streak
      return streak;
    } else if (isYesterday) {
      // Studied yesterday, continue streak
      newCurrentStreak = streak.currentStreak + 1;
    } else {
      // Streak broken, reset to 1
      newCurrentStreak = 1;
    }

    // Update longest streak if needed
    if (newCurrentStreak > streak.longestStreak) {
      newLongestStreak = newCurrentStreak;
    }

    // Update streak
    streak = await this.prisma.studyStreak.update({
      where: { userId },
      data: {
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastStudyDate: today,
      },
    });

    // Check if 30-day streak unlock should be triggered
    if (newCurrentStreak >= 30) {
      try {
        await this.accountLimitsService.checkStreakUnlock(userId);
      } catch (error) {
        // Don't throw, just log - streak update should not fail if unlock check fails
        console.error('Failed to check streak unlock:', error);
      }
    }

    return streak;
  }

  /**
   * Get streak của user
   */
  async getStreak(userId: number) {
    let streak = await this.prisma.studyStreak.findUnique({
      where: { userId },
    });

    if (!streak) {
      // Create if doesn't exist
      streak = await this.prisma.studyStreak.create({
        data: {
          userId,
          currentStreak: 0,
          longestStreak: 0,
        },
      });
    }

    return streak;
  }

  /**
   * Get leaderboard streaks
   */
  async getStreakLeaderboard(limit: number = 10) {
    return this.prisma.studyStreak.findMany({
      orderBy: {
        currentStreak: 'desc',
      },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
      },
    });
  }
}
