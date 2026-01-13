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
exports.ReviewQueueService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewQueueService = class ReviewQueueService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getReviewQueue(userId, limit = 50) {
        const now = new Date();
        const progressToReview = await this.prisma.studyProgress.findMany({
            where: {
                userId,
                nextReviewDate: {
                    lte: now,
                },
            },
            include: {
                vocabCard: true,
            },
            orderBy: [
                { nextReviewDate: 'asc' },
                { masteryScore: 'asc' },
            ],
            take: limit,
        });
        const lowMasteryCards = await this.prisma.studyProgress.findMany({
            where: {
                userId,
                masteryScore: {
                    lt: 50,
                },
                nextReviewDate: {
                    gt: now,
                },
            },
            include: {
                vocabCard: true,
            },
            orderBy: {
                masteryScore: 'asc',
            },
            take: Math.floor(limit / 2),
        });
        const allCards = [...progressToReview];
        const existingIds = new Set(progressToReview.map((p) => p.vocabCardId));
        for (const card of lowMasteryCards) {
            if (!existingIds.has(card.vocabCardId)) {
                allCards.push(card);
            }
        }
        return allCards.slice(0, limit);
    }
    async startReviewSession(userId) {
        const session = await this.prisma.reviewSession.create({
            data: {
                userId,
                startedAt: new Date(),
                cardsReviewed: 0,
                correctCount: 0,
                incorrectCount: 0,
            },
        });
        return session;
    }
    async updateReviewSession(sessionId, isCorrect) {
        const session = await this.prisma.reviewSession.findUnique({
            where: { id: sessionId },
        });
        if (!session) {
            throw new Error('Review session not found');
        }
        const updated = await this.prisma.reviewSession.update({
            where: { id: sessionId },
            data: {
                cardsReviewed: { increment: 1 },
                correctCount: isCorrect ? { increment: 1 } : undefined,
                incorrectCount: !isCorrect ? { increment: 1 } : undefined,
            },
        });
        return updated;
    }
    async completeReviewSession(sessionId) {
        const session = await this.prisma.reviewSession.findUnique({
            where: { id: sessionId },
        });
        if (!session) {
            throw new Error('Review session not found');
        }
        const updated = await this.prisma.reviewSession.update({
            where: { id: sessionId },
            data: {
                completedAt: new Date(),
            },
        });
        return updated;
    }
    async getReviewSessionHistory(userId, limit = 20) {
        return this.prisma.reviewSession.findMany({
            where: { userId },
            orderBy: {
                startedAt: 'desc',
            },
            take: limit,
        });
    }
};
exports.ReviewQueueService = ReviewQueueService;
exports.ReviewQueueService = ReviewQueueService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewQueueService);
//# sourceMappingURL=review-queue.service.js.map