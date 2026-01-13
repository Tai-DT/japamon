import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FriendsService {
  constructor(private prisma: PrismaService) { }

  /**
   * Tìm kiếm user theo email
   * Note: SQLite doesn't support case-insensitive search natively
   */
  async searchUsers(query: string, currentUserId: number) {
    // Use database-level filtering for performance
    const users = await this.prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        email: { contains: query }, // SQLite default behavior is case-insensitive for LIKE (usually)
      },
      select: {
        id: true,
        email: true,
        level: true,
        createdAt: true,
      },
      take: 20,
    });

    // Get friendship status for each user
    const usersWithStatus = await Promise.all(
      users.map(async (user) => {
        const friendship = await this.getFriendshipStatus(currentUserId, user.id);
        return {
          ...user,
          friendshipStatus: friendship?.status || null,
        };
      }),
    );

    return usersWithStatus;
  }

  /**
   * Gửi lời mời kết bạn
   */
  async sendFriendRequest(senderId: number, receiverId: number) {
    if (senderId === receiverId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    // Check if receiver exists
    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new NotFoundException('User not found');
    }

    // Check if friendship already exists
    const existingFriendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      },
    });

    if (existingFriendship) {
      if (existingFriendship.status === 'accepted') {
        throw new ConflictException('Already friends');
      }
      if (existingFriendship.status === 'pending') {
        throw new ConflictException('Friend request already sent');
      }
      if (existingFriendship.status === 'blocked') {
        throw new BadRequestException('User is blocked');
      }
    }

    // Create or update friendship
    const friendship = await this.prisma.friendship.upsert({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
      create: {
        senderId,
        receiverId,
        status: 'pending',
      },
      update: {
        status: 'pending',
      },
    });

    return friendship;
  }

  /**
   * Chấp nhận lời mời kết bạn
   */
  async acceptFriendRequest(userId: number, friendId: number) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: friendId, receiverId: userId },
          { senderId: userId, receiverId: friendId },
        ],
      },
    });

    if (!friendship) {
      throw new NotFoundException('Friend request not found');
    }

    if (friendship.status !== 'pending') {
      throw new BadRequestException('Friend request is not pending');
    }

    // Update to accepted
    const updated = await this.prisma.friendship.update({
      where: { id: friendship.id },
      data: { status: 'accepted' },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
        receiver: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Từ chối hoặc hủy lời mời kết bạn
   */
  async rejectFriendRequest(userId: number, friendId: number) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: friendId, receiverId: userId },
          { senderId: userId, receiverId: friendId },
        ],
      },
    });

    if (!friendship) {
      throw new NotFoundException('Friend request not found');
    }

    await this.prisma.friendship.delete({
      where: { id: friendship.id },
    });

    return { message: 'Friend request rejected' };
  }

  /**
   * Hủy kết bạn
   */
  async removeFriend(userId: number, friendId: number) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId, status: 'accepted' },
          { senderId: friendId, receiverId: userId, status: 'accepted' },
        ],
      },
    });

    if (!friendship) {
      throw new NotFoundException('Friendship not found');
    }

    await this.prisma.friendship.delete({
      where: { id: friendship.id },
    });

    return { message: 'Friend removed' };
  }

  /**
   * Lấy danh sách bạn bè
   */
  async getFriends(userId: number) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        status: 'accepted',
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            level: true,
            createdAt: true,
          },
        },
        receiver: {
          select: {
            id: true,
            email: true,
            level: true,
            createdAt: true,
          },
        },
      },
    });

    // Map to friend objects
    const friends = friendships.map((friendship) => {
      const friend = friendship.senderId === userId ? friendship.receiver : friendship.sender;
      return {
        ...friend,
        friendshipId: friendship.id,
        createdAt: friendship.createdAt,
      };
    });

    return friends;
  }

  /**
   * Lấy danh sách lời mời kết bạn đã gửi
   */
  async getSentRequests(userId: number) {
    const requests = await this.prisma.friendship.findMany({
      where: {
        senderId: userId,
        status: 'pending',
      },
      include: {
        receiver: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
      },
    });

    return requests;
  }

  /**
   * Lấy danh sách lời mời kết bạn đã nhận
   */
  async getReceivedRequests(userId: number) {
    const requests = await this.prisma.friendship.findMany({
      where: {
        receiverId: userId,
        status: 'pending',
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            level: true,
          },
        },
      },
    });

    return requests;
  }

  /**
   * Lấy trạng thái friendship giữa hai user
   */
  async getFriendshipStatus(userId1: number, userId2: number) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
    });

    return friendship;
  }

  /**
   * Lấy study stats của bạn bè
   */
  async getFriendStats(currentUserId: number, friendId: number) {
    // Verify friendship
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'accepted',
        OR: [
          { senderId: currentUserId, receiverId: friendId },
          { senderId: friendId, receiverId: currentUserId },
        ],
      },
    });

    if (!friendship) {
      throw new BadRequestException('Users must be friends to view stats');
    }

    // Get friend user info
    const friend = await this.prisma.user.findUnique({
      where: { id: friendId },
      select: {
        id: true,
        email: true,
        level: true,
        exp: true,
        gold: true,
        createdAt: true,
      },
    });

    if (!friend) {
      throw new NotFoundException('Friend not found');
    }

    // Get study progress stats
    const progressList = await this.prisma.studyProgress.findMany({
      where: { userId: friendId },
      include: {
        vocabCard: true,
      },
    });

    // Calculate stats
    const totalCards = progressList.length;
    const masteredCards = progressList.filter((p) => p.masteryScore >= 70).length;
    const totalReviews = progressList.reduce((sum, p) => sum + p.reviewCount, 0);
    const totalCorrect = progressList.reduce((sum, p) => sum + p.correctCount, 0);
    const totalIncorrect = progressList.reduce((sum, p) => sum + p.incorrectCount, 0);
    const averageMastery = totalCards > 0
      ? Math.round(progressList.reduce((sum, p) => sum + p.masteryScore, 0) / totalCards)
      : 0;
    const accuracy = totalReviews > 0
      ? Math.round((totalCorrect / (totalCorrect + totalIncorrect)) * 100)
      : 0;

    // Get stats by JLPT level
    const statsByLevel: Record<string, { total: number; mastered: number }> = {};
    progressList.forEach((p) => {
      const level = p.vocabCard.jlptLevel;
      if (!statsByLevel[level]) {
        statsByLevel[level] = { total: 0, mastered: 0 };
      }
      statsByLevel[level].total++;
      if (p.masteryScore >= 70) {
        statsByLevel[level].mastered++;
      }
    });

    // Get stats by topic
    const statsByTopic: Record<string, { total: number; mastered: number }> = {};
    progressList.forEach((p) => {
      const topic = p.vocabCard.topic;
      if (!statsByTopic[topic]) {
        statsByTopic[topic] = { total: 0, mastered: 0 };
      }
      statsByTopic[topic].total++;
      if (p.masteryScore >= 70) {
        statsByTopic[topic].mastered++;
      }
    });

    return {
      friend,
      stats: {
        totalCards,
        masteredCards,
        totalReviews,
        totalCorrect,
        totalIncorrect,
        averageMastery,
        accuracy,
        statsByLevel,
        statsByTopic,
      },
    };
  }

  /**
   * Lấy leaderboard bạn bè
   */
  async getFriendsLeaderboard(userId: number) {
    const friends = await this.getFriends(userId);

    // Get stats for each friend
    const friendsWithStats = await Promise.all(
      friends.map(async (friend) => {
        try {
          const stats = await this.getFriendStats(userId, friend.id);
          return {
            ...friend,
            stats: stats.stats,
          };
        } catch (error) {
          return {
            ...friend,
            stats: null,
          };
        }
      }),
    );

    // Sort by mastered cards (descending)
    return friendsWithStats.sort((a, b) => {
      if (!a.stats || !b.stats) return 0;
      return b.stats.masteredCards - a.stats.masteredCards;
    });
  }
}
