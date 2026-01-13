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
exports.StudyStreakService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const account_limits_service_1 = require("../account-limits/account-limits.service");
let StudyStreakService = class StudyStreakService {
    prisma;
    accountLimitsService;
    constructor(prisma, accountLimitsService) {
        this.prisma = prisma;
        this.accountLimitsService = accountLimitsService;
    }
    async updateStreak(userId) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let streak = await this.prisma.studyStreak.findUnique({
            where: { userId },
        });
        if (!streak) {
            streak = await this.prisma.studyStreak.create({
                data: {
                    userId,
                    currentStreak: 1,
                    longestStreak: 1,
                    lastStudyDate: today,
                },
            });
            return streak;
        }
        const lastStudyDate = streak.lastStudyDate
            ? new Date(streak.lastStudyDate.getFullYear(), streak.lastStudyDate.getMonth(), streak.lastStudyDate.getDate())
            : null;
        const isToday = lastStudyDate && lastStudyDate.getTime() === today.getTime();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const isYesterday = lastStudyDate && lastStudyDate.getTime() === yesterday.getTime();
        let newCurrentStreak = streak.currentStreak;
        let newLongestStreak = streak.longestStreak;
        if (isToday) {
            return streak;
        }
        else if (isYesterday) {
            newCurrentStreak = streak.currentStreak + 1;
        }
        else {
            newCurrentStreak = 1;
        }
        if (newCurrentStreak > streak.longestStreak) {
            newLongestStreak = newCurrentStreak;
        }
        streak = await this.prisma.studyStreak.update({
            where: { userId },
            data: {
                currentStreak: newCurrentStreak,
                longestStreak: newLongestStreak,
                lastStudyDate: today,
            },
        });
        if (newCurrentStreak >= 30) {
            try {
                await this.accountLimitsService.checkStreakUnlock(userId);
            }
            catch (error) {
                console.error('Failed to check streak unlock:', error);
            }
        }
        return streak;
    }
    async getStreak(userId) {
        let streak = await this.prisma.studyStreak.findUnique({
            where: { userId },
        });
        if (!streak) {
            streak = await this.prisma.studyStreak.create({
                data: {
                    userId,
                    currentStreak: 0,
                    longestStreak: 0,
                },
            });
        }
        return streak;
    }
    async getStreakLeaderboard(limit = 10) {
        return this.prisma.studyStreak.findMany({
            orderBy: {
                currentStreak: 'desc',
            },
            take: limit,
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
    }
};
exports.StudyStreakService = StudyStreakService;
exports.StudyStreakService = StudyStreakService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => account_limits_service_1.AccountLimitsService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        account_limits_service_1.AccountLimitsService])
], StudyStreakService);
//# sourceMappingURL=study-streak.service.js.map