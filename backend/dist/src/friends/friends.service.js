"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let FriendsService = class FriendsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async searchUsers(query, currentUserId) {
        const users = await this.prisma.user.findMany({
            where: {
                id: { not: currentUserId },
                email: { contains: query },
            },
            select: {
                id: true,
                email: true,
                level: true,
                createdAt: true,
            },
            take: 20,
        });
        const usersWithStatus = await Promise.all(users.map(async (user) => {
            const friendship = await this.getFriendshipStatus(currentUserId, user.id);
            return {
                ...user,
                friendshipStatus: friendship?.status || null,
            };
        }));
        return usersWithStatus;
    }
    async sendFriendRequest(senderId, receiverId) {
        if (senderId === receiverId) {
            throw new common_1.BadRequestException('Cannot send friend request to yourself');
        }
        const receiver = await this.prisma.user.findUnique({
            where: { id: receiverId },
        });
        if (!receiver) {
            throw new common_1.NotFoundException('User not found');
        }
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
                throw new common_1.ConflictException('Already friends');
            }
            if (existingFriendship.status === 'pending') {
                throw new common_1.ConflictException('Friend request already sent');
            }
            if (existingFriendship.status === 'blocked') {
                throw new common_1.BadRequestException('User is blocked');
            }
        }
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
    async acceptFriendRequest(userId, friendId) {
        const friendship = await this.prisma.friendship.findFirst({
            where: {
                OR: [
                    { senderId: friendId, receiverId: userId },
                    { senderId: userId, receiverId: friendId },
                ],
            },
        });
        if (!friendship) {
            throw new common_1.NotFoundException('Friend request not found');
        }
        if (friendship.status !== 'pending') {
            throw new common_1.BadRequestException('Friend request is not pending');
        }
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
    async rejectFriendRequest(userId, friendId) {
        const friendship = await this.prisma.friendship.findFirst({
            where: {
                OR: [
                    { senderId: friendId, receiverId: userId },
                    { senderId: userId, receiverId: friendId },
                ],
            },
        });
        if (!friendship) {
            throw new common_1.NotFoundException('Friend request not found');
        }
        await this.prisma.friendship.delete({
            where: { id: friendship.id },
        });
        return { message: 'Friend request rejected' };
    }
    async removeFriend(userId, friendId) {
        const friendship = await this.prisma.friendship.findFirst({
            where: {
                OR: [
                    { senderId: userId, receiverId: friendId, status: 'accepted' },
                    { senderId: friendId, receiverId: userId, status: 'accepted' },
                ],
            },
        });
        if (!friendship) {
            throw new common_1.NotFoundException('Friendship not found');
        }
        await this.prisma.friendship.delete({
            where: { id: friendship.id },
        });
        return { message: 'Friend removed' };
    }
    async getFriends(userId) {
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
    async getSentRequests(userId) {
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
    async getReceivedRequests(userId) {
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
    async getFriendshipStatus(userId1, userId2) {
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
    async getFriendStats(currentUserId, friendId) {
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
            throw new common_1.BadRequestException('Users must be friends to view stats');
        }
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
            throw new common_1.NotFoundException('Friend not found');
        }
        const progressList = await this.prisma.studyProgress.findMany({
            where: { userId: friendId },
            include: {
                vocabCard: true,
            },
        });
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
        const statsByLevel = {};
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
        const statsByTopic = {};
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
    async getFriendsLeaderboard(userId) {
        const friends = await this.getFriends(userId);
        const friendsWithStats = await Promise.all(friends.map(async (friend) => {
            try {
                const stats = await this.getFriendStats(userId, friend.id);
                return {
                    ...friend,
                    stats: stats.stats,
                };
            }
            catch (error) {
                return {
                    ...friend,
                    stats: null,
                };
            }
        }));
        return friendsWithStats.sort((a, b) => {
            if (!a.stats || !b.stats)
                return 0;
            return b.stats.masteredCards - a.stats.masteredCards;
        });
    }
};
exports.FriendsService = FriendsService;
exports.FriendsService = FriendsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FriendsService);
//# sourceMappingURL=friends.service.js.map