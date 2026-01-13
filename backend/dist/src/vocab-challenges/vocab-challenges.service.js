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
exports.VocabChallengesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let VocabChallengesService = class VocabChallengesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createChallenge(userId, data) {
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
            throw new common_1.ForbiddenException('Users must be friends to challenge');
        }
        const vocabCard = await this.prisma.vocabCard.findUnique({
            where: { id: data.vocabCardId },
        });
        if (!vocabCard) {
            throw new common_1.NotFoundException('Vocab card not found');
        }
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
    async getUserChallenges(userId) {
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
    async acceptChallenge(userId, challengeId) {
        const challenge = await this.prisma.vocabChallenge.findUnique({
            where: { id: challengeId },
        });
        if (!challenge) {
            throw new common_1.NotFoundException('Challenge not found');
        }
        if (challenge.opponentId !== userId) {
            throw new common_1.ForbiddenException('You are not the opponent of this challenge');
        }
        if (challenge.status !== 'pending') {
            throw new common_1.BadRequestException('Challenge is not pending');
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
    async submitAnswer(userId, challengeId, data) {
        const challenge = await this.prisma.vocabChallenge.findUnique({
            where: { id: challengeId },
        });
        if (!challenge) {
            throw new common_1.NotFoundException('Challenge not found');
        }
        if (challenge.status === 'completed') {
            throw new common_1.BadRequestException('Challenge already completed');
        }
        const isChallenger = challenge.challengerId === userId;
        const isOpponent = challenge.opponentId === userId;
        if (!isChallenger && !isOpponent) {
            throw new common_1.ForbiddenException('You are not part of this challenge');
        }
        const score = data.isCorrect
            ? Math.max(0, 100 - Math.floor(data.responseTime / 100))
            : 0;
        const updateData = {
            status: challenge.status === 'pending' ? 'accepted' : challenge.status,
        };
        if (isChallenger) {
            updateData.challengerScore = score;
            updateData.challengerTime = data.responseTime;
        }
        else {
            updateData.opponentScore = score;
            updateData.opponentTime = data.responseTime;
        }
        const bothAnswered = (isChallenger && challenge.opponentScore !== null) ||
            (isOpponent && challenge.challengerScore !== null);
        if (bothAnswered) {
            const challengerScore = isChallenger ? score : challenge.challengerScore || 0;
            const opponentScore = isOpponent ? score : challenge.opponentScore || 0;
            let winnerId = null;
            if (challengerScore > opponentScore) {
                winnerId = challenge.challengerId;
            }
            else if (opponentScore > challengerScore) {
                winnerId = challenge.opponentId;
            }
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
    async getChallengeResult(challengeId, userId) {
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
            throw new common_1.NotFoundException('Challenge not found');
        }
        if (challenge.challengerId !== userId && challenge.opponentId !== userId) {
            throw new common_1.ForbiddenException('You are not part of this challenge');
        }
        return challenge;
    }
};
exports.VocabChallengesService = VocabChallengesService;
exports.VocabChallengesService = VocabChallengesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VocabChallengesService);
//# sourceMappingURL=vocab-challenges.service.js.map