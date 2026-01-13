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
exports.GachaService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const account_limits_service_1 = require("../account-limits/account-limits.service");
const RARITY_CONFIG = {
    common: { color: '#808080', expMultiplier: 1 },
    rare: { color: '#4169E1', expMultiplier: 2 },
    epic: { color: '#9932CC', expMultiplier: 5 },
    legendary: { color: '#FFD700', expMultiplier: 10 },
    mythic: { color: '#FF4500', expMultiplier: 25 },
};
const DEFAULT_BANNER = {
    name: 'Standard Banner',
    nameVi: 'Banner Tiêu Chuẩn',
    description: 'The standard gacha banner with various rewards',
    type: 'standard',
    rates: JSON.stringify({
        common: 0.7,
        rare: 0.2,
        epic: 0.08,
        legendary: 0.02,
    }),
    itemPool: JSON.stringify([
        { id: 'gold_100', type: 'currency', rarity: 'common', name: '100 Gold', value: 100 },
        { id: 'gold_200', type: 'currency', rarity: 'common', name: '200 Gold', value: 200 },
        { id: 'exp_50', type: 'exp', rarity: 'common', name: '50 EXP', value: 50 },
        { id: 'energy_20', type: 'energy', rarity: 'common', name: '20 Energy', value: 20 },
        { id: 'gold_500', type: 'currency', rarity: 'rare', name: '500 Gold', value: 500 },
        { id: 'exp_200', type: 'exp', rarity: 'rare', name: '200 EXP', value: 200 },
        { id: 'cultivation_pill_small', type: 'item', rarity: 'rare', name: 'Small Cultivation Pill' },
        { id: 'gold_2000', type: 'currency', rarity: 'epic', name: '2000 Gold', value: 2000 },
        { id: 'cultivation_pill_medium', type: 'item', rarity: 'epic', name: 'Medium Cultivation Pill' },
        { id: 'mystery_box_epic', type: 'box', rarity: 'epic', name: 'Epic Mystery Box' },
        { id: 'gold_10000', type: 'currency', rarity: 'legendary', name: '10000 Gold', value: 10000 },
        { id: 'japamon_random', type: 'japamon', rarity: 'legendary', name: 'Random Rare Japamon' },
        { id: 'cultivation_pill_large', type: 'item', rarity: 'legendary', name: 'Large Cultivation Pill' },
    ]),
    singlePullCost: 100,
    tenPullCost: 900,
    pullCurrency: 'gold',
    pityCounter: 90,
    softPityStart: 75,
    isActive: true,
};
let GachaService = class GachaService {
    prisma;
    accountLimitsService;
    constructor(prisma, accountLimitsService) {
        this.prisma = prisma;
        this.accountLimitsService = accountLimitsService;
    }
    async initializeBanner() {
        const existingBanner = await this.prisma.gachaBanner.count();
        if (existingBanner === 0) {
            await this.prisma.gachaBanner.create({ data: DEFAULT_BANNER });
        }
        return this.prisma.gachaBanner.findMany({ where: { isActive: true } });
    }
    async getActiveBanners() {
        let banners = await this.prisma.gachaBanner.findMany({
            where: { isActive: true },
        });
        if (banners.length === 0) {
            banners = await this.initializeBanner();
        }
        return banners.map((banner) => ({
            ...banner,
            rates: JSON.parse(banner.rates),
            itemPool: JSON.parse(banner.itemPool),
        }));
    }
    async getUserPity(userId, bannerId) {
        const lastPull = await this.prisma.gachaPull.findFirst({
            where: { userId, bannerId },
            orderBy: { pulledAt: 'desc' },
        });
        return lastPull?.pityCount || 0;
    }
    async pull(userId, bannerId, pullType) {
        await this.accountLimitsService.useAction(userId, 'gacha');
        const banner = await this.prisma.gachaBanner.findUnique({
            where: { id: bannerId },
        });
        if (!banner || !banner.isActive) {
            throw new common_1.NotFoundException('Banner not found or inactive');
        }
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { gold: true },
        });
        const cost = pullType === 'single' ? banner.singlePullCost : banner.tenPullCost;
        const pullCount = pullType === 'single' ? 1 : 10;
        if (!user || user.gold < cost) {
            throw new common_1.BadRequestException('Not enough gold');
        }
        const currentPity = await this.getUserPity(userId, bannerId);
        const updateResult = await this.prisma.user.updateMany({
            where: {
                id: userId,
                gold: { gte: cost }
            },
            data: { gold: { decrement: cost } },
        });
        if (updateResult.count === 0) {
            throw new common_1.BadRequestException('Not enough gold (transaction failed)');
        }
        const rates = JSON.parse(banner.rates);
        const itemPool = JSON.parse(banner.itemPool);
        const results = [];
        let newPity = currentPity;
        for (let i = 0; i < pullCount; i++) {
            newPity++;
            let rarity = this.determineRarity(rates, newPity, banner.softPityStart, banner.pityCounter);
            const wasPity = newPity >= banner.pityCounter;
            if (wasPity) {
                rarity = 'legendary';
                newPity = 0;
            }
            const rarityItems = itemPool.filter((item) => item.rarity === rarity);
            const selectedItem = rarityItems[Math.floor(Math.random() * rarityItems.length)];
            results.push({
                ...selectedItem,
                wasPity,
                rarityConfig: RARITY_CONFIG[rarity],
            });
            await this.applyReward(userId, selectedItem);
        }
        const pull = await this.prisma.gachaPull.create({
            data: {
                bannerId,
                userId,
                pullType,
                cost,
                currency: banner.pullCurrency,
                results: JSON.stringify(results),
                pityCount: newPity,
                wasPity: results.some((r) => r.wasPity),
            },
        });
        return {
            pull,
            results,
            newPityCount: newPity,
            nextPity: banner.pityCounter - newPity,
        };
    }
    determineRarity(rates, pityCount, softPityStart, pityCounter) {
        let adjustedRates = { ...rates };
        if (pityCount >= softPityStart) {
            const pityBonus = (pityCount - softPityStart) * 0.05;
            adjustedRates.legendary = Math.min(1, rates.legendary + pityBonus);
            adjustedRates.common = Math.max(0, rates.common - pityBonus);
        }
        const random = Math.random();
        let cumulative = 0;
        const rarities = ['legendary', 'epic', 'rare', 'common'];
        for (const rarity of rarities) {
            cumulative += adjustedRates[rarity] || 0;
            if (random <= cumulative) {
                return rarity;
            }
        }
        return 'common';
    }
    async applyReward(userId, item) {
        switch (item.type) {
            case 'currency':
                await this.prisma.user.update({
                    where: { id: userId },
                    data: { gold: { increment: item.value } },
                });
                break;
            case 'exp':
                await this.prisma.user.update({
                    where: { id: userId },
                    data: { exp: { increment: item.value } },
                });
                break;
            case 'energy':
                await this.prisma.user.update({
                    where: { id: userId },
                    data: { energy: { increment: item.value } },
                });
                break;
            case 'item':
                break;
            case 'japamon':
                break;
        }
    }
    async getPullHistory(userId, limit = 50) {
        const pulls = await this.prisma.gachaPull.findMany({
            where: { userId },
            include: { banner: true },
            orderBy: { pulledAt: 'desc' },
            take: limit,
        });
        return pulls.map((pull) => ({
            ...pull,
            results: JSON.parse(pull.results),
        }));
    }
};
exports.GachaService = GachaService;
exports.GachaService = GachaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        account_limits_service_1.AccountLimitsService])
], GachaService);
//# sourceMappingURL=gacha.service.js.map