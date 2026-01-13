import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class DailyQuestsService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
  ) {}

  /**
   * Generate daily quests for user
   */
  async generateDailyQuests(userId: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if quests already exist for today
    const existingQuests = await this.prisma.dailyQuest.findMany({
      where: {
        userId,
        questDate: today,
      },
    });

    if (existingQuests.length > 0) {
      return existingQuests; // Already generated
    }

    // Generate 3-4 random quests
    const questTemplates = [
      {
        questType: 'study_cards',
        targetValue: 10,
        rewardExp: 50,
        rewardGold: 25,
      },
      {
        questType: 'study_cards',
        targetValue: 20,
        rewardExp: 100,
        rewardGold: 50,
      },
      {
        questType: 'quiz',
        targetValue: 5,
        rewardExp: 75,
        rewardGold: 30,
      },
      {
        questType: 'streak',
        targetValue: 1,
        rewardExp: 30,
        rewardGold: 15,
      },
    ];

    // Randomly select 3 quests
    const selectedQuests = this.shuffleArray(questTemplates).slice(0, 3);

    const quests = await Promise.all(
      selectedQuests.map((template) =>
        this.prisma.dailyQuest.create({
          data: {
            userId,
            questType: template.questType,
            targetValue: template.targetValue,
            currentValue: 0,
            rewardExp: template.rewardExp,
            rewardGold: template.rewardGold,
            status: 'active',
            questDate: today,
          },
        }),
      ),
    );

    return quests;
  }

  /**
   * Get user's daily quests
   */
  async getUserDailyQuests(userId: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Generate if not exists
    let quests = await this.prisma.dailyQuest.findMany({
      where: {
        userId,
        questDate: today,
      },
      orderBy: {
        questType: 'asc',
      },
    });

    if (quests.length === 0) {
      quests = await this.generateDailyQuests(userId);
    }

    return quests;
  }

  /**
   * Update quest progress
   */
  async updateQuestProgress(
    userId: number,
    questType: string,
    increment: number = 1,
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const quest = await this.prisma.dailyQuest.findFirst({
      where: {
        userId,
        questType,
        questDate: today,
        status: 'active',
      },
    });

    if (!quest) {
      return null; // No active quest of this type
    }

    const newValue = quest.currentValue + increment;
    const isCompleted = newValue >= quest.targetValue;

    const updated = await this.prisma.dailyQuest.update({
      where: { id: quest.id },
      data: {
        currentValue: newValue,
        status: isCompleted ? 'completed' : 'active',
        completedAt: isCompleted ? new Date() : null,
      },
    });

    return updated;
  }

  /**
   * Claim quest reward
   */
  async claimQuestReward(userId: number, questId: number) {
    const quest = await this.prisma.dailyQuest.findUnique({
      where: { id: questId },
    });

    if (!quest) {
      throw new Error('Quest not found');
    }

    if (quest.userId !== userId) {
      throw new Error('Not your quest');
    }

    if (quest.status !== 'completed') {
      throw new Error('Quest not completed');
    }

    if (quest.claimedAt) {
      throw new Error('Reward already claimed');
    }

    // Claim reward
    await this.prisma.dailyQuest.update({
      where: { id: questId },
      data: {
        status: 'claimed',
        claimedAt: new Date(),
      },
    });

    // Give rewards to user
    await this.usersService.updateGameStats(userId, {
      exp: quest.rewardExp,
      gold: quest.rewardGold,
    });

    return {
      message: 'Reward claimed',
      exp: quest.rewardExp,
      gold: quest.rewardGold,
    };
  }

  /**
   * Helper: Shuffle array
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}
