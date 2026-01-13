import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccountLimitsService } from '../account-limits/account-limits.service';

// Default dungeons
const DEFAULT_DUNGEONS = [
  {
    name: 'Bamboo Forest',
    nameVi: 'Rừng Tre Xanh',
    description: 'A peaceful bamboo forest filled with low-level monsters',
    difficulty: 'normal',
    minLevel: 1,
    minCultivation: 1,
    recommendedPower: 100,
    totalFloors: 5,
    energyCost: 20,
    timeLimit: 1800,
    floorRewards: JSON.stringify([
      { floor: 1, rewards: { exp: 20, gold: 10 } },
      { floor: 2, rewards: { exp: 30, gold: 15 } },
      { floor: 3, rewards: { exp: 40, gold: 20 } },
      { floor: 4, rewards: { exp: 50, gold: 25 } },
      { floor: 5, rewards: { exp: 100, gold: 50, items: ['common_box'] } },
    ]),
    clearRewards: JSON.stringify({ exp: 200, gold: 100, items: ['rare_box'] }),
    firstClearBonus: JSON.stringify({ gold: 500, items: ['energy_potion'] }),
    bossName: 'Giant Panda Spirit',
    bossStats: JSON.stringify({ hp: 200, attack: 15, defense: 10 }),
  },
  {
    name: 'Volcanic Cave',
    nameVi: 'Hang Núi Lửa',
    description: 'A dangerous cave with fire-type enemies',
    difficulty: 'hard',
    minLevel: 10,
    minCultivation: 2,
    recommendedPower: 300,
    totalFloors: 10,
    energyCost: 40,
    timeLimit: 2700,
    floorRewards: JSON.stringify([
      { floor: 1, rewards: { exp: 50, gold: 25 } },
      { floor: 5, rewards: { exp: 150, gold: 75, items: ['common_box'] } },
      { floor: 10, rewards: { exp: 300, gold: 150, items: ['rare_box'] } },
    ]),
    clearRewards: JSON.stringify({ exp: 500, gold: 250, items: ['epic_box'] }),
    firstClearBonus: JSON.stringify({ gold: 1000, items: ['fire_essence'] }),
    bossName: 'Magma Wyrm',
    bossStats: JSON.stringify({ hp: 500, attack: 35, defense: 20 }),
  },
  {
    name: 'Abyssal Depths',
    nameVi: 'Vực Sâu Thăm Thẳm',
    description: 'The darkest depths where ancient horrors lurk',
    difficulty: 'nightmare',
    minLevel: 30,
    minCultivation: 4,
    recommendedPower: 1000,
    totalFloors: 15,
    energyCost: 60,
    timeLimit: 3600,
    floorRewards: JSON.stringify([
      { floor: 5, rewards: { exp: 200, gold: 100, items: ['rare_box'] } },
      { floor: 10, rewards: { exp: 400, gold: 200, items: ['epic_box'] } },
      { floor: 15, rewards: { exp: 800, gold: 400, items: ['legendary_box'] } },
    ]),
    clearRewards: JSON.stringify({
      exp: 2000,
      gold: 1000,
      items: ['legendary_box', 'cultivation_pill'],
    }),
    firstClearBonus: JSON.stringify({
      gold: 5000,
      items: ['abyssal_essence'],
      japamon: 'Shadow Serpent',
    }),
    bossName: 'Leviathan',
    bossStats: JSON.stringify({ hp: 2000, attack: 100, defense: 50 }),
  },
];

@Injectable()
export class DungeonsService {
  constructor(
    private prisma: PrismaService,
    private accountLimitsService: AccountLimitsService,
  ) { }

  // Initialize default dungeons
  async initializeDungeons() {
    const existingDungeons = await this.prisma.dungeon.count();
    if (existingDungeons === 0) {
      for (const dungeon of DEFAULT_DUNGEONS) {
        await this.prisma.dungeon.create({ data: dungeon });
      }
    }
    return this.prisma.dungeon.findMany({ orderBy: { minLevel: 'asc' } });
  }

  // Get all available dungeons
  async getAvailableDungeons(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { level: true },
    });

    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    let dungeons = await this.prisma.dungeon.findMany({
      where: { isActive: true },
      orderBy: { minLevel: 'asc' },
    });

    if (dungeons.length === 0) {
      dungeons = await this.initializeDungeons();
    }

    const cultivationLevel = cultivation?.realm?.level || 1;
    const userLevel = user?.level || 1;

    return dungeons.map((dungeon) => ({
      ...dungeon,
      floorRewards: JSON.parse(dungeon.floorRewards),
      clearRewards: JSON.parse(dungeon.clearRewards),
      firstClearBonus: dungeon.firstClearBonus
        ? JSON.parse(dungeon.firstClearBonus)
        : null,
      bossStats: dungeon.bossStats ? JSON.parse(dungeon.bossStats) : null,
      canEnter:
        userLevel >= dungeon.minLevel &&
        cultivationLevel >= dungeon.minCultivation,
      isLocked:
        userLevel < dungeon.minLevel ||
        cultivationLevel < dungeon.minCultivation,
    }));
  }

  // Enter dungeon
  async enterDungeon(userId: number, dungeonId: number) {
    // Check daily limit
    await this.accountLimitsService.useAction(userId, 'dungeon');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { level: true, energy: true },
    });

    const dungeon = await this.prisma.dungeon.findUnique({
      where: { id: dungeonId },
    });

    if (!dungeon || !dungeon.isActive) {
      throw new NotFoundException('Dungeon not found');
    }

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.level < dungeon.minLevel) {
      throw new BadRequestException(`Need level ${dungeon.minLevel}`);
    }

    if (user.energy < dungeon.energyCost) {
      throw new BadRequestException(`Need ${dungeon.energyCost} energy`);
    }

    // Check for existing run
    const existingRun = await this.prisma.dungeonRun.findFirst({
      where: { userId, status: 'in_progress' },
    });

    if (existingRun) {
      throw new BadRequestException('You have an ongoing dungeon run');
    }

    // Check if first clear
    const previousClear = await this.prisma.dungeonRun.findFirst({
      where: { userId, dungeonId, status: 'completed' },
    });

    // Deduct energy
    await this.prisma.user.update({
      where: { id: userId },
      data: { energy: { decrement: dungeon.energyCost } },
    });

    // Create run
    return this.prisma.dungeonRun.create({
      data: {
        dungeonId,
        userId,
        status: 'in_progress',
        currentFloor: 1,
        isFirstClear: !previousClear,
      },
      include: { dungeon: true },
    });
  }

  // Progress in dungeon (answer vocab question)
  async progressFloor(
    userId: number,
    runId: number,
    answer: string,
    vocabCardId: number,
  ) {
    const run = await this.prisma.dungeonRun.findFirst({
      where: { id: runId, userId, status: 'in_progress' },
      include: { dungeon: true },
    });

    if (!run) {
      throw new NotFoundException('Dungeon run not found');
    }

    // Verify answer
    const vocabCard = await this.prisma.vocabCard.findUnique({
      where: { id: vocabCardId },
    });

    if (!vocabCard) {
      throw new NotFoundException('Vocab card not found');
    }

    const isCorrect =
      answer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();

    // Update stats
    const updates: any = {
      questionsAnswered: { increment: 1 },
    };

    if (isCorrect) {
      updates.correctAnswers = { increment: 1 };
      updates.monstersKilled = { increment: 1 };
    }

    // Check if floor cleared (need 3 correct answers per floor)
    const currentCorrect = run.correctAnswers + (isCorrect ? 1 : 0);
    const questionsPerFloor = 3;
    const floorCleared =
      currentCorrect >= run.currentFloor * questionsPerFloor;

    if (floorCleared && run.currentFloor < run.dungeon.totalFloors) {
      updates.currentFloor = run.currentFloor + 1;
    }

    // Check if dungeon completed
    const isDungeonCleared =
      floorCleared && run.currentFloor >= run.dungeon.totalFloors;

    if (isDungeonCleared) {
      updates.status = 'completed';
      updates.completedAt = new Date();

      updates.rewardsReceived = JSON.stringify({
        clearRewards: JSON.parse(run.dungeon.clearRewards),
        firstClearBonus: run.isFirstClear
          ? JSON.parse(run.dungeon.firstClearBonus || '{}')
          : null,
      });
    }

    // Update run atomically
    const updateResult = await this.prisma.dungeonRun.updateMany({
      where: {
        id: runId,
        status: 'in_progress'
      },
      data: updates,
    });

    if (updateResult.count === 0) {
      throw new BadRequestException('Dungeon run already completed or invalid');
    }

    // Apply rewards if cleared and update succeeded
    if (isDungeonCleared) {
      const clearRewards = JSON.parse(run.dungeon.clearRewards);
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          exp: { increment: clearRewards.exp || 0 },
          gold: { increment: clearRewards.gold || 0 },
        },
      });

      if (run.isFirstClear && run.dungeon.firstClearBonus) {
        const firstBonus = JSON.parse(run.dungeon.firstClearBonus);
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            gold: { increment: firstBonus.gold || 0 },
          },
        });
      }
    }

    const updatedRun = await this.prisma.dungeonRun.findUnique({
      where: { id: runId },
      include: { dungeon: true },
    });

    if (!updatedRun) {
      throw new NotFoundException('Dungeon run not found after update');
    }

    // Get floor rewards if applicable
    const floorRewards = JSON.parse(run.dungeon.floorRewards);
    const currentFloorReward = floorRewards.find(
      (r) => r.floor === run.currentFloor && floorCleared,
    );

    return {
      ...updatedRun,
      isCorrect,
      floorCleared,
      isDungeonCleared,
      currentFloorReward,
    };
  }

  // Abandon dungeon run
  async abandonRun(userId: number, runId: number) {
    const run = await this.prisma.dungeonRun.findFirst({
      where: { id: runId, userId, status: 'in_progress' },
    });

    if (!run) {
      throw new NotFoundException('Dungeon run not found');
    }

    return this.prisma.dungeonRun.update({
      where: { id: runId },
      data: {
        status: 'abandoned',
        completedAt: new Date(),
      },
    });
  }

  // Get current run
  async getCurrentRun(userId: number) {
    return this.prisma.dungeonRun.findFirst({
      where: { userId, status: 'in_progress' },
      include: { dungeon: true },
    });
  }

  // Get dungeon history
  async getDungeonHistory(userId: number, limit = 20) {
    return this.prisma.dungeonRun.findMany({
      where: { userId },
      include: { dungeon: true },
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
  }
}
