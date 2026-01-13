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
exports.StudyRoomsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let StudyRoomsService = class StudyRoomsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createRoom(userId, data) {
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
    async joinRoom(userId, roomId) {
        const room = await this.prisma.studyRoom.findUnique({
            where: { id: roomId },
        });
        if (!room) {
            throw new common_1.NotFoundException('Study room not found');
        }
        if (room.status !== 'active') {
            throw new common_1.BadRequestException('Room is not active');
        }
        const existing = await this.prisma.studyRoomParticipant.findUnique({
            where: {
                studyRoomId_userId: {
                    studyRoomId: roomId,
                    userId,
                },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('Already a participant');
        }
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
    async getRoom(roomId, userId) {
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
            throw new common_1.NotFoundException('Study room not found');
        }
        if (userId) {
            const isParticipant = room.participants.some((p) => p.userId === userId);
            if (!isParticipant && room.creatorId !== userId) {
                throw new common_1.ForbiddenException('You are not a participant of this room');
            }
        }
        return room;
    }
    async getUserRooms(userId) {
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
    async submitStudySession(userId, roomId, data) {
        const participant = await this.prisma.studyRoomParticipant.findUnique({
            where: {
                studyRoomId_userId: {
                    studyRoomId: roomId,
                    userId,
                },
            },
        });
        if (!participant) {
            throw new common_1.ForbiddenException('You are not a participant of this room');
        }
        const room = await this.prisma.studyRoom.findUnique({
            where: { id: roomId },
        });
        if (!room || room.status !== 'active') {
            throw new common_1.BadRequestException('Room is not active');
        }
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
    async getRoomLeaderboard(roomId) {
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
    async getRoomProgress(roomId) {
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
            take: 50,
        });
        return {
            participants,
            recentSessions: sessions,
        };
    }
};
exports.StudyRoomsService = StudyRoomsService;
exports.StudyRoomsService = StudyRoomsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StudyRoomsService);
//# sourceMappingURL=study-rooms.service.js.map