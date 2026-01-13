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
exports.BotHuntService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const helpers_1 = require("../common/helpers");
const DEFAULT_BOTS = [
    {
        name: 'Kitsune Spirit',
        nameVi: 'Hồ Ly Linh',
        description: 'A mischievous fox spirit from Japanese folklore',
        difficulty: 'easy',
        element: 'Fire',
        baseHp: 100,
        baseAttack: 10,
        baseDefense: 5,
        minLevel: 1,
        minCultivation: 1,
        rewards: JSON.stringify({ exp: 100, gold: 50, items: [] }),
    },
    {
        name: 'Kappa',
        nameVi: 'Hà Đồng',
        description: 'A water creature that loves cucumbers',
        difficulty: 'easy',
        element: 'Water',
        baseHp: 120,
        baseAttack: 8,
        baseDefense: 8,
        minLevel: 5,
        minCultivation: 1,
        rewards: JSON.stringify({ exp: 150, gold: 75, items: [] }),
    },
    {
        name: 'Tengu',
        nameVi: 'Thiên Cẩu',
        description: 'A powerful mountain demon with a long nose',
        difficulty: 'medium',
        element: 'Electric',
        baseHp: 200,
        baseAttack: 20,
        baseDefense: 10,
        minLevel: 10,
        minCultivation: 2,
        rewards: JSON.stringify({ exp: 300, gold: 150, items: ['energy_potion'] }),
    },
    {
        name: 'Oni',
        nameVi: 'Quỷ Oni',
        description: 'A fearsome ogre demon',
        difficulty: 'hard',
        element: 'Fire',
        baseHp: 500,
        baseAttack: 40,
        baseDefense: 20,
        minLevel: 20,
        minCultivation: 3,
        rewards: JSON.stringify({ exp: 800, gold: 400, items: ['rare_box'] }),
    },
    {
        name: 'Dragon King',
        nameVi: 'Long Vương',
        description: 'The legendary king of all dragons',
        difficulty: 'nightmare',
        element: 'Water',
        baseHp: 1000,
        baseAttack: 80,
        baseDefense: 40,
        minLevel: 30,
        minCultivation: 4,
        rewards: JSON.stringify({
            exp: 2000,
            gold: 1000,
            items: ['epic_box'],
            japamon: 'Dragon Pup',
        }),
    },
    {
        name: 'Yamata no Orochi',
        nameVi: 'Bát Kỳ Đại Xà',
        description: 'The eight-headed serpent of legend',
        difficulty: 'hell',
        element: 'Grass',
        baseHp: 2000,
        baseAttack: 150,
        baseDefense: 80,
        minLevel: 50,
        minCultivation: 6,
        rewards: JSON.stringify({
            exp: 10000,
            gold: 5000,
            items: ['legendary_box'],
            japamon: 'Orochi Spawn',
            special: 'cultivation_pill',
        }),
    },
];
let BotHuntService = class BotHuntService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async initializeBots() {
        const existingBots = await this.prisma.botHunt.count();
        if (existingBots === 0) {
            for (const bot of DEFAULT_BOTS) {
                await this.prisma.botHunt.create({ data: bot });
            }
        }
        return this.prisma.botHunt.findMany({ orderBy: { minLevel: 'asc' } });
    }
    async getAvailableBots(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { level: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        const vipActive = await (0, helpers_1.isVipActive)(this.prisma, userId);
        if (!vipActive) {
            throw new common_1.ForbiddenException('Bot hunting is VIP-only feature');
        }
        let bots = await this.prisma.botHunt.findMany({
            where: { isActive: true },
            orderBy: { minLevel: 'asc' },
        });
        if (bots.length === 0) {
            bots = await this.initializeBots();
        }
        const cultivationLevel = cultivation?.realm?.level || 1;
        return bots
            .filter((bot) => user.level >= bot.minLevel && cultivationLevel >= bot.minCultivation)
            .map((bot) => ({
            ...bot,
            rewards: JSON.parse(bot.rewards),
            canHunt: true,
        }));
    }
    async startHunt(userId, botId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { level: true, energy: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const vipActive = await (0, helpers_1.isVipActive)(this.prisma, userId);
        if (!vipActive) {
            throw new common_1.ForbiddenException('Bot hunting is VIP-only feature');
        }
        const bot = await this.prisma.botHunt.findUnique({
            where: { id: botId },
        });
        if (!bot || !bot.isActive) {
            throw new common_1.NotFoundException('Bot not found or inactive');
        }
        if (user.level < bot.minLevel) {
            throw new common_1.BadRequestException(`Need level ${bot.minLevel} to hunt this bot`);
        }
        if (user.energy < 20) {
            throw new common_1.BadRequestException('Not enough energy (need 20)');
        }
        await this.prisma.user.update({
            where: { id: userId },
            data: { energy: { decrement: 20 } },
        });
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        const playerHp = 100 + (cultivation?.realm?.level || 1) * 50;
        return this.prisma.botHuntSession.create({
            data: {
                botHuntId: botId,
                userId,
                status: 'in_progress',
                playerHp,
                botHp: bot.baseHp,
            },
            include: { botHunt: true },
        });
    }
    async attack(userId, sessionId, answer, vocabCardId) {
        const session = await this.prisma.botHuntSession.findFirst({
            where: { id: sessionId, userId, status: 'in_progress' },
            include: { botHunt: true },
        });
        if (!session) {
            throw new common_1.NotFoundException('Hunt session not found or already completed');
        }
        const vocabCard = await this.prisma.vocabCard.findUnique({
            where: { id: vocabCardId },
        });
        if (!vocabCard) {
            throw new common_1.NotFoundException('Vocab card not found');
        }
        const isCorrect = answer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();
        let playerDamage = 0;
        let botDamage = session.botHunt.baseAttack;
        if (isCorrect) {
            const cultivation = await this.prisma.userCultivation.findUnique({
                where: { userId },
                include: { realm: true },
            });
            const attackBonus = cultivation?.realm?.attackBonus || 0;
            playerDamage = Math.floor(20 * (1 + attackBonus / 100));
        }
        else {
            botDamage = Math.floor(botDamage * 1.5);
        }
        const newBotHp = Math.max(0, session.botHp - playerDamage);
        const newPlayerHp = Math.max(0, session.playerHp - botDamage);
        let status = 'in_progress';
        let rewardsReceived = null;
        if (newBotHp <= 0) {
            status = 'won';
            rewardsReceived = session.botHunt.rewards;
        }
        else if (newPlayerHp <= 0) {
            status = 'lost';
        }
        const updateResult = await this.prisma.botHuntSession.updateMany({
            where: {
                id: sessionId,
                status: 'in_progress'
            },
            data: {
                botHp: newBotHp,
                playerHp: newPlayerHp,
                turnsUsed: { increment: 1 },
                damageDealt: { increment: playerDamage },
                damageTaken: { increment: botDamage },
                status,
                completedAt: status !== 'in_progress' ? new Date() : null,
                rewardsReceived,
            },
        });
        if (updateResult.count === 0) {
            throw new common_1.BadRequestException('Session already completed or invalid');
        }
        if (status === 'won') {
            const rewards = JSON.parse(session.botHunt.rewards);
            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    exp: { increment: rewards.exp || 0 },
                    gold: { increment: rewards.gold || 0 },
                },
            });
        }
        const updatedSession = await this.prisma.botHuntSession.findUnique({
            where: { id: sessionId },
            include: { botHunt: true },
        });
        return updatedSession;
    }
    async flee(userId, sessionId) {
        const session = await this.prisma.botHuntSession.findFirst({
            where: { id: sessionId, userId, status: 'in_progress' },
        });
        if (!session) {
            throw new common_1.NotFoundException('Hunt session not found');
        }
        return this.prisma.botHuntSession.update({
            where: { id: sessionId },
            data: {
                status: 'fled',
                completedAt: new Date(),
            },
        });
    }
    async getHuntHistory(userId, limit = 20) {
        return this.prisma.botHuntSession.findMany({
            where: { userId },
            include: { botHunt: true },
            orderBy: { startedAt: 'desc' },
            take: limit,
        });
    }
    async createBot(data) {
        return this.prisma.botHunt.create({
            data: {
                ...data,
                rewards: JSON.stringify(data.rewards),
            },
        });
    }
    async updateBotRewards(botId, rewards) {
        return this.prisma.botHunt.update({
            where: { id: botId },
            data: { rewards: JSON.stringify(rewards) },
        });
    }
};
exports.BotHuntService = BotHuntService;
exports.BotHuntService = BotHuntService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BotHuntService);
//# sourceMappingURL=bot-hunt.service.js.map