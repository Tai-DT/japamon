import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { isVipActive } from '../common/helpers';

// Default limits for free users
const FREE_LIMITS = {
  dailyStudyLimit: 50,
  dailyBattleLimit: 5,
  dailyGachaLimit: 1,
  dailyDungeonLimit: 3,
};

// VIP limits (unlimited = -1 means no limit)
const VIP_LIMITS = {
  dailyStudyLimit: -1, // Unlimited
  dailyBattleLimit: -1,
  dailyGachaLimit: 3,
  dailyDungeonLimit: 10,
};

@Injectable()
export class AccountLimitsService {
  constructor(private prisma: PrismaService) {}

  // Get or create account limits for user
  async getOrCreateLimits(userId: number) {
    let limits = await this.prisma.accountLimit.findUnique({
      where: { userId },
    });

    if (!limits) {
      limits = await this.prisma.accountLimit.create({
        data: {
          userId,
          ...FREE_LIMITS,
          lastResetDate: new Date(),
        },
      });
    }

    // Check if we need to reset daily limits (use UTC to prevent timezone abuse)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const lastReset = new Date(limits.lastResetDate);
    lastReset.setUTCHours(0, 0, 0, 0);

    if (today > lastReset) {
      limits = await this.prisma.accountLimit.update({
        where: { userId },
        data: {
          dailyStudyUsed: 0,
          dailyBattleUsed: 0,
          dailyGachaUsed: 0,
          dailyDungeonUsed: 0,
          lastResetDate: new Date(),
        },
      });
    }

    return limits;
  }

  // Check if user can perform action
  async canPerformAction(
    userId: number,
    action: 'study' | 'battle' | 'gacha' | 'dungeon',
  ): Promise<{ allowed: boolean; remaining: number; limit: number }> {
    const limits = await this.getOrCreateLimits(userId);
    const vipActive = await isVipActive(this.prisma, userId);

    // If unlimited (VIP or 30-day streak unlock)
    if (limits.isUnlimited || vipActive) {
      const vipLimit = VIP_LIMITS[`daily${action.charAt(0).toUpperCase() + action.slice(1)}Limit`];
      if (vipLimit === -1) {
        return { allowed: true, remaining: -1, limit: -1 };
      }
    }

    const limitKey = `daily${action.charAt(0).toUpperCase() + action.slice(1)}Limit`;
    const usedKey = `daily${action.charAt(0).toUpperCase() + action.slice(1)}Used`;

    const limit = limits[limitKey];
    const used = limits[usedKey];
    const remaining = limit - used;

    return {
      allowed: remaining > 0,
      remaining: Math.max(0, remaining),
      limit,
    };
  }

  // Use an action (increment usage counter)
  async useAction(
    userId: number,
    action: 'study' | 'battle' | 'gacha' | 'dungeon',
  ): Promise<void> {
    const check = await this.canPerformAction(userId, action);

    if (!check.allowed && check.limit !== -1) {
      throw new ForbiddenException(
        `Daily ${action} limit reached. Upgrade to VIP or wait until tomorrow.`,
      );
    }

    if (check.limit !== -1) {
      const usedKey = `daily${action.charAt(0).toUpperCase() + action.slice(1)}Used`;
      await this.prisma.accountLimit.update({
        where: { userId },
        data: {
          [usedKey]: { increment: 1 },
        },
      });
    }
  }

  // Unlock unlimited access (VIP purchase or 30-day streak)
  async unlockUnlimited(
    userId: number,
    reason: 'vip' | 'streak_30',
  ): Promise<void> {
    await this.getOrCreateLimits(userId);
    await this.prisma.accountLimit.update({
      where: { userId },
      data: {
        isUnlimited: true,
        unlockedAt: new Date(),
        unlockReason: reason,
      },
    });
  }

  // Check 30-day streak and unlock if eligible
  async checkStreakUnlock(userId: number): Promise<boolean> {
    const streak = await this.prisma.studyStreak.findUnique({
      where: { userId },
    });

    if (streak && streak.currentStreak >= 30) {
      const limits = await this.getOrCreateLimits(userId);
      if (!limits.isUnlimited) {
        await this.unlockUnlimited(userId, 'streak_30');
        return true;
      }
    }

    return false;
  }

  // Get user's current limits status
  async getLimitsStatus(userId: number) {
    const limits = await this.getOrCreateLimits(userId);
    const vipActive = await isVipActive(this.prisma, userId);

    return {
      isUnlimited: limits.isUnlimited || vipActive,
      unlockReason: limits.unlockReason,
      study: {
        limit: limits.isUnlimited || vipActive ? -1 : limits.dailyStudyLimit,
        used: limits.dailyStudyUsed,
        remaining: limits.isUnlimited || vipActive ? -1 : limits.dailyStudyLimit - limits.dailyStudyUsed,
      },
      battle: {
        limit: limits.isUnlimited || vipActive ? -1 : limits.dailyBattleLimit,
        used: limits.dailyBattleUsed,
        remaining: limits.isUnlimited || vipActive ? -1 : limits.dailyBattleLimit - limits.dailyBattleUsed,
      },
      gacha: {
        limit: vipActive ? VIP_LIMITS.dailyGachaLimit : limits.dailyGachaLimit,
        used: limits.dailyGachaUsed,
        remaining: (vipActive ? VIP_LIMITS.dailyGachaLimit : limits.dailyGachaLimit) - limits.dailyGachaUsed,
      },
      dungeon: {
        limit: vipActive ? VIP_LIMITS.dailyDungeonLimit : limits.dailyDungeonLimit,
        used: limits.dailyDungeonUsed,
        remaining: (vipActive ? VIP_LIMITS.dailyDungeonLimit : limits.dailyDungeonLimit) - limits.dailyDungeonUsed,
      },
      lastResetDate: limits.lastResetDate,
    };
  }
}
