import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VocabChallengesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tạo challenge
   */
  async createChallenge(userId: number, data: { opponentId: number; vocabCardId: number }) {
    // Verify friendship
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'accepted',
        OR: [
          { senderId: userId, receiverId: data.opponentId },
          { senderId: data.opponentId, receiverId: userId },
        ],
      },
    });

    if (!friendship) {
      throw new ForbiddenException('Users must be friends to challenge');
    }

    // Verify vocab card exists
    const vocabCard = await this.prisma.vocabCard.findUnique({
      where: { id: data.vocabCardId },
    });

    if (!vocabCard) {
      throw new NotFoundException('Vocab card not found');
    }

    // Create challenge
    const challenge = await this.prisma.vocabChallenge.create({
      data: {
        challengerId: userId,
        opponentId: data.opponentId,
        vocabCardId: data.vocabCardId,
        status: 'pending',
      },
      include: {
        vocabCard: true,
        challenger: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        opponent: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
      },
    });

    return challenge;
  }

  /**
   * Lấy challenges của user
   */
  async getUserChallenges(userId: number) {
    const challenges = await this.prisma.vocabChallenge.findMany({
      where: {
        OR: [
          { challengerId: userId },
          { opponentId: userId },
        ],
      },
      include: {
        vocabCard: true,
        challenger: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        opponent: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        winner: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      sent: challenges.filter((c) => c.challengerId === userId),
      received: challenges.filter((c) => c.opponentId === userId),
    };
  }

  /**
   * Accept challenge
   */
  async acceptChallenge(userId: number, challengeId: number) {
    const challenge = await this.prisma.vocabChallenge.findUnique({
      where: { id: challengeId },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    if (challenge.opponentId !== userId) {
      throw new ForbiddenException('You are not the opponent of this challenge');
    }

    if (challenge.status !== 'pending') {
      throw new BadRequestException('Challenge is not pending');
    }

    const updated = await this.prisma.vocabChallenge.update({
      where: { id: challengeId },
      data: { status: 'accepted' },
      include: {
        vocabCard: true,
        challenger: {
          select: {
            id: true,
            email: true,
          },
        },
        opponent: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Submit answer
   */
  async submitAnswer(userId: number, challengeId: number, data: { isCorrect: boolean; responseTime: number }) {
    const challenge = await this.prisma.vocabChallenge.findUnique({
      where: { id: challengeId },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    if (challenge.status === 'completed') {
      throw new BadRequestException('Challenge already completed');
    }

    const isChallenger = challenge.challengerId === userId;
    const isOpponent = challenge.opponentId === userId;

    if (!isChallenger && !isOpponent) {
      throw new ForbiddenException('You are not part of this challenge');
    }

    // Calculate score (0-100 based on correctness and speed)
    const score = data.isCorrect
      ? Math.max(0, 100 - Math.floor(data.responseTime / 100)) // Faster = higher score
      : 0;

    // Update challenge
    const updateData: any = {
      status: challenge.status === 'pending' ? 'accepted' : challenge.status,
    };

    if (isChallenger) {
      updateData.challengerScore = score;
      updateData.challengerTime = data.responseTime;
    } else {
      updateData.opponentScore = score;
      updateData.opponentTime = data.responseTime;
    }

    // Check if both have answered
    const bothAnswered =
      (isChallenger && challenge.opponentScore !== null) ||
      (isOpponent && challenge.challengerScore !== null);

    if (bothAnswered) {
      // Determine winner
      const challengerScore = isChallenger ? score : challenge.challengerScore || 0;
      const opponentScore = isOpponent ? score : challenge.opponentScore || 0;

      let winnerId: number | null = null;
      if (challengerScore > opponentScore) {
        winnerId = challenge.challengerId;
      } else if (opponentScore > challengerScore) {
        winnerId = challenge.opponentId;
      }
      // If tie, no winner

      updateData.status = 'completed';
      updateData.winnerId = winnerId;
      updateData.completedAt = new Date();
    }

    const updated = await this.prisma.vocabChallenge.update({
      where: { id: challengeId },
      data: updateData,
      include: {
        vocabCard: true,
        challenger: {
          select: {
            id: true,
            email: true,
          },
        },
        opponent: {
          select: {
            id: true,
            email: true,
          },
        },
        winner: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Get challenge result
   */
  async getChallengeResult(challengeId: number, userId: number) {
    const challenge = await this.prisma.vocabChallenge.findUnique({
      where: { id: challengeId },
      include: {
        vocabCard: true,
        challenger: {
          select: {
            id: true,
            email: true,
          },
        },
        opponent: {
          select: {
            id: true,
            email: true,
          },
        },
        winner: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    if (challenge.challengerId !== userId && challenge.opponentId !== userId) {
      throw new ForbiddenException('You are not part of this challenge');
    }

    return challenge;
  }
}
