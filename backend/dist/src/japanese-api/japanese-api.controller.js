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
exports.JapaneseApiController = void 0;
const common_1 = require("@nestjs/common");
const japanese_api_service_1 = require("./japanese-api.service");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const vocab_lists_1 = require("./vocab-lists");
let JapaneseApiController = class JapaneseApiController {
    japaneseApiService;
    prisma;
    constructor(japaneseApiService, prisma) {
        this.japaneseApiService = japaneseApiService;
        this.prisma = prisma;
    }
    async searchWords(query) {
        if (!query) {
            return { error: 'Query parameter is required' };
        }
        return this.japaneseApiService.searchJisho(query);
    }
    async getJlptWords(level = 'N5', limit, fetchImages) {
        const limitNum = limit ? parseInt(limit) : 50;
        const fetchImagesBool = fetchImages !== 'false';
        return this.japaneseApiService.getCommonJlptWords(level, limitNum, fetchImagesBool);
    }
    async getWordsByTopic(topic, limit, fetchImages) {
        const limitNum = limit ? parseInt(limit) : 30;
        const fetchImagesBool = fetchImages !== 'false';
        return this.japaneseApiService.getWordsByTopic(topic, limitNum, fetchImagesBool);
    }
    async seedVocabCards(req, body) {
        let vocabCards;
        const fetchImages = body?.fetchImages !== false;
        if (body?.queries && body.queries.length > 0) {
            vocabCards = await this.japaneseApiService.searchAndConvertWords(body.queries, body.topic || 'N5-Lesson1', fetchImages);
        }
        else if (body?.topic) {
            vocabCards = await this.japaneseApiService.getWordsByTopic(body.topic, body.limit || 30, fetchImages);
        }
        else {
            vocabCards = await this.japaneseApiService.getCommonJlptWords(body?.jlptLevel || 'N5', body?.limit || 50, fetchImages);
        }
        const createdCards = [];
        for (const card of vocabCards) {
            try {
                const existing = await this.prisma.vocabCard.findFirst({
                    where: {
                        kana: card.kana,
                        meaning: card.meaning,
                    },
                });
                if (!existing) {
                    const created = await this.prisma.vocabCard.create({
                        data: {
                            kanji: card.kanji,
                            kana: card.kana,
                            romaji: card.romaji,
                            meaning: card.meaning,
                            audioUrl: card.audioUrl,
                            imageUrl: card.imageUrl,
                            jlptLevel: card.jlptLevel,
                            topic: card.topic,
                        },
                    });
                    createdCards.push(created);
                }
            }
            catch (error) {
                console.error(`Failed to create vocab card:`, error);
            }
        }
        return {
            message: `Seeded ${createdCards.length} new vocab cards`,
            totalFound: vocabCards.length,
            created: createdCards.length,
            cards: createdCards,
        };
    }
    async seedN5Lesson1(req, body) {
        const fetchImages = body?.fetchImages !== false;
        const N5_LESSON1_WORDS = [
            'こんにちは',
            'おはよう',
            'こんばんは',
            'ありがとう',
            'すみません',
            'さようなら',
            'おやすみ',
            '私',
            'あなた',
            '彼',
            '彼女',
            '日',
            '月',
            '火',
            '水',
            '木',
            '金',
            '土',
            '時',
            '年',
            '今',
            '今日',
            '昨日',
            '明日',
            '食べる',
            '飲む',
            '行く',
            '来る',
            '見る',
            '聞く',
            'する',
            'ある',
            'いる',
            '大きい',
            '小さい',
            '新しい',
            '古い',
            '良い',
            '悪い',
            '高い',
            '低い',
            '暑い',
            '寒い',
            '人',
            '男',
            '女',
            '子供',
            '学生',
            '家',
            '学校',
            '店',
            '病院',
            'ご飯',
            '水',
            'お茶',
            'りんご',
            'パン',
            '猫',
            '犬',
            '鳥',
            '魚',
            '一',
            '二',
            '三',
            '四',
            '五',
            '六',
            '七',
            '八',
            '九',
            '十',
        ];
        const vocabCards = await this.japaneseApiService.searchAndConvertWords(N5_LESSON1_WORDS, 'N5-Lesson1', fetchImages);
        const createdCards = [];
        const skippedCards = [];
        for (const card of vocabCards) {
            try {
                const existing = await this.prisma.vocabCard.findFirst({
                    where: {
                        kana: card.kana,
                        meaning: card.meaning,
                    },
                });
                if (!existing) {
                    const created = await this.prisma.vocabCard.create({
                        data: {
                            kanji: card.kanji,
                            kana: card.kana,
                            romaji: card.romaji,
                            meaning: card.meaning,
                            audioUrl: card.audioUrl,
                            imageUrl: card.imageUrl,
                            jlptLevel: card.jlptLevel || 'N5',
                            topic: card.topic || 'N5-Lesson1',
                        },
                    });
                    createdCards.push(created);
                }
                else {
                    skippedCards.push(existing);
                }
            }
            catch (error) {
                console.error(`Failed to create vocab card for "${card.kana}":`, error);
            }
        }
        return {
            message: `Seeded N5 Lesson 1 vocabulary`,
            totalQueries: N5_LESSON1_WORDS.length,
            totalFound: vocabCards.length,
            created: createdCards.length,
            skipped: skippedCards.length,
            withImages: createdCards.filter(c => c.imageUrl).length,
            cards: createdCards,
        };
    }
    async seedN5Lesson(req, lesson, body) {
        const fetchImages = body?.fetchImages !== false;
        const lessonKey = `lesson${lesson}`;
        if (!vocab_lists_1.N5_VOCAB_LISTS[lessonKey]) {
            return {
                error: `Lesson ${lesson} not found`,
                availableLessons: (0, vocab_lists_1.getN5LessonKeys)().map(k => k.replace('lesson', '')),
            };
        }
        const words = (0, vocab_lists_1.getN5LessonWords)(lessonKey);
        const vocabCards = await this.japaneseApiService.searchAndConvertWords(words, `N5-Lesson${lesson}`, fetchImages);
        const createdCards = [];
        const skippedCards = [];
        for (const card of vocabCards) {
            try {
                const existing = await this.prisma.vocabCard.findFirst({
                    where: {
                        kana: card.kana,
                        meaning: card.meaning,
                    },
                });
                if (!existing) {
                    const created = await this.prisma.vocabCard.create({
                        data: {
                            kanji: card.kanji,
                            kana: card.kana,
                            romaji: card.romaji,
                            meaning: card.meaning,
                            audioUrl: card.audioUrl,
                            imageUrl: card.imageUrl,
                            jlptLevel: card.jlptLevel || 'N5',
                            topic: card.topic || `N5-Lesson${lesson}`,
                        },
                    });
                    createdCards.push(created);
                }
                else {
                    skippedCards.push(existing);
                }
            }
            catch (error) {
                console.error(`Failed to create vocab card for "${card.kana}":`, error);
            }
        }
        return {
            message: `Seeded N5 Lesson ${lesson} vocabulary`,
            lesson: lesson,
            totalQueries: words.length,
            totalFound: vocabCards.length,
            created: createdCards.length,
            skipped: skippedCards.length,
            withImages: createdCards.filter(c => c.imageUrl).length,
            cards: createdCards,
        };
    }
    async seedN5All(req, body) {
        const fetchImages = body?.fetchImages !== false;
        const lessonsToSeed = body?.lessons || (0, vocab_lists_1.getN5LessonKeys)().map(k => k.replace('lesson', ''));
        const results = [];
        let totalCreated = 0;
        let totalSkipped = 0;
        let totalWithImages = 0;
        for (const lessonNum of lessonsToSeed) {
            const lessonKey = `lesson${lessonNum}`;
            if (!vocab_lists_1.N5_VOCAB_LISTS[lessonKey]) {
                results.push({
                    lesson: lessonNum,
                    error: 'Lesson not found',
                });
                continue;
            }
            try {
                const words = (0, vocab_lists_1.getN5LessonWords)(lessonKey);
                const vocabCards = await this.japaneseApiService.searchAndConvertWords(words, `N5-Lesson${lessonNum}`, fetchImages);
                const createdCards = [];
                const skippedCards = [];
                for (const card of vocabCards) {
                    try {
                        const existing = await this.prisma.vocabCard.findFirst({
                            where: {
                                kana: card.kana,
                                meaning: card.meaning,
                            },
                        });
                        if (!existing) {
                            const created = await this.prisma.vocabCard.create({
                                data: {
                                    kanji: card.kanji,
                                    kana: card.kana,
                                    romaji: card.romaji,
                                    meaning: card.meaning,
                                    audioUrl: card.audioUrl,
                                    imageUrl: card.imageUrl,
                                    jlptLevel: card.jlptLevel || 'N5',
                                    topic: card.topic || `N5-Lesson${lessonNum}`,
                                },
                            });
                            createdCards.push(created);
                        }
                        else {
                            skippedCards.push(existing);
                        }
                    }
                    catch (error) {
                        console.error(`Failed to create vocab card for "${card.kana}":`, error);
                    }
                }
                const lessonResult = {
                    lesson: lessonNum,
                    totalQueries: words.length,
                    totalFound: vocabCards.length,
                    created: createdCards.length,
                    skipped: skippedCards.length,
                    withImages: createdCards.filter(c => c.imageUrl).length,
                };
                results.push(lessonResult);
                totalCreated += lessonResult.created;
                totalSkipped += lessonResult.skipped;
                totalWithImages += lessonResult.withImages;
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            catch (error) {
                results.push({
                    lesson: lessonNum,
                    error: error.message || 'Unknown error',
                });
            }
        }
        return {
            message: `Seeded N5 vocabulary for ${lessonsToSeed.length} lesson(s)`,
            lessons: lessonsToSeed,
            totalCreated,
            totalSkipped,
            totalWithImages,
            results,
        };
    }
    getN5Lessons() {
        const lessons = (0, vocab_lists_1.getN5LessonKeys)().map(key => ({
            lesson: key.replace('lesson', ''),
            wordCount: vocab_lists_1.N5_VOCAB_LISTS[key].length,
            words: vocab_lists_1.N5_VOCAB_LISTS[key],
        }));
        return {
            totalLessons: lessons.length,
            totalWords: (0, vocab_lists_1.getAllN5Words)().length,
            lessons,
        };
    }
    async convertWord(query, fetchImage) {
        const words = await this.japaneseApiService.searchJisho(query);
        if (words.length === 0) {
            return { error: 'No results found' };
        }
        const fetchImageBool = fetchImage !== 'false';
        const vocabCard = await this.japaneseApiService.convertJishoToVocabCard(words[0], undefined, fetchImageBool);
        return vocabCard;
    }
};
exports.JapaneseApiController = JapaneseApiController;
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('query')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "searchWords", null);
__decorate([
    (0, common_1.Get)('jlpt/:level'),
    __param(0, (0, common_1.Query)('level')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('fetchImages')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "getJlptWords", null);
__decorate([
    (0, common_1.Get)('topic/:topic'),
    __param(0, (0, common_1.Query)('topic')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('fetchImages')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "getWordsByTopic", null);
__decorate([
    (0, common_1.Post)('seed-vocab'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "seedVocabCards", null);
__decorate([
    (0, common_1.Post)('seed-n5-lesson1'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "seedN5Lesson1", null);
__decorate([
    (0, common_1.Post)('seed-n5-lesson/:lesson'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('lesson')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "seedN5Lesson", null);
__decorate([
    (0, common_1.Post)('seed-n5-all'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "seedN5All", null);
__decorate([
    (0, common_1.Get)('n5-lessons'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], JapaneseApiController.prototype, "getN5Lessons", null);
__decorate([
    (0, common_1.Get)('convert/:query'),
    __param(0, (0, common_1.Query)('query')),
    __param(1, (0, common_1.Query)('fetchImage')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], JapaneseApiController.prototype, "convertWord", null);
exports.JapaneseApiController = JapaneseApiController = __decorate([
    (0, common_1.Controller)('japanese-api'),
    __metadata("design:paramtypes", [japanese_api_service_1.JapaneseApiService,
        prisma_service_1.PrismaService])
], JapaneseApiController);
//# sourceMappingURL=japanese-api.controller.js.map