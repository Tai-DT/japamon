import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { COMBO_MULTIPLIERS, getComboMultiplier } from '../common/constants';

@Injectable()
export class ComboService {
  constructor(private prisma: PrismaService) {}

  // Get or create user combo
  async getOrCreateCombo(userId: number) {
    let combo = await this.prisma.userCombo.findUnique({
      where: { userId },
    });

    if (!combo) {
      combo = await this.prisma.userCombo.create({
        data: {
          userId,
          currentCombo: 0,
          highestCombo: 0,
          currentMultiplier: 1.0,
        },
      });
    }

    return combo;
  }

  // Calculate multiplier for combo count (using centralized function)
  private getMultiplier(combo: number): number {
    return getComboMultiplier(combo);
  }

  // Record correct answer (increase combo)
  async recordCorrect(userId: number) {
    const combo = await this.getOrCreateCombo(userId);
    const newCombo = combo.currentCombo + 1;
    const newMultiplier = this.getMultiplier(newCombo);
    const newHighest = Math.max(combo.highestCombo, newCombo);

    const updated = await this.prisma.userCombo.update({
      where: { userId },
      data: {
        currentCombo: newCombo,
        highestCombo: newHighest,
        currentMultiplier: newMultiplier,
        lastCorrectAt: new Date(),
        totalCorrectStreak: { increment: 1 },
        sessionStartedAt: combo.sessionStartedAt || new Date(),
      },
    });

    // Check for combo milestones
    const milestones = [10, 20, 30, 50, 100];
    const milestoneReached = milestones.includes(newCombo);

    return {
      ...updated,
      isNewHighest: newCombo === newHighest && newCombo > 1,
      milestoneReached,
      nextMilestone: milestones.find((m) => m > newCombo) || null,
      comboTiers: COMBO_MULTIPLIERS,
    };
  }

  // Record wrong answer (reset combo)
  async recordWrong(userId: number) {
    const combo = await this.getOrCreateCombo(userId);
    const lostCombo = combo.currentCombo;

    const updated = await this.prisma.userCombo.update({
      where: { userId },
      data: {
        currentCombo: 0,
        currentMultiplier: 1.0,
        comboBreaks: { increment: lostCombo > 0 ? 1 : 0 },
        sessionStartedAt: null,
        lastCorrectAt: null,
      },
    });

    return {
      ...updated,
      lostCombo,
      wasHighCombo: lostCombo >= 10,
    };
  }

  // Get current combo status
  async getComboStatus(userId: number) {
    const combo = await this.getOrCreateCombo(userId);

    // Find current tier and next tier
    let currentTier: typeof COMBO_MULTIPLIERS[number] = COMBO_MULTIPLIERS[0];
    let nextTier: typeof COMBO_MULTIPLIERS[number] | null = COMBO_MULTIPLIERS[1] || null;

    for (let i = 0; i < COMBO_MULTIPLIERS.length; i++) {
      if (combo.currentCombo >= COMBO_MULTIPLIERS[i].minCombo) {
        currentTier = COMBO_MULTIPLIERS[i];
        nextTier = COMBO_MULTIPLIERS[i + 1] || null;
      }
    }

    return {
      currentCombo: combo.currentCombo,
      highestCombo: combo.highestCombo,
      currentMultiplier: combo.currentMultiplier,
      totalCorrectStreak: combo.totalCorrectStreak,
      comboBreaks: combo.comboBreaks,
      currentTier,
      nextTier,
      comboToNextTier: nextTier ? nextTier.minCombo - combo.currentCombo : 0,
      allTiers: COMBO_MULTIPLIERS,
    };
  }

  // Apply combo multiplier to rewards
  applyComboMultiplier(
    baseExp: number,
    baseGold: number,
    multiplier: number,
  ): { exp: number; gold: number; bonusExp: number; bonusGold: number } {
    const exp = Math.floor(baseExp * multiplier);
    const gold = Math.floor(baseGold * multiplier);

    return {
      exp,
      gold,
      bonusExp: exp - baseExp,
      bonusGold: gold - baseGold,
    };
  }

  // Get combo leaderboard
  async getLeaderboard(limit = 10) {
    const leaders = await this.prisma.userCombo.findMany({
      orderBy: { highestCombo: 'desc' },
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

    return leaders.map((l, index) => ({
      rank: index + 1,
      userId: l.userId,
      email: l.user.email.split('@')[0] + '***',
      level: l.user.level,
      highestCombo: l.highestCombo,
      totalCorrectStreak: l.totalCorrectStreak,
    }));
  }
}
