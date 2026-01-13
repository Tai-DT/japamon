import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StudyRoomsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tạo study room
   */
  async createRoom(userId: number, data: { name: string; topic?: string; jlptLevel?: string }) {
    const room = await this.prisma.studyRoom.create({
      data: {
        creatorId: userId,
        name: data.name,
        topic: data.topic || null,
        jlptLevel: data.jlptLevel || null,
        status: 'active',
        participants: {
          create: {
            userId,
            cardsStudied: 0,
            correctCount: 0,
          },
        },
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                level: true,
              },
            },
          },
        },
      },
    });

    return room;
  }

  /**
   * Join study room
   */
  async joinRoom(userId: number, roomId: number) {
    // Check if room exists
    const room = await this.prisma.studyRoom.findUnique({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Study room not found');
    }

    if (room.status !== 'active') {
      throw new BadRequestException('Room is not active');
    }

    // Check if already participant
    const existing = await this.prisma.studyRoomParticipant.findUnique({
      where: {
        studyRoomId_userId: {
          studyRoomId: roomId,
          userId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Already a participant');
    }

    // Add participant
    await this.prisma.studyRoomParticipant.create({
      data: {
        studyRoomId: roomId,
        userId,
        cardsStudied: 0,
        correctCount: 0,
      },
    });

    return this.getRoom(roomId, userId);
  }

  /**
   * Lấy thông tin room
   */
  async getRoom(roomId: number, userId?: number) {
    const room = await this.prisma.studyRoom.findUnique({
      where: { id: roomId },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                level: true,
              },
            },
          },
          orderBy: {
            correctCount: 'desc',
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Study room not found');
    }

    // Check if user is participant (if userId provided)
    if (userId) {
      const isParticipant = room.participants.some((p) => p.userId === userId);
      if (!isParticipant && room.creatorId !== userId) {
        throw new ForbiddenException('You are not a participant of this room');
      }
    }

    return room;
  }

  /**
   * Lấy danh sách rooms của user
   */
  async getUserRooms(userId: number) {
    const rooms = await this.prisma.studyRoom.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                level: true,
              },
            },
          },
        },
        _count: {
          select: {
            studySessions: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return rooms;
  }

  /**
   * Submit study session
   */
  async submitStudySession(
    userId: number,
    roomId: number,
    data: { vocabCardId: number; isCorrect: boolean; responseTime: number },
  ) {
    // Verify user is participant
    const participant = await this.prisma.studyRoomParticipant.findUnique({
      where: {
        studyRoomId_userId: {
          studyRoomId: roomId,
          userId,
        },
      },
    });

    if (!participant) {
      throw new ForbiddenException('You are not a participant of this room');
    }

    // Verify room is active
    const room = await this.prisma.studyRoom.findUnique({
      where: { id: roomId },
    });

    if (!room || room.status !== 'active') {
      throw new BadRequestException('Room is not active');
    }

    // Create study session
    const session = await this.prisma.studySession.create({
      data: {
        studyRoomId: roomId,
        userId,
        vocabCardId: data.vocabCardId,
        isCorrect: data.isCorrect,
        responseTime: data.responseTime,
      },
      include: {
        vocabCard: true,
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    // Update participant stats
    await this.prisma.studyRoomParticipant.update({
      where: {
        studyRoomId_userId: {
          studyRoomId: roomId,
          userId,
        },
      },
      data: {
        cardsStudied: { increment: 1 },
        correctCount: data.isCorrect ? { increment: 1 } : undefined,
      },
    });

    return session;
  }

  /**
   * Lấy leaderboard của room
   */
  async getRoomLeaderboard(roomId: number) {
    const participants = await this.prisma.studyRoomParticipant.findMany({
      where: { studyRoomId: roomId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
      },
      orderBy: [
        { correctCount: 'desc' },
        { cardsStudied: 'desc' },
      ],
    });

    return participants;
  }

  /**
   * Lấy progress của room
   */
  async getRoomProgress(roomId: number) {
    const participants = await this.prisma.studyRoomParticipant.findMany({
      where: { studyRoomId: roomId },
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

    const sessions = await this.prisma.studySession.findMany({
      where: { studyRoomId: roomId },
      include: {
        vocabCard: true,
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50, // Latest 50 sessions
    });

    return {
      participants,
      recentSessions: sessions,
    };
  }
}
