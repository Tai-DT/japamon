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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const daily_quests_service_1 = require("../daily-quests/daily-quests.service");
const constants_1 = require("../common/constants");
const helpers_1 = require("../common/helpers");
let MessagesService = class MessagesService {
    prisma;
    dailyQuestsService;
    constructor(prisma, dailyQuestsService) {
        this.prisma = prisma;
        this.dailyQuestsService = dailyQuestsService;
    }
    async getOrCreateConversation(userId1, userId2) {
        const friendship = await this.prisma.friendship.findFirst({
            where: {
                status: 'accepted',
                OR: [
                    { senderId: userId1, receiverId: userId2 },
                    { senderId: userId2, receiverId: userId1 },
                ],
            },
        });
        if (!friendship) {
            throw new common_1.ForbiddenException('Users must be friends to chat');
        }
        let conversation = await this.prisma.conversation.findFirst({
            where: {
                type: 'direct',
                participants: {
                    every: {
                        userId: {
                            in: [userId1, userId2],
                        },
                    },
                },
            },
            include: {
                participants: true,
            },
        });
        if (!conversation) {
            conversation = await this.prisma.conversation.create({
                data: {
                    type: 'direct',
                    participants: {
                        create: [
                            { userId: userId1 },
                            { userId: userId2 },
                        ],
                    },
                },
                include: {
                    participants: true,
                },
            });
        }
        return conversation;
    }
    async sendMessage(conversationId, senderId, content, messageType = 'text') {
        const participant = await this.prisma.conversationParticipant.findUnique({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId: senderId,
                },
            },
        });
        if (!participant || participant.leftAt) {
            throw new common_1.ForbiddenException('You are not a participant of this conversation');
        }
        const message = await this.prisma.message.create({
            data: {
                conversationId,
                senderId,
                content,
                messageType,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
        });
        await this.prisma.conversation.update({
            where: { id: conversationId },
            data: { lastMessageAt: new Date() },
        });
        await this.prisma.conversationParticipant.update({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId: senderId,
                },
            },
            data: { lastReadAt: new Date() },
        });
        return message;
    }
    async getConversations(userId) {
        const participants = await this.prisma.conversationParticipant.findMany({
            where: {
                userId,
                leftAt: null,
            },
            include: {
                conversation: {
                    include: {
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
                        messages: {
                            take: 1,
                            orderBy: {
                                createdAt: 'desc',
                            },
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                conversation: {
                    lastMessageAt: 'desc',
                },
            },
        });
        const conversations = participants.map((participant) => {
            const conversation = participant.conversation;
            const otherParticipants = conversation.participants
                .filter((p) => p.userId !== userId)
                .map((p) => p.user);
            return {
                id: conversation.id,
                type: conversation.type,
                name: conversation.name || (otherParticipants[0]?.email || 'Unknown'),
                participants: otherParticipants,
                lastMessage: conversation.messages[0] || null,
                lastMessageAt: conversation.lastMessageAt,
                unreadCount: 0,
                createdAt: conversation.createdAt,
            };
        });
        for (let i = 0; i < conversations.length; i++) {
            const conv = conversations[i];
            const participantData = participants[i];
            const unreadCount = await this.prisma.message.count({
                where: {
                    conversationId: conv.id,
                    senderId: { not: userId },
                    isRead: false,
                    createdAt: {
                        gt: participantData.lastReadAt || new Date(0),
                    },
                },
            });
            conv.unreadCount = unreadCount;
        }
        return conversations;
    }
    async getMessages(conversationId, userId, page = 1, limit = 50) {
        const participant = await this.prisma.conversationParticipant.findUnique({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId,
                },
            },
        });
        if (!participant || participant.leftAt) {
            throw new common_1.ForbiddenException('You are not a participant of this conversation');
        }
        const skip = (page - 1) * limit;
        const messages = await this.prisma.message.findMany({
            where: {
                conversationId,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: limit,
            skip,
        });
        await this.prisma.message.updateMany({
            where: {
                conversationId,
                senderId: { not: userId },
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
        await this.prisma.conversationParticipant.update({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId,
                },
            },
            data: { lastReadAt: new Date() },
        });
        return messages.reverse();
    }
    async markAsRead(conversationId, userId) {
        await this.prisma.message.updateMany({
            where: {
                conversationId,
                senderId: { not: userId },
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
        await this.prisma.conversationParticipant.update({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId,
                },
            },
            data: { lastReadAt: new Date() },
        });
        return { message: 'Messages marked as read' };
    }
    async deleteMessage(messageId, userId) {
        const message = await this.prisma.message.findUnique({
            where: { id: messageId },
        });
        if (!message) {
            throw new common_1.NotFoundException('Message not found');
        }
        if (message.senderId !== userId) {
            throw new common_1.ForbiddenException('You can only delete your own messages');
        }
        await this.prisma.message.delete({
            where: { id: messageId },
        });
        return { message: 'Message deleted' };
    }
    async sendQuizMessage(conversationId, senderId, vocabCardId) {
        const participant = await this.prisma.conversationParticipant.findUnique({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId: senderId,
                },
            },
        });
        if (!participant || participant.leftAt) {
            throw new common_1.ForbiddenException('You are not a participant of this conversation');
        }
        const vocabCard = await this.prisma.vocabCard.findUnique({
            where: { id: vocabCardId },
        });
        if (!vocabCard) {
            throw new common_1.NotFoundException('Vocab card not found');
        }
        const options = await this.generateQuizOptions(vocabCard);
        const correctAnswerIndex = options.findIndex((opt) => opt === vocabCard.meaning);
        const quizData = {
            type: 'quiz',
            vocabCardId: vocabCard.id,
            question: `What does "${vocabCard.kana}"${vocabCard.kanji ? ` (${vocabCard.kanji})` : ''} mean?`,
            options,
            correctAnswer: correctAnswerIndex,
            answeredBy: [],
            results: {},
        };
        const message = await this.prisma.message.create({
            data: {
                conversationId,
                senderId,
                content: JSON.stringify(quizData),
                messageType: 'quiz',
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
        });
        await this.prisma.conversation.update({
            where: { id: conversationId },
            data: { lastMessageAt: new Date() },
        });
        return message;
    }
    async generateQuizOptions(correctCard) {
        const options = [correctCard.meaning];
        const wrongCards = await this.prisma.vocabCard.findMany({
            where: {
                id: { not: correctCard.id },
                meaning: { not: correctCard.meaning },
            },
            take: 20,
            orderBy: {
                id: 'asc',
            },
        });
        const uniqueMeanings = wrongCards
            .map((card) => card.meaning)
            .filter((meaning) => meaning.toLowerCase() !== correctCard.meaning.toLowerCase())
            .filter((value, index, self) => self.indexOf(value) === index);
        const shuffled = uniqueMeanings.sort(() => Math.random() - 0.5);
        options.push(...shuffled.slice(0, 3));
        const shuffledOptions = options.sort(() => Math.random() - 0.5);
        return shuffledOptions;
    }
    async submitQuizAnswer(messageId, userId, selectedAnswer) {
        const message = await this.prisma.message.findUnique({
            where: { id: messageId },
        });
        if (!message) {
            throw new common_1.NotFoundException('Message not found');
        }
        if (message.messageType !== 'quiz') {
            throw new common_1.BadRequestException('This message is not a quiz');
        }
        const participant = await this.prisma.conversationParticipant.findUnique({
            where: {
                conversationId_userId: {
                    conversationId: message.conversationId,
                    userId,
                },
            },
        });
        if (!participant || participant.leftAt) {
            throw new common_1.ForbiddenException('You are not a participant of this conversation');
        }
        const quizData = JSON.parse(message.content);
        if (quizData.answeredBy.includes(userId)) {
            throw new common_1.BadRequestException('You have already answered this quiz');
        }
        const isCorrect = selectedAnswer === quizData.correctAnswer;
        quizData.answeredBy.push(userId);
        quizData.results[userId] = {
            answer: selectedAnswer,
            isCorrect,
            answeredAt: new Date().toISOString(),
        };
        const updatedMessage = await this.prisma.message.update({
            where: { id: messageId },
            data: {
                content: JSON.stringify(quizData),
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
        });
        if (isCorrect) {
            try {
                const vocabCard = await this.prisma.vocabCard.findUnique({
                    where: { id: quizData.vocabCardId },
                });
                if (vocabCard) {
                    const existingProgress = await this.prisma.studyProgress.findUnique({
                        where: {
                            userId_vocabCardId: {
                                userId,
                                vocabCardId: vocabCard.id,
                            },
                        },
                    });
                    if (existingProgress) {
                        const newMasteryScore = (0, helpers_1.clampMasteryScore)(existingProgress.masteryScore + constants_1.MASTERY_INCREMENT.CHAT_QUIZ_CORRECT);
                        await this.prisma.studyProgress.update({
                            where: { id: existingProgress.id },
                            data: {
                                masteryScore: newMasteryScore,
                                nextReviewDate: (0, helpers_1.calculateNextReviewDate)(newMasteryScore),
                                correctCount: existingProgress.correctCount + 1,
                                reviewCount: existingProgress.reviewCount + 1,
                            },
                        });
                    }
                    else {
                        const initialMasteryScore = constants_1.MASTERY_INCREMENT.VOCAB_CORRECT;
                        await this.prisma.studyProgress.create({
                            data: {
                                userId,
                                vocabCardId: vocabCard.id,
                                masteryScore: initialMasteryScore,
                                nextReviewDate: (0, helpers_1.calculateNextReviewDate)(initialMasteryScore),
                                correctCount: 1,
                                reviewCount: 1,
                            },
                        });
                    }
                }
            }
            catch (error) {
                console.error('Failed to update study progress:', error);
            }
        }
        if (isCorrect) {
            try {
                await this.dailyQuestsService.updateQuestProgress(userId, 'quiz', 1);
            }
            catch (error) {
                console.error('Failed to update quiz quest:', error);
            }
        }
        return {
            message: updatedMessage,
            isCorrect,
            correctAnswer: quizData.correctAnswer,
        };
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => daily_quests_service_1.DailyQuestsService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        daily_quests_service_1.DailyQuestsService])
], MessagesService);
//# sourceMappingURL=messages.service.js.map