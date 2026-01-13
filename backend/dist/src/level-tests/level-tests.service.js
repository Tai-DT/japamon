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
exports.LevelTestsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const users_service_1 = require("../users/users.service");
let LevelTestsService = class LevelTestsService {
    prisma;
    usersService;
    constructor(prisma, usersService) {
        this.prisma = prisma;
        this.usersService = usersService;
    }
    async createTest(userId, level) {
        const jlptLevel = this.getJlptLevel(level);
        const vocabCards = await this.prisma.vocabCard.findMany({
            where: { jlptLevel },
            take: 20,
        });
        if (vocabCards.length < 10) {
            throw new common_1.BadRequestException('Not enough vocab cards for this level');
        }
        const selectedCards = this.shuffleArray(vocabCards).slice(0, 10);
        const cardIds = selectedCards.map((c) => c.id);
        const test = await this.prisma.levelTest.create({
            data: {
                userId,
                level,
                vocabCardIds: JSON.stringify(cardIds),
                userAnswers: JSON.stringify({}),
            },
        });
        return {
            testId: test.id,
            vocabCards: selectedCards.map((c) => ({
                id: c.id,
                kanji: c.kanji,
                kana: c.kana,
                romaji: c.romaji,
            })),
        };
    }
    async submitTest(testId, userId, answers) {
        const test = await this.prisma.levelTest.findUnique({
            where: { id: testId },
        });
        if (!test || test.userId !== userId) {
            throw new common_1.BadRequestException('Test not found');
        }
        if (test.completedAt) {
            throw new common_1.BadRequestException('Test already completed');
        }
        const cardIds = JSON.parse(test.vocabCardIds);
        const vocabCards = await this.prisma.vocabCard.findMany({
            where: { id: { in: cardIds } },
        });
        let correctCount = 0;
        const results = {};
        for (const card of vocabCards) {
            const userAnswer = answers[card.id];
            const isCorrect = userAnswer?.toLowerCase().trim() === card.meaning.toLowerCase().trim();
            results[card.id] = isCorrect;
            if (isCorrect)
                correctCount++;
        }
        const score = Math.round((correctCount / vocabCards.length) * 100);
        const passed = score >= 70;
        const updatedTest = await this.prisma.levelTest.update({
            where: { id: testId },
            data: {
                userAnswers: JSON.stringify(answers),
                score,
                passed,
                completedAt: new Date(),
            },
        });
        if (passed) {
            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    pkAccessUnlocked: true,
                    levelTestsPassed: { increment: 1 },
                },
            });
        }
        return {
            test: updatedTest,
            results,
            correctCount,
            totalCount: vocabCards.length,
            score,
            passed,
        };
    }
    async getUserTests(userId) {
        return this.prisma.levelTest.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    getJlptLevel(level) {
        if (level <= 1)
            return 'N5';
        if (level <= 2)
            return 'N4';
        if (level <= 3)
            return 'N3';
        if (level <= 4)
            return 'N2';
        return 'N1';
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
exports.LevelTestsService = LevelTestsService;
exports.LevelTestsService = LevelTestsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        users_service_1.UsersService])
], LevelTestsService);
//# sourceMappingURL=level-tests.service.js.map