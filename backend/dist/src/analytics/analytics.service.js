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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getLearningAnalytics(userId, days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const studyProgress = await this.prisma.studyProgress.findMany({
            where: {
                userId,
            },
            include: {
                vocabCard: true,
            },
        });
        const reviewSessions = await this.prisma.reviewSession.findMany({
            where: {
                userId,
                startedAt: {
                    gte: startDate,
                },
            },
        });
        const totalCards = studyProgress.length;
        const masteredCards = studyProgress.filter((p) => p.masteryScore >= 70).length;
        const averageMastery = totalCards > 0
            ? studyProgress.reduce((sum, p) => sum + p.masteryScore, 0) / totalCards
            : 0;
        const masteryDistribution = {
            beginner: studyProgress.filter((p) => p.masteryScore < 30).length,
            intermediate: studyProgress.filter((p) => p.masteryScore >= 30 && p.masteryScore < 60).length,
            advanced: studyProgress.filter((p) => p.masteryScore >= 60 && p.masteryScore < 80).length,
            mastered: studyProgress.filter((p) => p.masteryScore >= 80).length,
        };
        const jlptBreakdown = this.calculateJLPTBreakdown(studyProgress);
        const topicBreakdown = this.calculateTopicBreakdown(studyProgress);
        const weeklyProgress = await this.calculateWeeklyProgress(userId, 4);
        const learningVelocity = this.calculateLearningVelocity(studyProgress, days);
        const totalReviewSessions = reviewSessions.length;
        const totalCardsReviewed = reviewSessions.reduce((sum, s) => sum + s.cardsReviewed, 0);
        const averageAccuracy = totalCardsReviewed > 0
            ? reviewSessions.reduce((sum, s) => {
                const accuracy = s.cardsReviewed > 0 ? (s.correctCount / s.cardsReviewed) * 100 : 0;
                return sum + accuracy;
            }, 0) / totalReviewSessions
            : 0;
        return {
            overview: {
                totalCards,
                masteredCards,
                averageMastery: Math.round(averageMastery * 100) / 100,
                masteryPercentage: totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0,
            },
            masteryDistribution,
            jlptBreakdown,
            topicBreakdown,
            weeklyProgress,
            learningVelocity,
            reviewStats: {
                totalSessions: totalReviewSessions,
                totalCardsReviewed,
                averageAccuracy: Math.round(averageAccuracy * 100) / 100,
            },
        };
    }
    calculateJLPTBreakdown(studyProgress) {
        const breakdown = {};
        studyProgress.forEach((progress) => {
            const level = progress.vocabCard.jlptLevel || 'unknown';
            if (!breakdown[level]) {
                breakdown[level] = { total: 0, mastered: 0 };
            }
            breakdown[level].total++;
            if (progress.masteryScore >= 70) {
                breakdown[level].mastered++;
            }
        });
        return breakdown;
    }
    calculateTopicBreakdown(studyProgress) {
        const breakdown = {};
        studyProgress.forEach((progress) => {
            const topic = progress.vocabCard.topic || 'unknown';
            if (!breakdown[topic]) {
                breakdown[topic] = { total: 0, mastered: 0 };
            }
            breakdown[topic].total++;
            if (progress.masteryScore >= 70) {
                breakdown[topic].mastered++;
            }
        });
        return breakdown;
    }
    async calculateWeeklyProgress(userId, weeks) {
        const weeklyData = [];
        for (let i = weeks - 1; i >= 0; i--) {
            const weekStart = new Date();
            weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
            weekStart.setHours(0, 0, 0, 0);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 7);
            const cardsStudied = await this.prisma.studyProgress.count({
                where: {
                    userId,
                    updatedAt: {
                        gte: weekStart,
                        lt: weekEnd,
                    },
                },
            });
            const progressInWeek = await this.prisma.studyProgress.findMany({
                where: {
                    userId,
                    updatedAt: {
                        gte: weekStart,
                        lt: weekEnd,
                    },
                },
            });
            const correctCount = progressInWeek.reduce((sum, p) => sum + p.correctCount, 0);
            const totalReviews = progressInWeek.reduce((sum, p) => sum + p.reviewCount, 0);
            const accuracy = totalReviews > 0 ? (correctCount / totalReviews) * 100 : 0;
            weeklyData.push({
                week: i + 1,
                startDate: weekStart.toISOString(),
                endDate: weekEnd.toISOString(),
                cardsStudied,
                accuracy: Math.round(accuracy * 100) / 100,
            });
        }
        return weeklyData;
    }
    calculateLearningVelocity(studyProgress, days) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const recentProgress = studyProgress.filter((p) => {
            const updatedAt = new Date(p.updatedAt);
            return updatedAt >= startDate;
        });
        const cardsPerDay = days > 0 ? recentProgress.length / days : 0;
        return {
            cardsPerDay: Math.round(cardsPerDay * 100) / 100,
            totalCardsInPeriod: recentProgress.length,
            periodDays: days,
        };
    }
    async getPerformanceTrends(userId, days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const reviewSessions = await this.prisma.reviewSession.findMany({
            where: {
                userId,
                startedAt: {
                    gte: startDate,
                },
                completedAt: {
                    not: null,
                },
            },
            orderBy: {
                startedAt: 'asc',
            },
        });
        const dailyTrends = {};
        reviewSessions.forEach((session) => {
            const date = new Date(session.startedAt).toISOString().split('T')[0];
            if (!dailyTrends[date]) {
                dailyTrends[date] = { accuracy: 0, cardsReviewed: 0 };
            }
            const accuracy = session.cardsReviewed > 0
                ? (session.correctCount / session.cardsReviewed) * 100
                : 0;
            dailyTrends[date].accuracy = accuracy;
            dailyTrends[date].cardsReviewed = session.cardsReviewed;
        });
        return Object.entries(dailyTrends).map(([date, data]) => ({
            date,
            accuracy: Math.round(data.accuracy * 100) / 100,
            cardsReviewed: data.cardsReviewed,
        }));
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map