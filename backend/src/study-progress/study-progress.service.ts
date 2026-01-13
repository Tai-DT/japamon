import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { UserJapamonsService } from '../user-japamons/user-japamons.service';
import { StudyStreakService } from '../study-streak/study-streak.service';
import { StudyGoalsService } from '../study-goals/study-goals.service';
import { DailyQuestsService } from '../daily-quests/daily-quests.service';
import { CultivationService } from '../cultivation/cultivation.service';
import { ComboService } from '../combo/combo.service';
import {
  MASTERY_INCREMENT,
  MASTERY_THRESHOLDS,
  ENERGY_COSTS,
  STUDY_REWARDS,
  SPACED_REPETITION,
} from '../common/constants';
import { isVipActive, clampMasteryScore, calculateNextReviewDate } from '../common/helpers';

@Injectable()
export class StudyProgressService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private userJapamonsService: UserJapamonsService,
    @Inject(forwardRef(() => StudyStreakService))
    private studyStreakService: StudyStreakService,
    @Inject(forwardRef(() => StudyGoalsService))
    private studyGoalsService: StudyGoalsService,
    @Inject(forwardRef(() => DailyQuestsService))
    private dailyQuestsService: DailyQuestsService,
    @Inject(forwardRef(() => CultivationService))
    private cultivationService: CultivationService,
    @Inject(forwardRef(() => ComboService))
    private comboService: ComboService,
  ) {}

  async getProgress(userId: number, vocabCardId: number) {
    return this.prisma.studyProgress.findUnique({
      where: {
        userId_vocabCardId: {
          userId,
          vocabCardId,
        },
      },
      include: {
        vocabCard: true,
      },
    });
  }

  async getAllProgress(userId: number) {
    return this.prisma.studyProgress.findMany({
      where: { userId },
      include: {
        vocabCard: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async completeStudy(
    userId: number,
    vocabCardId: number,
    isCorrect: boolean,
  ) {
    // Check VIP status first
    const vipActive = await isVipActive(this.prisma, userId);
    
    // Check energy (skip if VIP)
    const user = await this.usersService.findById(userId);
    const energyCost = isCorrect ? ENERGY_COSTS.STUDY_CORRECT : ENERGY_COSTS.STUDY_INCORRECT;
    
    if (!vipActive && user.energy < energyCost) {
      throw new Error('Insufficient energy');
    }

    // Use transaction for data consistency
    const result = await this.prisma.$transaction(async (tx) => {
      // Get or create progress
      let progress = await tx.studyProgress.findUnique({
        where: {
          userId_vocabCardId: {
            userId,
            vocabCardId,
          },
        },
      });

      const now = new Date();
      let masteryScore = 0;

      if (progress) {
        masteryScore = progress.masteryScore;
        
        if (isCorrect) {
          masteryScore = clampMasteryScore(masteryScore + MASTERY_INCREMENT.VOCAB_CORRECT);
        } else {
          masteryScore = clampMasteryScore(masteryScore + MASTERY_INCREMENT.VOCAB_INCORRECT);
        }
      } else {
        masteryScore = isCorrect ? MASTERY_INCREMENT.VOCAB_CORRECT : 0;
      }

      // Calculate next review date based on mastery score (Spaced Repetition)
      const nextReviewDate = calculateNextReviewDate(masteryScore);

      // Update or create progress
      progress = await tx.studyProgress.upsert({
        where: {
          userId_vocabCardId: {
            userId,
            vocabCardId,
          },
        },
        update: {
          masteryScore,
          nextReviewDate,
          reviewCount: { increment: 1 },
          correctCount: isCorrect ? { increment: 1 } : undefined,
          incorrectCount: !isCorrect ? { increment: 1 } : undefined,
        },
        create: {
          userId,
          vocabCardId,
          masteryScore,
          nextReviewDate,
          reviewCount: 1,
          correctCount: isCorrect ? 1 : 0,
          incorrectCount: isCorrect ? 0 : 1,
        },
        include: {
          vocabCard: true,
        },
      });

      // Check combo multiplier
      let comboMultiplier = 1.0;
      if (isCorrect) {
        const comboResult = await this.comboService.recordCorrect(userId);
        comboMultiplier = comboResult.currentMultiplier || 1.0;
      } else {
        await this.comboService.recordWrong(userId);
      }

      // Calculate rewards with combo multiplier
      const baseExp = isCorrect ? STUDY_REWARDS.EXP_CORRECT : STUDY_REWARDS.EXP_INCORRECT;
      const baseGold = isCorrect ? STUDY_REWARDS.GOLD_CORRECT : STUDY_REWARDS.GOLD_INCORRECT;
      
      const rewards = {
        exp: Math.floor(baseExp * comboMultiplier),
        gold: Math.floor(baseGold * comboMultiplier),
        energy: vipActive ? 0 : -energyCost, // VIP doesn't consume energy
      };

      const updatedUser = await this.usersService.updateGameStats(userId, rewards);

      // Add cultivation EXP
      try {
        await this.cultivationService.addCultivationExp(userId, 1);
      } catch (error) {
        console.error('Failed to add cultivation EXP:', error);
        // Don't throw, just log
      }

      return {
        progress,
        rewards,
        user: updatedUser,
        comboMultiplier,
      };
    });

    // Update friendship if correct and has active japamon
    let friendshipUpdate: any = null;
    if (isCorrect) {
      try {
        friendshipUpdate = await this.userJapamonsService.updateFriendship(userId, 1);
      } catch (error) {
        console.error('Failed to update friendship:', error);
        // Don't throw, just log
      }
    }

    // Update study streak
    try {
      await this.studyStreakService.updateStreak(userId);
    } catch (error) {
      console.error('Failed to update streak:', error);
      // Don't throw, just log
    }

    // Update study goals
    try {
      await this.studyGoalsService.updateGoalProgress(userId);
    } catch (error) {
      console.error('Failed to update goals:', error);
      // Don't throw, just log
    }

    // Update daily quests
    try {
      await this.dailyQuestsService.updateQuestProgress(userId, 'study_cards', 1);
    } catch (error) {
      console.error('Failed to update daily quests:', error);
      // Don't throw, just log
    }

    return {
      progress: result.progress,
      rewards: result.rewards,
      user: result.user,
      friendshipUpdate,
      levelUp: result.user.level > user.level,
      comboMultiplier: result.comboMultiplier,
    };
  }
}

