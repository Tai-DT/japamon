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
exports.DailyQuestsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const users_service_1 = require("../users/users.service");
let DailyQuestsService = class DailyQuestsService {
    prisma;
    usersService;
    constructor(prisma, usersService) {
        this.prisma = prisma;
        this.usersService = usersService;
    }
    async generateDailyQuests(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const existingQuests = await this.prisma.dailyQuest.findMany({
            where: {
                userId,
                questDate: today,
            },
        });
        if (existingQuests.length > 0) {
            return existingQuests;
        }
        const questTemplates = [
            {
                questType: 'study_cards',
                targetValue: 10,
                rewardExp: 50,
                rewardGold: 25,
            },
            {
                questType: 'study_cards',
                targetValue: 20,
                rewardExp: 100,
                rewardGold: 50,
            },
            {
                questType: 'quiz',
                targetValue: 5,
                rewardExp: 75,
                rewardGold: 30,
            },
            {
                questType: 'streak',
                targetValue: 1,
                rewardExp: 30,
                rewardGold: 15,
            },
        ];
        const selectedQuests = this.shuffleArray(questTemplates).slice(0, 3);
        const quests = await Promise.all(selectedQuests.map((template) => this.prisma.dailyQuest.create({
            data: {
                userId,
                questType: template.questType,
                targetValue: template.targetValue,
                currentValue: 0,
                rewardExp: template.rewardExp,
                rewardGold: template.rewardGold,
                status: 'active',
                questDate: today,
            },
        })));
        return quests;
    }
    async getUserDailyQuests(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let quests = await this.prisma.dailyQuest.findMany({
            where: {
                userId,
                questDate: today,
            },
            orderBy: {
                questType: 'asc',
            },
        });
        if (quests.length === 0) {
            quests = await this.generateDailyQuests(userId);
        }
        return quests;
    }
    async updateQuestProgress(userId, questType, increment = 1) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const quest = await this.prisma.dailyQuest.findFirst({
            where: {
                userId,
                questType,
                questDate: today,
                status: 'active',
            },
        });
        if (!quest) {
            return null;
        }
        const newValue = quest.currentValue + increment;
        const isCompleted = newValue >= quest.targetValue;
        const updated = await this.prisma.dailyQuest.update({
            where: { id: quest.id },
            data: {
                currentValue: newValue,
                status: isCompleted ? 'completed' : 'active',
                completedAt: isCompleted ? new Date() : null,
            },
        });
        return updated;
    }
    async claimQuestReward(userId, questId) {
        const quest = await this.prisma.dailyQuest.findUnique({
            where: { id: questId },
        });
        if (!quest) {
            throw new Error('Quest not found');
        }
        if (quest.userId !== userId) {
            throw new Error('Not your quest');
        }
        if (quest.status !== 'completed') {
            throw new Error('Quest not completed');
        }
        if (quest.claimedAt) {
            throw new Error('Reward already claimed');
        }
        await this.prisma.dailyQuest.update({
            where: { id: questId },
            data: {
                status: 'claimed',
                claimedAt: new Date(),
            },
        });
        await this.usersService.updateGameStats(userId, {
            exp: quest.rewardExp,
            gold: quest.rewardGold,
        });
        return {
            message: 'Reward claimed',
            exp: quest.rewardExp,
            gold: quest.rewardGold,
        };
    }
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
};
exports.DailyQuestsService = DailyQuestsService;
exports.DailyQuestsService = DailyQuestsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        users_service_1.UsersService])
], DailyQuestsService);
//# sourceMappingURL=daily-quests.service.js.map