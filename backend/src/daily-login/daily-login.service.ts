import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccountLimitsService } from '../account-limits/account-limits.service';

// Default rewards for 30 days
const DAILY_REWARDS = [
  { day: 1, rewards: { gold: 50, exp: 20 } },
  { day: 2, rewards: { gold: 75, exp: 30 } },
  { day: 3, rewards: { gold: 100, exp: 40, items: ['common_box'] }, isMilestone: false },
  { day: 4, rewards: { gold: 125, exp: 50 } },
  { day: 5, rewards: { gold: 150, exp: 60 } },
  { day: 6, rewards: { gold: 175, exp: 70 } },
  { day: 7, rewards: { gold: 500, exp: 200, items: ['rare_box'], gacha_tickets: 1 }, isMilestone: true },
  { day: 8, rewards: { gold: 200, exp: 80 } },
  { day: 9, rewards: { gold: 225, exp: 90 } },
  { day: 10, rewards: { gold: 250, exp: 100, items: ['energy_potion'] } },
  { day: 11, rewards: { gold: 275, exp: 110 } },
  { day: 12, rewards: { gold: 300, exp: 120 } },
  { day: 13, rewards: { gold: 325, exp: 130 } },
  { day: 14, rewards: { gold: 1000, exp: 400, items: ['epic_box'], gacha_tickets: 2 }, isMilestone: true },
  { day: 15, rewards: { gold: 350, exp: 140 } },
  { day: 16, rewards: { gold: 375, exp: 150 } },
  { day: 17, rewards: { gold: 400, exp: 160, items: ['cultivation_pill_small'] } },
  { day: 18, rewards: { gold: 425, exp: 170 } },
  { day: 19, rewards: { gold: 450, exp: 180 } },
  { day: 20, rewards: { gold: 475, exp: 190 } },
  { day: 21, rewards: { gold: 1500, exp: 600, items: ['epic_box', 'cultivation_pill_medium'], gacha_tickets: 3 }, isMilestone: true },
  { day: 22, rewards: { gold: 500, exp: 200 } },
  { day: 23, rewards: { gold: 550, exp: 220 } },
  { day: 24, rewards: { gold: 600, exp: 240, items: ['energy_potion'] } },
  { day: 25, rewards: { gold: 650, exp: 260 } },
  { day: 26, rewards: { gold: 700, exp: 280 } },
  { day: 27, rewards: { gold: 750, exp: 300 } },
  { day: 28, rewards: { gold: 800, exp: 320, items: ['rare_box'] } },
  { day: 29, rewards: { gold: 900, exp: 360 } },
  { day: 30, rewards: { gold: 3000, exp: 1000, items: ['legendary_box', 'cultivation_pill_large'], gacha_tickets: 5, special: 'monthly_completion_bonus' }, isMilestone: true },
];

@Injectable()
export class DailyLoginService {
  constructor(
    private prisma: PrismaService,
    private accountLimitsService: AccountLimitsService,
  ) {}

  // Initialize default rewards
  async initializeRewards() {
    const existingRewards = await this.prisma.dailyLoginReward.count();
    if (existingRewards === 0) {
      for (const reward of DAILY_REWARDS) {
        await this.prisma.dailyLoginReward.create({
          data: {
            day: reward.day,
            rewards: JSON.stringify(reward.rewards),
            isMilestone: reward.isMilestone || false,
          },
        });
      }
    }
    return this.prisma.dailyLoginReward.findMany({ orderBy: { day: 'asc' } });
  }

  // Get all rewards
  async getAllRewards() {
    let rewards = await this.prisma.dailyLoginReward.findMany({
      orderBy: { day: 'asc' },
    });

    if (rewards.length === 0) {
      rewards = await this.initializeRewards();
    }

    return rewards.map((r) => ({
      ...r,
      rewards: JSON.parse(r.rewards),
    }));
  }

  // Get or create user daily login
  async getOrCreateUserLogin(userId: number) {
    let userLogin = await this.prisma.userDailyLogin.findUnique({
      where: { userId },
    });

    if (!userLogin) {
      userLogin = await this.prisma.userDailyLogin.create({
        data: {
          userId,
          currentDay: 1,
          monthStartDate: new Date(),
          lastLoginDate: new Date(),
          totalLogins: 1,
          consecutiveDays: 1,
          claimedDays: '[]',
        },
      });
    }

    return {
      ...userLogin,
      claimedDays: JSON.parse(userLogin.claimedDays),
    };
  }

  // Check and update login streak
  async checkLogin(userId: number) {
    const userLogin = await this.getOrCreateUserLogin(userId);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastLogin = new Date(userLogin.lastLoginDate);
    const lastLoginDay = new Date(
      lastLogin.getFullYear(),
      lastLogin.getMonth(),
      lastLogin.getDate(),
    );

    // Check if already logged in today
    if (today.getTime() === lastLoginDay.getTime()) {
      return {
        ...userLogin,
        alreadyLoggedInToday: true,
        canClaim: false,
      };
    }

    // Calculate consecutive days
    const daysDiff = Math.floor(
      (today.getTime() - lastLoginDay.getTime()) / (1000 * 60 * 60 * 24),
    );

    let newConsecutiveDays = userLogin.consecutiveDays;
    let newCurrentDay = userLogin.currentDay;

    if (daysDiff === 1) {
      // Consecutive login
      newConsecutiveDays++;
      newCurrentDay = Math.min(30, userLogin.currentDay + 1);

      // Check for 30-day streak unlock
      if (newConsecutiveDays >= 30) {
        await this.accountLimitsService.checkStreakUnlock(userId);
      }
    } else if (daysDiff > 1) {
      // Streak broken
      newConsecutiveDays = 1;
      // Don't reset current day in monthly cycle
    }

    // Check if need to reset monthly cycle
    const monthStart = new Date(userLogin.monthStartDate);
    const monthsDiff =
      (now.getFullYear() - monthStart.getFullYear()) * 12 +
      (now.getMonth() - monthStart.getMonth());

    if (monthsDiff >= 1) {
      // New month - reset
      newCurrentDay = 1;
      await this.prisma.userDailyLogin.update({
        where: { userId },
        data: {
          currentDay: 1,
          monthStartDate: now,
          lastLoginDate: now,
          totalLogins: { increment: 1 },
          consecutiveDays: newConsecutiveDays,
          claimedDays: '[]',
        },
      });
    } else {
      await this.prisma.userDailyLogin.update({
        where: { userId },
        data: {
          lastLoginDate: now,
          totalLogins: { increment: 1 },
          consecutiveDays: newConsecutiveDays,
          currentDay: newCurrentDay,
        },
      });
    }

    const updatedLogin = await this.getOrCreateUserLogin(userId);
    const canClaim = !updatedLogin.claimedDays.includes(updatedLogin.currentDay);

    return {
      ...updatedLogin,
      alreadyLoggedInToday: false,
      canClaim,
      streakBroken: daysDiff > 1,
    };
  }

  // Claim daily reward
  async claimReward(userId: number) {
    const userLogin = await this.getOrCreateUserLogin(userId);

    // Check if already claimed today
    if (userLogin.claimedDays.includes(userLogin.currentDay)) {
      throw new BadRequestException('Already claimed today\'s reward');
    }

    // Get reward for current day
    const rewardData = await this.prisma.dailyLoginReward.findUnique({
      where: { day: userLogin.currentDay },
    });

    if (!rewardData) {
      throw new BadRequestException('Reward not found for this day');
    }

    const rewards = JSON.parse(rewardData.rewards);

    // Apply rewards
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        gold: { increment: rewards.gold || 0 },
        exp: { increment: rewards.exp || 0 },
      },
    });

    // Mark as claimed
    const newClaimedDays = [...userLogin.claimedDays, userLogin.currentDay];
    await this.prisma.userDailyLogin.update({
      where: { userId },
      data: {
        claimedDays: JSON.stringify(newClaimedDays),
      },
    });

    return {
      day: userLogin.currentDay,
      rewards,
      isMilestone: rewardData.isMilestone,
      message: rewardData.isMilestone
        ? `🎉 Milestone reached! Day ${userLogin.currentDay} completed!`
        : `Day ${userLogin.currentDay} reward claimed!`,
    };
  }

  // Get login status
  async getLoginStatus(userId: number) {
    const userLogin = await this.getOrCreateUserLogin(userId);
    const allRewards = await this.getAllRewards();

    return {
      currentDay: userLogin.currentDay,
      consecutiveDays: userLogin.consecutiveDays,
      totalLogins: userLogin.totalLogins,
      claimedDays: userLogin.claimedDays,
      canClaim: !userLogin.claimedDays.includes(userLogin.currentDay),
      rewards: allRewards.map((r) => ({
        ...r,
        claimed: userLogin.claimedDays.includes(r.day),
        current: r.day === userLogin.currentDay,
      })),
      daysUntilUnlock: Math.max(0, 30 - userLogin.consecutiveDays),
    };
  }
}
