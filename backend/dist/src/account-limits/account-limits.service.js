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
exports.AccountLimitsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const helpers_1 = require("../common/helpers");
const FREE_LIMITS = {
    dailyStudyLimit: 50,
    dailyBattleLimit: 5,
    dailyGachaLimit: 1,
    dailyDungeonLimit: 3,
};
const VIP_LIMITS = {
    dailyStudyLimit: -1,
    dailyBattleLimit: -1,
    dailyGachaLimit: 3,
    dailyDungeonLimit: 10,
};
let AccountLimitsService = class AccountLimitsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrCreateLimits(userId) {
        let limits = await this.prisma.accountLimit.findUnique({
            where: { userId },
        });
        if (!limits) {
            limits = await this.prisma.accountLimit.create({
                data: {
                    userId,
                    ...FREE_LIMITS,
                    lastResetDate: new Date(),
                },
            });
        }
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const lastReset = new Date(limits.lastResetDate);
        lastReset.setUTCHours(0, 0, 0, 0);
        if (today > lastReset) {
            limits = await this.prisma.accountLimit.update({
                where: { userId },
                data: {
                    dailyStudyUsed: 0,
                    dailyBattleUsed: 0,
                    dailyGachaUsed: 0,
                    dailyDungeonUsed: 0,
                    lastResetDate: new Date(),
                },
            });
        }
        return limits;
    }
    async canPerformAction(userId, action) {
        const limits = await this.getOrCreateLimits(userId);
        const vipActive = await (0, helpers_1.isVipActive)(this.prisma, userId);
        if (limits.isUnlimited || vipActive) {
            const vipLimit = VIP_LIMITS[`daily${action.charAt(0).toUpperCase() + action.slice(1)}Limit`];
            if (vipLimit === -1) {
                return { allowed: true, remaining: -1, limit: -1 };
            }
        }
        const limitKey = `daily${action.charAt(0).toUpperCase() + action.slice(1)}Limit`;
        const usedKey = `daily${action.charAt(0).toUpperCase() + action.slice(1)}Used`;
        const limit = limits[limitKey];
        const used = limits[usedKey];
        const remaining = limit - used;
        return {
            allowed: remaining > 0,
            remaining: Math.max(0, remaining),
            limit,
        };
    }
    async useAction(userId, action) {
        const check = await this.canPerformAction(userId, action);
        if (!check.allowed && check.limit !== -1) {
            throw new common_1.ForbiddenException(`Daily ${action} limit reached. Upgrade to VIP or wait until tomorrow.`);
        }
        if (check.limit !== -1) {
            const usedKey = `daily${action.charAt(0).toUpperCase() + action.slice(1)}Used`;
            await this.prisma.accountLimit.update({
                where: { userId },
                data: {
                    [usedKey]: { increment: 1 },
                },
            });
        }
    }
    async unlockUnlimited(userId, reason) {
        await this.getOrCreateLimits(userId);
        await this.prisma.accountLimit.update({
            where: { userId },
            data: {
                isUnlimited: true,
                unlockedAt: new Date(),
                unlockReason: reason,
            },
        });
    }
    async checkStreakUnlock(userId) {
        const streak = await this.prisma.studyStreak.findUnique({
            where: { userId },
        });
        if (streak && streak.currentStreak >= 30) {
            const limits = await this.getOrCreateLimits(userId);
            if (!limits.isUnlimited) {
                await this.unlockUnlimited(userId, 'streak_30');
                return true;
            }
        }
        return false;
    }
    async getLimitsStatus(userId) {
        const limits = await this.getOrCreateLimits(userId);
        const vipActive = await (0, helpers_1.isVipActive)(this.prisma, userId);
        return {
            isUnlimited: limits.isUnlimited || vipActive,
            unlockReason: limits.unlockReason,
            study: {
                limit: limits.isUnlimited || vipActive ? -1 : limits.dailyStudyLimit,
                used: limits.dailyStudyUsed,
                remaining: limits.isUnlimited || vipActive ? -1 : limits.dailyStudyLimit - limits.dailyStudyUsed,
            },
            battle: {
                limit: limits.isUnlimited || vipActive ? -1 : limits.dailyBattleLimit,
                used: limits.dailyBattleUsed,
                remaining: limits.isUnlimited || vipActive ? -1 : limits.dailyBattleLimit - limits.dailyBattleUsed,
            },
            gacha: {
                limit: vipActive ? VIP_LIMITS.dailyGachaLimit : limits.dailyGachaLimit,
                used: limits.dailyGachaUsed,
                remaining: (vipActive ? VIP_LIMITS.dailyGachaLimit : limits.dailyGachaLimit) - limits.dailyGachaUsed,
            },
            dungeon: {
                limit: vipActive ? VIP_LIMITS.dailyDungeonLimit : limits.dailyDungeonLimit,
                used: limits.dailyDungeonUsed,
                remaining: (vipActive ? VIP_LIMITS.dailyDungeonLimit : limits.dailyDungeonLimit) - limits.dailyDungeonUsed,
            },
            lastResetDate: limits.lastResetDate,
        };
    }
};
exports.AccountLimitsService = AccountLimitsService;
exports.AccountLimitsService = AccountLimitsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AccountLimitsService);
//# sourceMappingURL=account-limits.service.js.map