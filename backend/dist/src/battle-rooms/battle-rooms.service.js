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
exports.BattleRoomsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const users_service_1 = require("../users/users.service");
let BattleRoomsService = class BattleRoomsService {
    prisma;
    usersService;
    constructor(prisma, usersService) {
        this.prisma = prisma;
        this.usersService = usersService;
    }
    async createRoom(creatorId, japamonId, battleType, level) {
        const user = await this.usersService.findById(creatorId);
        if (!this.canAccessPK(user)) {
            throw new common_1.BadRequestException('PK access not unlocked. Complete level test or upgrade to VIP');
        }
        if (!user.isPremium && user.freePkAttempts <= 0) {
            throw new common_1.BadRequestException('No free PK attempts remaining. Upgrade to VIP for unlimited access');
        }
        const roomCode = this.generateRoomCode();
        const room = await this.prisma.battleRoom.create({
            data: {
                creatorId,
                japamonId,
                roomCode,
                battleType,
                maxPlayers: battleType === 'team' ? 6 : 2,
                level,
            },
            include: {
                creator: true,
                japamon: true,
                teams: {
                    include: { members: true },
                },
            },
        });
        if (!user.isPremium) {
            await this.prisma.user.update({
                where: { id: creatorId },
                data: { freePkAttempts: { decrement: 1 } },
            });
        }
        const team = await this.prisma.team.create({
            data: {
                battleRoomId: room.id,
                teamNumber: 1,
            },
        });
        const userJapamon = await this.prisma.userJapamon.findFirst({
            where: { userId: creatorId, japamonId: japamonId }
        });
        if (!userJapamon) {
        }
        if (userJapamon) {
            await this.prisma.teamMember.create({
                data: {
                    teamId: team.id,
                    userId: creatorId,
                    userJapamonId: userJapamon.id
                }
            });
        }
        return room;
    }
    async joinRoom(userId, roomCode, userJapamonId, teamNumber) {
        const room = await this.prisma.battleRoom.findUnique({
            where: { roomCode },
            include: {
                teams: {
                    include: { members: true },
                },
            },
        });
        if (!room) {
            throw new common_1.NotFoundException('Room not found');
        }
        if (room.status !== 'waiting') {
            throw new common_1.BadRequestException('Room is not accepting players');
        }
        const user = await this.usersService.findById(userId);
        if (!this.canAccessPK(user)) {
            throw new common_1.BadRequestException('PK access not unlocked');
        }
        let finalTeamNumber = teamNumber;
        if (!finalTeamNumber) {
            const team1Count = room.teams.find((t) => t.teamNumber === 1)?.members.length || 0;
            const team2Count = room.teams.find((t) => t.teamNumber === 2)?.members.length || 0;
            finalTeamNumber = team1Count <= team2Count ? 1 : 2;
        }
        const team = room.teams.find((t) => t.teamNumber === finalTeamNumber);
        if (team && team.members.length >= 3) {
            throw new common_1.BadRequestException('Team is full');
        }
        let targetTeam = team;
        if (!targetTeam) {
            targetTeam = await this.prisma.team.create({
                data: {
                    battleRoomId: room.id,
                    teamNumber: finalTeamNumber,
                },
                include: { members: true },
            });
        }
        await this.prisma.teamMember.create({
            data: {
                teamId: targetTeam.id,
                userId,
                userJapamonId,
            },
        });
        return this.getRoom(room.id);
    }
    async startBattle(roomId, userId) {
        const room = await this.prisma.battleRoom.findUnique({
            where: { id: roomId },
            include: {
                teams: {
                    include: { members: true },
                },
            },
        });
        if (!room) {
            throw new common_1.NotFoundException('Room not found');
        }
        if (room.creatorId !== userId) {
            throw new common_1.BadRequestException('Only room creator can start battle');
        }
        if (room.status !== 'waiting') {
            throw new common_1.BadRequestException('Battle already started');
        }
        const totalPlayers = room.teams.reduce((sum, team) => sum + team.members.length, 0);
        console.log(`[DEBUG] startBattle Room ${roomId}: Total Players = ${totalPlayers}`);
        room.teams.forEach(t => console.log(`[DEBUG] Team ${t.teamNumber}: ${t.members.length} members. IDs: ${t.members.map(m => m.userId).join(',')}`));
        if (totalPlayers < 2) {
            throw new common_1.BadRequestException('Need at least 2 players to start');
        }
        const allUserIds = room.teams.flatMap((team) => team.members.map((m) => m.userId));
        const allProgress = await this.prisma.studyProgress.findMany({
            where: {
                userId: { in: allUserIds },
                masteryScore: { gte: 50 },
            },
            select: {
                userId: true,
                vocabCardId: true,
            },
        });
        const vocabCounts = new Map();
        allProgress.forEach((p) => {
            vocabCounts.set(p.vocabCardId, (vocabCounts.get(p.vocabCardId) || 0) + 1);
        });
        let selectedVocabIds = Array.from(vocabCounts.entries())
            .filter(([_, count]) => count === allUserIds.length)
            .map(([id]) => id);
        if (selectedVocabIds.length < 10) {
            const needed = 10 - selectedVocabIds.length;
            const randomN5 = await this.prisma.vocabCard.findMany({
                where: {
                    jlptLevel: 'N5',
                    id: { notIn: selectedVocabIds }
                },
                take: 50,
            });
            const shuffledN5 = randomN5.sort(() => 0.5 - Math.random());
            const fallbackIds = shuffledN5.slice(0, needed).map(c => c.id);
            selectedVocabIds = [...selectedVocabIds, ...fallbackIds];
        }
        if (selectedVocabIds.length > 20) {
            selectedVocabIds = selectedVocabIds.sort(() => 0.5 - Math.random()).slice(0, 20);
        }
        const finalVocabCards = await this.prisma.vocabCard.findMany({
            where: { id: { in: selectedVocabIds } }
        });
        if (finalVocabCards.length < 10) {
            throw new common_1.BadRequestException('Not enough vocab cards in system to start battle');
        }
        const learnedVocabs = finalVocabCards.map(c => ({ vocabCard: c }));
        const updatedRoom = await this.prisma.battleRoom.update({
            where: { id: roomId },
            data: {
                status: 'active',
                startedAt: new Date(),
            },
            include: {
                teams: {
                    include: {
                        members: {
                            include: {
                                user: true,
                                team: true,
                            },
                        },
                    },
                },
            },
        });
        return {
            room: updatedRoom,
            vocabCards: learnedVocabs.map((sp) => ({
                id: sp.vocabCard.id,
                kanji: sp.vocabCard.kanji,
                kana: sp.vocabCard.kana,
                romaji: sp.vocabCard.romaji,
                meaning: sp.vocabCard.meaning,
            })),
        };
    }
    async submitVocabAnswer(roomId, userId, vocabCardId, answer, responseTime) {
        const room = await this.prisma.battleRoom.findUnique({
            where: { id: roomId },
            include: {
                teams: {
                    include: { members: true },
                },
            },
        });
        if (!room || room.status !== 'active') {
            throw new common_1.BadRequestException('Battle not active');
        }
        const vocabCard = await this.prisma.vocabCard.findUnique({
            where: { id: vocabCardId },
        });
        if (!vocabCard) {
            throw new common_1.NotFoundException('Vocab card not found');
        }
        const isCorrect = answer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();
        const teamMember = room.teams
            .flatMap((team) => team.members)
            .find((m) => m.userId === userId);
        if (!teamMember) {
            throw new common_1.BadRequestException('You are not in this battle');
        }
        await this.prisma.teamMember.update({
            where: { id: teamMember.id },
            data: {
                correctCount: isCorrect ? { increment: 1 } : undefined,
                wrongCount: !isCorrect ? { increment: 1 } : undefined,
                totalTime: { increment: responseTime },
            },
        });
        if (isCorrect) {
            await this.prisma.team.update({
                where: { id: teamMember.teamId },
                data: {
                    score: { increment: 1 },
                },
            });
        }
        return {
            isCorrect,
            teamScore: (await this.prisma.team.findUnique({ where: { id: teamMember.teamId } }))?.score || 0,
        };
    }
    async completeBattle(roomId) {
        const room = await this.prisma.battleRoom.findUnique({
            where: { id: roomId },
            include: {
                teams: {
                    include: { members: true },
                },
            },
        });
        if (!room || room.status !== 'active') {
            throw new common_1.BadRequestException('Battle not active');
        }
        const team1 = room.teams.find((t) => t.teamNumber === 1);
        const team2 = room.teams.find((t) => t.teamNumber === 2);
        if (!team1 || !team2) {
            throw new common_1.BadRequestException('Invalid teams');
        }
        const winnerTeam = team1.score > team2.score ? team1 : team2.score > team1.score ? team2 : null;
        const updatedRoom = await this.prisma.battleRoom.update({
            where: { id: roomId },
            data: {
                status: 'completed',
                completedAt: new Date(),
            },
            include: {
                teams: {
                    include: { members: { include: { user: true } } },
                },
            },
        });
        const loserTeam = winnerTeam === team1 ? team2 : team1;
        if (winnerTeam) {
            for (const member of winnerTeam.members) {
                await this.prisma.user.update({
                    where: { id: member.userId },
                    data: {
                        exp: { increment: 100 },
                        gold: { increment: 50 },
                    },
                });
            }
        }
        if (loserTeam) {
            for (const member of loserTeam.members) {
            }
        }
        return {
            room: updatedRoom,
            winnerTeam: winnerTeam?.teamNumber,
            team1Score: team1.score,
            team2Score: team2.score,
        };
    }
    async getRoom(roomId) {
        return this.prisma.battleRoom.findUnique({
            where: { id: roomId },
            include: {
                creator: true,
                japamon: true,
                teams: {
                    include: {
                        members: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async getRoomByCode(roomCode) {
        return this.prisma.battleRoom.findUnique({
            where: { roomCode },
            include: {
                creator: true,
                japamon: true,
                teams: {
                    include: {
                        members: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
            },
        });
    }
    canAccessPK(user) {
        return user.pkAccessUnlocked || user.isPremium || user.vipLevel > 0;
    }
    generateRoomCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }
};
exports.BattleRoomsService = BattleRoomsService;
exports.BattleRoomsService = BattleRoomsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        users_service_1.UsersService])
], BattleRoomsService);
//# sourceMappingURL=battle-rooms.service.js.map