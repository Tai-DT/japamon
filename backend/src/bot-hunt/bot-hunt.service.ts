import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { isVipActive } from '../common/helpers';

// Default bots for hunting
const DEFAULT_BOTS = [
  {
    name: 'Kitsune Spirit',
    nameVi: 'Hồ Ly Linh',
    description: 'A mischievous fox spirit from Japanese folklore',
    difficulty: 'easy',
    element: 'Fire',
    baseHp: 100,
    baseAttack: 10,
    baseDefense: 5,
    minLevel: 1,
    minCultivation: 1,
    rewards: JSON.stringify({ exp: 100, gold: 50, items: [] }),
  },
  {
    name: 'Kappa',
    nameVi: 'Hà Đồng',
    description: 'A water creature that loves cucumbers',
    difficulty: 'easy',
    element: 'Water',
    baseHp: 120,
    baseAttack: 8,
    baseDefense: 8,
    minLevel: 5,
    minCultivation: 1,
    rewards: JSON.stringify({ exp: 150, gold: 75, items: [] }),
  },
  {
    name: 'Tengu',
    nameVi: 'Thiên Cẩu',
    description: 'A powerful mountain demon with a long nose',
    difficulty: 'medium',
    element: 'Electric',
    baseHp: 200,
    baseAttack: 20,
    baseDefense: 10,
    minLevel: 10,
    minCultivation: 2,
    rewards: JSON.stringify({ exp: 300, gold: 150, items: ['energy_potion'] }),
  },
  {
    name: 'Oni',
    nameVi: 'Quỷ Oni',
    description: 'A fearsome ogre demon',
    difficulty: 'hard',
    element: 'Fire',
    baseHp: 500,
    baseAttack: 40,
    baseDefense: 20,
    minLevel: 20,
    minCultivation: 3,
    rewards: JSON.stringify({ exp: 800, gold: 400, items: ['rare_box'] }),
  },
  {
    name: 'Dragon King',
    nameVi: 'Long Vương',
    description: 'The legendary king of all dragons',
    difficulty: 'nightmare',
    element: 'Water',
    baseHp: 1000,
    baseAttack: 80,
    baseDefense: 40,
    minLevel: 30,
    minCultivation: 4,
    rewards: JSON.stringify({
      exp: 2000,
      gold: 1000,
      items: ['epic_box'],
      japamon: 'Dragon Pup',
    }),
  },
  {
    name: 'Yamata no Orochi',
    nameVi: 'Bát Kỳ Đại Xà',
    description: 'The eight-headed serpent of legend',
    difficulty: 'hell',
    element: 'Grass',
    baseHp: 2000,
    baseAttack: 150,
    baseDefense: 80,
    minLevel: 50,
    minCultivation: 6,
    rewards: JSON.stringify({
      exp: 10000,
      gold: 5000,
      items: ['legendary_box'],
      japamon: 'Orochi Spawn',
      special: 'cultivation_pill',
    }),
  },
];

@Injectable()
export class BotHuntService {
  constructor(private prisma: PrismaService) { }

  // Initialize default bots
  async initializeBots() {
    const existingBots = await this.prisma.botHunt.count();
    if (existingBots === 0) {
      for (const bot of DEFAULT_BOTS) {
        await this.prisma.botHunt.create({ data: bot });
      }
    }
    return this.prisma.botHunt.findMany({ orderBy: { minLevel: 'asc' } });
  }

  // Get all available bots
  async getAvailableBots(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { level: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    const vipActive = await isVipActive(this.prisma, userId);

    if (!vipActive) {
      throw new ForbiddenException('Bot hunting is VIP-only feature');
    }

    let bots = await this.prisma.botHunt.findMany({
      where: { isActive: true },
      orderBy: { minLevel: 'asc' },
    });

    if (bots.length === 0) {
      bots = await this.initializeBots();
    }

    // Filter bots based on user level and cultivation
    const cultivationLevel = cultivation?.realm?.level || 1;

    return bots
      .filter(
        (bot) =>
          user.level >= bot.minLevel && cultivationLevel >= bot.minCultivation,
      )
      .map((bot) => ({
        ...bot,
        rewards: JSON.parse(bot.rewards),
        canHunt: true,
      }));
  }

  // Start a bot hunt
  async startHunt(userId: number, botId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { level: true, energy: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const vipActive = await isVipActive(this.prisma, userId);

    if (!vipActive) {
      throw new ForbiddenException('Bot hunting is VIP-only feature');
    }

    const bot = await this.prisma.botHunt.findUnique({
      where: { id: botId },
    });

    if (!bot || !bot.isActive) {
      throw new NotFoundException('Bot not found or inactive');
    }

    if (user.level < bot.minLevel) {
      throw new BadRequestException(`Need level ${bot.minLevel} to hunt this bot`);
    }

    // Check energy
    if (user.energy < 20) {
      throw new BadRequestException('Not enough energy (need 20)');
    }

    // Deduct energy
    await this.prisma.user.update({
      where: { id: userId },
      data: { energy: { decrement: 20 } },
    });

    // Calculate player HP based on cultivation
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    const playerHp = 100 + (cultivation?.realm?.level || 1) * 50;

    // Create hunt session
    return this.prisma.botHuntSession.create({
      data: {
        botHuntId: botId,
        userId,
        status: 'in_progress',
        playerHp,
        botHp: bot.baseHp,
      },
      include: { botHunt: true },
    });
  }

  // Perform attack in hunt
  async attack(userId: number, sessionId: number, answer: string, vocabCardId: number) {
    const session = await this.prisma.botHuntSession.findFirst({
      where: { id: sessionId, userId, status: 'in_progress' },
      include: { botHunt: true },
    });

    if (!session) {
      throw new NotFoundException('Hunt session not found or already completed');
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

    // Calculate damage
    let playerDamage = 0;
    let botDamage = session.botHunt.baseAttack;

    if (isCorrect) {
      // Player deals damage
      const cultivation = await this.prisma.userCultivation.findUnique({
        where: { userId },
        include: { realm: true },
      });

      const attackBonus = cultivation?.realm?.attackBonus || 0;
      playerDamage = Math.floor(20 * (1 + attackBonus / 100));
    } else {
      // Bot deals extra damage on wrong answer
      botDamage = Math.floor(botDamage * 1.5);
    }

    // Update HP
    const newBotHp = Math.max(0, session.botHp - playerDamage);
    const newPlayerHp = Math.max(0, session.playerHp - botDamage);

    // Check win/lose conditions
    let status = 'in_progress';
    let rewardsReceived: string | null = null;

    if (newBotHp <= 0) {
      status = 'won';
      rewardsReceived = session.botHunt.rewards;
    } else if (newPlayerHp <= 0) {
      status = 'lost';
    }

    // Update session atomically to prevent race conditions
    const updateResult = await this.prisma.botHuntSession.updateMany({
      where: {
        id: sessionId,
        status: 'in_progress' // Critical check
      },
      data: {
        botHp: newBotHp,
        playerHp: newPlayerHp,
        turnsUsed: { increment: 1 },
        damageDealt: { increment: playerDamage },
        damageTaken: { increment: botDamage },
        status,
        completedAt: status !== 'in_progress' ? new Date() : null,
        rewardsReceived,
      },
    });

    if (updateResult.count === 0) {
      // If update failed, it means session is no longer in_progress (already finished by race condition)
      throw new BadRequestException('Session already completed or invalid');
    }

    // Apply rewards if won and update succeeded
    if (status === 'won') {
      const rewards = JSON.parse(session.botHunt.rewards);
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          exp: { increment: rewards.exp || 0 },
          gold: { increment: rewards.gold || 0 },
        },
      });
    }

    // Fetch updated record to return
    const updatedSession = await this.prisma.botHuntSession.findUnique({
      where: { id: sessionId },
      include: { botHunt: true },
    });

    return updatedSession;
  }

  // Flee from hunt
  async flee(userId: number, sessionId: number) {
    const session = await this.prisma.botHuntSession.findFirst({
      where: { id: sessionId, userId, status: 'in_progress' },
    });

    if (!session) {
      throw new NotFoundException('Hunt session not found');
    }

    return this.prisma.botHuntSession.update({
      where: { id: sessionId },
      data: {
        status: 'fled',
        completedAt: new Date(),
      },
    });
  }

  // Get hunt history
  async getHuntHistory(userId: number, limit = 20) {
    return this.prisma.botHuntSession.findMany({
      where: { userId },
      include: { botHunt: true },
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
  }

  // Admin: Create/Update bot
  async createBot(data: {
    name: string;
    nameVi?: string;
    description?: string;
    difficulty: string;
    element: string;
    baseHp: number;
    baseAttack: number;
    baseDefense?: number;
    minLevel?: number;
    minCultivation?: number;
    rewards: object;
  }) {
    return this.prisma.botHunt.create({
      data: {
        ...data,
        rewards: JSON.stringify(data.rewards),
      },
    });
  }

  // Admin: Update bot rewards
  async updateBotRewards(botId: number, rewards: object) {
    return this.prisma.botHunt.update({
      where: { id: botId },
      data: { rewards: JSON.stringify(rewards) },
    });
  }
}
