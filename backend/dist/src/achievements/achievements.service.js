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
exports.AchievementsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AchievementsService = class AchievementsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async unlockAchievement(userId, type, title, description) {
        const existing = await this.prisma.achievement.findUnique({
            where: {
                userId_type: {
                    userId,
                    type,
                },
            },
        });
        if (existing) {
            return existing;
        }
        const achievement = await this.prisma.achievement.create({
            data: {
                userId,
                type,
                title,
                description,
            },
        });
        return achievement;
    }
    async getUserAchievements(userId) {
        return this.prisma.achievement.findMany({
            where: { userId },
            orderBy: {
                unlockedAt: 'desc',
            },
        });
    }
    async checkAchievements(userId) {
        const achievements = [];
        const studyProgress = await this.prisma.studyProgress.findMany({
            where: { userId },
        });
        const streak = await this.prisma.studyStreak.findUnique({
            where: { userId },
        });
        const challenges = await this.prisma.vocabChallenge.findMany({
            where: {
                OR: [
                    { challengerId: userId, status: 'completed', winnerId: userId },
                    { opponentId: userId, status: 'completed', winnerId: userId },
                ],
            },
        });
        const masteredCards = studyProgress.filter((p) => p.masteryScore >= 70).length;
        if (masteredCards >= 100) {
            const ach = await this.unlockAchievement(userId, 'vocab_master_100', 'Vocab Master', 'Mastered 100 vocabulary cards');
            achievements.push(ach);
        }
        if (masteredCards >= 500) {
            const ach = await this.unlockAchievement(userId, 'vocab_master_500', 'Vocab Expert', 'Mastered 500 vocabulary cards');
            achievements.push(ach);
        }
        if (streak) {
            if (streak.currentStreak >= 7) {
                const ach = await this.unlockAchievement(userId, 'streak_7', 'Week Warrior', 'Maintained a 7-day study streak');
                achievements.push(ach);
            }
            if (streak.currentStreak >= 30) {
                const ach = await this.unlockAchievement(userId, 'streak_30', 'Monthly Master', 'Maintained a 30-day study streak');
                achievements.push(ach);
            }
        }
        if (challenges.length >= 10) {
            const ach = await this.unlockAchievement(userId, 'challenge_winner_10', 'Challenge Champion', 'Won 10 vocabulary challenges');
            achievements.push(ach);
        }
        return achievements;
    }
};
exports.AchievementsService = AchievementsService;
exports.AchievementsService = AchievementsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AchievementsService);
//# sourceMappingURL=achievements.service.js.map