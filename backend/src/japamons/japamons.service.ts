import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JapamonsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.japamon.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const japamon = await this.prisma.japamon.findUnique({
      where: { id },
    });

    if (!japamon) {
      throw new NotFoundException(`Japamon with ID ${id} not found`);
    }

    return japamon;
  }

  async findByElement(element: string) {
    return this.prisma.japamon.findMany({
      where: { element },
    });
  }

  async findByTopic(topic: string) {
    return this.prisma.japamon.findMany({
      where: { unlockTopic: topic },
    });
  }

  async checkUnlock(userId: number, japamonId: number): Promise<{ canUnlock: boolean; learnedCount: number; requiredCount: number }> {
    const japamon = await this.findOne(japamonId);
    
    if (!japamon.unlockTopic) {
      return { canUnlock: true, learnedCount: 0, requiredCount: 0 };
    }

    // Đếm số từ vựng đã học của topic này (masteryScore >= 70)
    const learnedVocabs = await this.prisma.studyProgress.count({
      where: {
        userId,
        vocabCard: {
          topic: japamon.unlockTopic,
        },
        masteryScore: { gte: 70 },
      },
    });

    const canUnlock = learnedVocabs >= japamon.unlockVocabCount;

    return {
      canUnlock,
      learnedCount: learnedVocabs,
      requiredCount: japamon.unlockVocabCount,
    };
  }
}
