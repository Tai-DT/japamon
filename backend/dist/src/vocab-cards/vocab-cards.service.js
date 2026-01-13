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
var VocabCardsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VocabCardsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const japanese_api_service_1 = require("../japanese-api/japanese-api.service");
const vocab_lists_1 = require("../japanese-api/vocab-lists");
let VocabCardsService = VocabCardsService_1 = class VocabCardsService {
    prisma;
    japaneseApiService;
    logger = new common_1.Logger(VocabCardsService_1.name);
    constructor(prisma, japaneseApiService) {
        this.prisma = prisma;
        this.japaneseApiService = japaneseApiService;
    }
    async findAll(filters) {
        const where = {};
        if (filters?.jlptLevel) {
            where.jlptLevel = filters.jlptLevel;
        }
        if (filters?.topic) {
            where.topic = filters.topic;
        }
        return this.prisma.vocabCard.findMany({
            where,
            orderBy: { id: 'asc' },
        });
    }
    async findOne(id) {
        const card = await this.prisma.vocabCard.findUnique({
            where: { id },
        });
        if (!card) {
            throw new common_1.NotFoundException(`VocabCard with ID ${id} not found`);
        }
        return card;
    }
    async getStudyQueue(userId) {
        const now = new Date();
        const progress = await this.prisma.studyProgress.findMany({
            where: {
                userId,
                nextReviewDate: {
                    lte: now,
                },
            },
            include: {
                vocabCard: true,
            },
            orderBy: {
                nextReviewDate: 'asc',
            },
        });
        return progress.map((p) => ({
            ...p.vocabCard,
            masteryScore: p.masteryScore,
            nextReviewDate: p.nextReviewDate,
        }));
    }
    async seedData(level) {
        const validLevels = ['N5', 'N4'];
        if (!validLevels.includes(level.toUpperCase())) {
            throw new Error(`Invalid JLPT level: ${level}. Supported levels: ${validLevels.join(', ')}`);
        }
        const targetLevel = level.toUpperCase();
        this.logger.log(`Starting ${targetLevel} Vocab seeding...`);
        let words = [];
        if (targetLevel === 'N5') {
            words = (0, vocab_lists_1.getAllN5Words)();
        }
        else {
            words = (0, vocab_lists_1.getAllN4Words)();
        }
        const chunkSize = 10;
        const results = {
            created: 0,
            skipped: 0,
            errors: [],
        };
        for (let i = 0; i < words.length; i += chunkSize) {
            const chunk = words.slice(i, i + chunkSize);
            this.logger.log(`Processing chunk ${i / chunkSize + 1}/${Math.ceil(words.length / chunkSize)}...`);
            try {
                const vocabCardsData = await this.japaneseApiService.searchAndConvertWords(chunk, undefined, false);
                for (const cardData of vocabCardsData) {
                    const existing = await this.prisma.vocabCard.findFirst({
                        where: {
                            OR: [
                                { kanji: cardData.kanji, kana: cardData.kana },
                                { kana: cardData.kana, meaning: cardData.meaning }
                            ]
                        }
                    });
                    if (existing) {
                        results.skipped++;
                        continue;
                    }
                    const createdCard = await this.prisma.vocabCard.create({
                        data: {
                            kanji: cardData.kanji,
                            kana: cardData.kana,
                            romaji: cardData.romaji,
                            meaning: cardData.meaning,
                            jlptLevel: targetLevel,
                            topic: cardData.topic,
                            imageUrl: cardData.imageUrl,
                            audioUrl: cardData.audioUrl,
                        },
                    });
                    if (cardData.kanji) {
                        const uniqueChars = new Set(cardData.kanji.split(''));
                        for (const char of uniqueChars) {
                            const kanjiRecord = await this.prisma.kanji.findUnique({
                                where: { character: char },
                            });
                            if (kanjiRecord) {
                                await this.prisma.vocabKanjiRelation.create({
                                    data: {
                                        vocabCardId: createdCard.id,
                                        kanjiId: kanjiRecord.id,
                                    },
                                }).catch(() => { });
                            }
                        }
                    }
                    results.created++;
                }
            }
            catch (error) {
                const errorMsg = `Failed to process chunk starting at index ${i}: ${error.message}`;
                this.logger.error(errorMsg);
                results.errors.push(errorMsg);
            }
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        this.logger.log(`${targetLevel} Vocab seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);
        return results;
    }
};
exports.VocabCardsService = VocabCardsService;
exports.VocabCardsService = VocabCardsService = VocabCardsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        japanese_api_service_1.JapaneseApiService])
], VocabCardsService);
//# sourceMappingURL=vocab-cards.service.js.map