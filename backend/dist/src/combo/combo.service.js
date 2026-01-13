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
exports.ComboService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const constants_1 = require("../common/constants");
let ComboService = class ComboService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrCreateCombo(userId) {
        let combo = await this.prisma.userCombo.findUnique({
            where: { userId },
        });
        if (!combo) {
            combo = await this.prisma.userCombo.create({
                data: {
                    userId,
                    currentCombo: 0,
                    highestCombo: 0,
                    currentMultiplier: 1.0,
                },
            });
        }
        return combo;
    }
    getMultiplier(combo) {
        return (0, constants_1.getComboMultiplier)(combo);
    }
    async recordCorrect(userId) {
        const combo = await this.getOrCreateCombo(userId);
        const newCombo = combo.currentCombo + 1;
        const newMultiplier = this.getMultiplier(newCombo);
        const newHighest = Math.max(combo.highestCombo, newCombo);
        const updated = await this.prisma.userCombo.update({
            where: { userId },
            data: {
                currentCombo: newCombo,
                highestCombo: newHighest,
                currentMultiplier: newMultiplier,
                lastCorrectAt: new Date(),
                totalCorrectStreak: { increment: 1 },
                sessionStartedAt: combo.sessionStartedAt || new Date(),
            },
        });
        const milestones = [10, 20, 30, 50, 100];
        const milestoneReached = milestones.includes(newCombo);
        return {
            ...updated,
            isNewHighest: newCombo === newHighest && newCombo > 1,
            milestoneReached,
            nextMilestone: milestones.find((m) => m > newCombo) || null,
            comboTiers: constants_1.COMBO_MULTIPLIERS,
        };
    }
    async recordWrong(userId) {
        const combo = await this.getOrCreateCombo(userId);
        const lostCombo = combo.currentCombo;
        const updated = await this.prisma.userCombo.update({
            where: { userId },
            data: {
                currentCombo: 0,
                currentMultiplier: 1.0,
                comboBreaks: { increment: lostCombo > 0 ? 1 : 0 },
                sessionStartedAt: null,
                lastCorrectAt: null,
            },
        });
        return {
            ...updated,
            lostCombo,
            wasHighCombo: lostCombo >= 10,
        };
    }
    async getComboStatus(userId) {
        const combo = await this.getOrCreateCombo(userId);
        let currentTier = constants_1.COMBO_MULTIPLIERS[0];
        let nextTier = constants_1.COMBO_MULTIPLIERS[1] || null;
        for (let i = 0; i < constants_1.COMBO_MULTIPLIERS.length; i++) {
            if (combo.currentCombo >= constants_1.COMBO_MULTIPLIERS[i].minCombo) {
                currentTier = constants_1.COMBO_MULTIPLIERS[i];
                nextTier = constants_1.COMBO_MULTIPLIERS[i + 1] || null;
            }
        }
        return {
            currentCombo: combo.currentCombo,
            highestCombo: combo.highestCombo,
            currentMultiplier: combo.currentMultiplier,
            totalCorrectStreak: combo.totalCorrectStreak,
            comboBreaks: combo.comboBreaks,
            currentTier,
            nextTier,
            comboToNextTier: nextTier ? nextTier.minCombo - combo.currentCombo : 0,
            allTiers: constants_1.COMBO_MULTIPLIERS,
        };
    }
    applyComboMultiplier(baseExp, baseGold, multiplier) {
        const exp = Math.floor(baseExp * multiplier);
        const gold = Math.floor(baseGold * multiplier);
        return {
            exp,
            gold,
            bonusExp: exp - baseExp,
            bonusGold: gold - baseGold,
        };
    }
    async getLeaderboard(limit = 10) {
        const leaders = await this.prisma.userCombo.findMany({
            orderBy: { highestCombo: 'desc' },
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
        return leaders.map((l, index) => ({
            rank: index + 1,
            userId: l.userId,
            email: l.user.email.split('@')[0] + '***',
            level: l.user.level,
            highestCombo: l.highestCombo,
            totalCorrectStreak: l.totalCorrectStreak,
        }));
    }
};
exports.ComboService = ComboService;
exports.ComboService = ComboService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ComboService);
//# sourceMappingURL=combo.service.js.map