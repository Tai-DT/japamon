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
exports.DailyLoginService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const account_limits_service_1 = require("../account-limits/account-limits.service");
const DAILY_REWARDS = [
    { day: 1, rewards: { gold: 50, exp: 20 } },
    { day: 2, rewards: { gold: 75, exp: 30 } },
    { day: 3, rewards: { gold: 100, exp: 40, items: ['common_box'] }, isMilestone: false },
    { day: 4, rewards: { gold: 125, exp: 50 } },
    { day: 5, rewards: { gold: 150, exp: 60 } },
    { day: 6, rewards: { gold: 175, exp: 70 } },
    { day: 7, rewards: { gold: 500, exp: 200, items: ['rare_box'], gacha_tickets: 1 }, isMilestone: true },
    { day: 8, rewards: { gold: 200, exp: 80 } },
    { day: 9, rewards: { gold: 225, exp: 90 } },
    { day: 10, rewards: { gold: 250, exp: 100, items: ['energy_potion'] } },
    { day: 11, rewards: { gold: 275, exp: 110 } },
    { day: 12, rewards: { gold: 300, exp: 120 } },
    { day: 13, rewards: { gold: 325, exp: 130 } },
    { day: 14, rewards: { gold: 1000, exp: 400, items: ['epic_box'], gacha_tickets: 2 }, isMilestone: true },
    { day: 15, rewards: { gold: 350, exp: 140 } },
    { day: 16, rewards: { gold: 375, exp: 150 } },
    { day: 17, rewards: { gold: 400, exp: 160, items: ['cultivation_pill_small'] } },
    { day: 18, rewards: { gold: 425, exp: 170 } },
    { day: 19, rewards: { gold: 450, exp: 180 } },
    { day: 20, rewards: { gold: 475, exp: 190 } },
    { day: 21, rewards: { gold: 1500, exp: 600, items: ['epic_box', 'cultivation_pill_medium'], gacha_tickets: 3 }, isMilestone: true },
    { day: 22, rewards: { gold: 500, exp: 200 } },
    { day: 23, rewards: { gold: 550, exp: 220 } },
    { day: 24, rewards: { gold: 600, exp: 240, items: ['energy_potion'] } },
    { day: 25, rewards: { gold: 650, exp: 260 } },
    { day: 26, rewards: { gold: 700, exp: 280 } },
    { day: 27, rewards: { gold: 750, exp: 300 } },
    { day: 28, rewards: { gold: 800, exp: 320, items: ['rare_box'] } },
    { day: 29, rewards: { gold: 900, exp: 360 } },
    { day: 30, rewards: { gold: 3000, exp: 1000, items: ['legendary_box', 'cultivation_pill_large'], gacha_tickets: 5, special: 'monthly_completion_bonus' }, isMilestone: true },
];
let DailyLoginService = class DailyLoginService {
    prisma;
    accountLimitsService;
    constructor(prisma, accountLimitsService) {
        this.prisma = prisma;
        this.accountLimitsService = accountLimitsService;
    }
    async initializeRewards() {
        const existingRewards = await this.prisma.dailyLoginReward.count();
        if (existingRewards === 0) {
            for (const reward of DAILY_REWARDS) {
                await this.prisma.dailyLoginReward.create({
                    data: {
                        day: reward.day,
                        rewards: JSON.stringify(reward.rewards),
                        isMilestone: reward.isMilestone || false,
                    },
                });
            }
        }
        return this.prisma.dailyLoginReward.findMany({ orderBy: { day: 'asc' } });
    }
    async getAllRewards() {
        let rewards = await this.prisma.dailyLoginReward.findMany({
            orderBy: { day: 'asc' },
        });
        if (rewards.length === 0) {
            rewards = await this.initializeRewards();
        }
        return rewards.map((r) => ({
            ...r,
            rewards: JSON.parse(r.rewards),
        }));
    }
    async getOrCreateUserLogin(userId) {
        let userLogin = await this.prisma.userDailyLogin.findUnique({
            where: { userId },
        });
        if (!userLogin) {
            userLogin = await this.prisma.userDailyLogin.create({
                data: {
                    userId,
                    currentDay: 1,
                    monthStartDate: new Date(),
                    lastLoginDate: new Date(),
                    totalLogins: 1,
                    consecutiveDays: 1,
                    claimedDays: '[]',
                },
            });
        }
        return {
            ...userLogin,
            claimedDays: JSON.parse(userLogin.claimedDays),
        };
    }
    async checkLogin(userId) {
        const userLogin = await this.getOrCreateUserLogin(userId);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastLogin = new Date(userLogin.lastLoginDate);
        const lastLoginDay = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());
        if (today.getTime() === lastLoginDay.getTime()) {
            return {
                ...userLogin,
                alreadyLoggedInToday: true,
                canClaim: false,
            };
        }
        const daysDiff = Math.floor((today.getTime() - lastLoginDay.getTime()) / (1000 * 60 * 60 * 24));
        let newConsecutiveDays = userLogin.consecutiveDays;
        let newCurrentDay = userLogin.currentDay;
        if (daysDiff === 1) {
            newConsecutiveDays++;
            newCurrentDay = Math.min(30, userLogin.currentDay + 1);
            if (newConsecutiveDays >= 30) {
                await this.accountLimitsService.checkStreakUnlock(userId);
            }
        }
        else if (daysDiff > 1) {
            newConsecutiveDays = 1;
        }
        const monthStart = new Date(userLogin.monthStartDate);
        const monthsDiff = (now.getFullYear() - monthStart.getFullYear()) * 12 +
            (now.getMonth() - monthStart.getMonth());
        if (monthsDiff >= 1) {
            newCurrentDay = 1;
            await this.prisma.userDailyLogin.update({
                where: { userId },
                data: {
                    currentDay: 1,
                    monthStartDate: now,
                    lastLoginDate: now,
                    totalLogins: { increment: 1 },
                    consecutiveDays: newConsecutiveDays,
                    claimedDays: '[]',
                },
            });
        }
        else {
            await this.prisma.userDailyLogin.update({
                where: { userId },
                data: {
                    lastLoginDate: now,
                    totalLogins: { increment: 1 },
                    consecutiveDays: newConsecutiveDays,
                    currentDay: newCurrentDay,
                },
            });
        }
        const updatedLogin = await this.getOrCreateUserLogin(userId);
        const canClaim = !updatedLogin.claimedDays.includes(updatedLogin.currentDay);
        return {
            ...updatedLogin,
            alreadyLoggedInToday: false,
            canClaim,
            streakBroken: daysDiff > 1,
        };
    }
    async claimReward(userId) {
        const userLogin = await this.getOrCreateUserLogin(userId);
        if (userLogin.claimedDays.includes(userLogin.currentDay)) {
            throw new common_1.BadRequestException('Already claimed today\'s reward');
        }
        const rewardData = await this.prisma.dailyLoginReward.findUnique({
            where: { day: userLogin.currentDay },
        });
        if (!rewardData) {
            throw new common_1.BadRequestException('Reward not found for this day');
        }
        const rewards = JSON.parse(rewardData.rewards);
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                gold: { increment: rewards.gold || 0 },
                exp: { increment: rewards.exp || 0 },
            },
        });
        const newClaimedDays = [...userLogin.claimedDays, userLogin.currentDay];
        await this.prisma.userDailyLogin.update({
            where: { userId },
            data: {
                claimedDays: JSON.stringify(newClaimedDays),
            },
        });
        return {
            day: userLogin.currentDay,
            rewards,
            isMilestone: rewardData.isMilestone,
            message: rewardData.isMilestone
                ? `🎉 Milestone reached! Day ${userLogin.currentDay} completed!`
                : `Day ${userLogin.currentDay} reward claimed!`,
        };
    }
    async getLoginStatus(userId) {
        const userLogin = await this.getOrCreateUserLogin(userId);
        const allRewards = await this.getAllRewards();
        return {
            currentDay: userLogin.currentDay,
            consecutiveDays: userLogin.consecutiveDays,
            totalLogins: userLogin.totalLogins,
            claimedDays: userLogin.claimedDays,
            canClaim: !userLogin.claimedDays.includes(userLogin.currentDay),
            rewards: allRewards.map((r) => ({
                ...r,
                claimed: userLogin.claimedDays.includes(r.day),
                current: r.day === userLogin.currentDay,
            })),
            daysUntilUnlock: Math.max(0, 30 - userLogin.consecutiveDays),
        };
    }
};
exports.DailyLoginService = DailyLoginService;
exports.DailyLoginService = DailyLoginService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        account_limits_service_1.AccountLimitsService])
], DailyLoginService);
//# sourceMappingURL=daily-login.service.js.map