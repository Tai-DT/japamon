import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserJapamonsService {
  constructor(private prisma: PrismaService) {}

  async getUserInventory(userId: number) {
    return this.prisma.userJapamon.findMany({
      where: { userId },
      include: {
        japamon: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addJapamonToUser(userId: number, japamonId: number, forceUnlock: boolean = false) {
    // Check if user already has this japamon
    const existing = await this.prisma.userJapamon.findUnique({
      where: {
        userId_japamonId: {
          userId,
          japamonId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('User already has this Japamon');
    }

    // Check if japamon exists
    const japamon = await this.prisma.japamon.findUnique({
      where: { id: japamonId },
    });

    if (!japamon) {
      throw new NotFoundException(`Japamon with ID ${japamonId} not found`);
    }

    // Check unlock condition if not forced
    if (!forceUnlock && japamon.unlockTopic) {
      const learnedVocabs = await this.prisma.studyProgress.count({
        where: {
          userId,
          vocabCard: {
            topic: japamon.unlockTopic,
          },
          masteryScore: { gte: 70 },
        },
      });

      if (learnedVocabs < japamon.unlockVocabCount) {
        throw new BadRequestException(
          `Need to learn ${japamon.unlockVocabCount} vocab cards about "${japamon.unlockTopic}" to unlock this Japamon. Currently learned: ${learnedVocabs}`,
        );
      }
    }

    return this.prisma.userJapamon.create({
      data: {
        userId,
        japamonId,
        currentLevel: 1,
        currentExp: 0,
        friendship: 0,
        isActive: false,
      },
      include: {
        japamon: true,
      },
    });
  }

  async setActiveJapamon(userId: number, userJapamonId: number) {
    // Set all user's japamons to inactive
    await this.prisma.userJapamon.updateMany({
      where: { userId },
      data: { isActive: false },
    });

    // Set the selected one to active
    const userJapamon = await this.prisma.userJapamon.findUnique({
      where: { id: userJapamonId },
    });

    if (!userJapamon || userJapamon.userId !== userId) {
      throw new NotFoundException('UserJapamon not found');
    }

    return this.prisma.userJapamon.update({
      where: { id: userJapamonId },
      data: { isActive: true },
      include: {
        japamon: true,
      },
    });
  }

  async getActiveJapamon(userId: number) {
    return this.prisma.userJapamon.findFirst({
      where: {
        userId,
        isActive: true,
      },
      include: {
        japamon: true,
      },
    });
  }

  async updateFriendship(userId: number, amount: number) {
    const activeJapamon = await this.getActiveJapamon(userId);
    
    if (!activeJapamon) {
      return null;
    }

    const newFriendship = activeJapamon.friendship + amount;
    const friendshipThreshold = activeJapamon.currentLevel * 10;
    
    let newLevel = activeJapamon.currentLevel;
    let newExp = activeJapamon.currentExp;

    // Check for level up
    if (newFriendship >= friendshipThreshold) {
      newLevel += 1;
      newExp += 10;
    }

    return this.prisma.userJapamon.update({
      where: { id: activeJapamon.id },
      data: {
        friendship: newFriendship,
        currentLevel: newLevel,
        currentExp: newExp,
      },
      include: {
        japamon: true,
      },
    });
  }

  async checkEvolution(userJapamonId: number) {
    const userJapamon = await this.prisma.userJapamon.findUnique({
      where: { id: userJapamonId },
      include: {
        japamon: true,
      },
    });

    if (!userJapamon) {
      throw new NotFoundException('UserJapamon not found');
    }

    const canEvolve = userJapamon.currentLevel >= userJapamon.japamon.evolutionLevel;
    
    return {
      canEvolve,
      currentLevel: userJapamon.currentLevel,
      evolutionLevel: userJapamon.japamon.evolutionLevel,
    };
  }
}

