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
exports.UserJapamonsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let UserJapamonsService = class UserJapamonsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getUserInventory(userId) {
        return this.prisma.userJapamon.findMany({
            where: { userId },
            include: {
                japamon: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async addJapamonToUser(userId, japamonId, forceUnlock = false) {
        const existing = await this.prisma.userJapamon.findUnique({
            where: {
                userId_japamonId: {
                    userId,
                    japamonId,
                },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('User already has this Japamon');
        }
        const japamon = await this.prisma.japamon.findUnique({
            where: { id: japamonId },
        });
        if (!japamon) {
            throw new common_1.NotFoundException(`Japamon with ID ${japamonId} not found`);
        }
        if (!forceUnlock && japamon.unlockTopic) {
            const learnedVocabs = await this.prisma.studyProgress.count({
                where: {
                    userId,
                    vocabCard: {
                        topic: japamon.unlockTopic,
                    },
                    masteryScore: { gte: 70 },
                },
            });
            if (learnedVocabs < japamon.unlockVocabCount) {
                throw new common_1.BadRequestException(`Need to learn ${japamon.unlockVocabCount} vocab cards about "${japamon.unlockTopic}" to unlock this Japamon. Currently learned: ${learnedVocabs}`);
            }
        }
        return this.prisma.userJapamon.create({
            data: {
                userId,
                japamonId,
                currentLevel: 1,
                currentExp: 0,
                friendship: 0,
                isActive: false,
            },
            include: {
                japamon: true,
            },
        });
    }
    async setActiveJapamon(userId, userJapamonId) {
        await this.prisma.userJapamon.updateMany({
            where: { userId },
            data: { isActive: false },
        });
        const userJapamon = await this.prisma.userJapamon.findUnique({
            where: { id: userJapamonId },
        });
        if (!userJapamon || userJapamon.userId !== userId) {
            throw new common_1.NotFoundException('UserJapamon not found');
        }
        return this.prisma.userJapamon.update({
            where: { id: userJapamonId },
            data: { isActive: true },
            include: {
                japamon: true,
            },
        });
    }
    async getActiveJapamon(userId) {
        return this.prisma.userJapamon.findFirst({
            where: {
                userId,
                isActive: true,
            },
            include: {
                japamon: true,
            },
        });
    }
    async updateFriendship(userId, amount) {
        const activeJapamon = await this.getActiveJapamon(userId);
        if (!activeJapamon) {
            return null;
        }
        const newFriendship = activeJapamon.friendship + amount;
        const friendshipThreshold = activeJapamon.currentLevel * 10;
        let newLevel = activeJapamon.currentLevel;
        let newExp = activeJapamon.currentExp;
        if (newFriendship >= friendshipThreshold) {
            newLevel += 1;
            newExp += 10;
        }
        return this.prisma.userJapamon.update({
            where: { id: activeJapamon.id },
            data: {
                friendship: newFriendship,
                currentLevel: newLevel,
                currentExp: newExp,
            },
            include: {
                japamon: true,
            },
        });
    }
    async checkEvolution(userJapamonId) {
        const userJapamon = await this.prisma.userJapamon.findUnique({
            where: { id: userJapamonId },
            include: {
                japamon: true,
            },
        });
        if (!userJapamon) {
            throw new common_1.NotFoundException('UserJapamon not found');
        }
        const canEvolve = userJapamon.currentLevel >= userJapamon.japamon.evolutionLevel;
        return {
            canEvolve,
            currentLevel: userJapamon.currentLevel,
            evolutionLevel: userJapamon.japamon.evolutionLevel,
        };
    }
};
exports.UserJapamonsService = UserJapamonsService;
exports.UserJapamonsService = UserJapamonsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UserJapamonsService);
//# sourceMappingURL=user-japamons.service.js.map