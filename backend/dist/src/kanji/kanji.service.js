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
var KanjiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KanjiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const kanji_lists_1 = require("../japanese-api/kanji-lists");
const constants_1 = require("../common/constants");
const helpers_1 = require("../common/helpers");
let KanjiService = KanjiService_1 = class KanjiService {
    prisma;
    logger = new common_1.Logger(KanjiService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(jlptLevel, grade) {
        const where = {};
        if (jlptLevel)
            where.jlptLevel = jlptLevel;
        if (grade)
            where.grade = grade;
        return this.prisma.kanji.findMany({
            where,
            orderBy: [
                { grade: 'asc' },
                { strokeCount: 'asc' },
                { character: 'asc' },
            ],
        });
    }
    async findOne(id) {
        const kanji = await this.prisma.kanji.findUnique({
            where: { id },
            include: {
                vocabRelations: {
                    include: {
                        vocabCard: true,
                    },
                },
            },
        });
        if (!kanji) {
            throw new common_1.NotFoundException(`Kanji with ID ${id} not found`);
        }
        return kanji;
    }
    async findByCharacter(character) {
        const kanji = await this.prisma.kanji.findUnique({
            where: { character },
            include: {
                vocabRelations: {
                    include: {
                        vocabCard: true,
                    },
                },
            },
        });
        if (!kanji) {
            throw new common_1.NotFoundException(`Kanji "${character}" not found`);
        }
        return kanji;
    }
    async create(data) {
        return this.prisma.kanji.create({
            data,
        });
    }
    async update(id, data) {
        const kanji = await this.findOne(id);
        return this.prisma.kanji.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        const kanji = await this.findOne(id);
        return this.prisma.kanji.delete({
            where: { id },
        });
    }
    async seedN5Kanji() {
        this.logger.log('Starting N5 Kanji seeding...');
        const results = {
            created: 0,
            skipped: 0,
            errors: [],
        };
        for (const kanjiData of kanji_lists_1.N5_KANJI_LIST) {
            try {
                const existing = await this.prisma.kanji.findUnique({
                    where: { character: kanjiData.character },
                });
                if (existing) {
                    results.skipped++;
                    continue;
                }
                const examplesJson = kanjiData.examples
                    ? JSON.stringify(kanjiData.examples)
                    : null;
                await this.prisma.kanji.create({
                    data: {
                        character: kanjiData.character,
                        meaning: kanjiData.meaning,
                        meaningVi: kanjiData.meaningVi,
                        onYomi: kanjiData.onYomi,
                        kunYomi: kanjiData.kunYomi,
                        strokeCount: kanjiData.strokeCount,
                        jlptLevel: 'N5',
                        grade: kanjiData.grade,
                        examples: examplesJson,
                    },
                });
                results.created++;
            }
            catch (error) {
                const errorMsg = `Failed to seed kanji "${kanjiData.character}": ${error.message}`;
                this.logger.error(errorMsg);
                results.errors.push(errorMsg);
            }
        }
        this.logger.log(`N5 Kanji seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);
        return results;
    }
    async seedData(level) {
        const validLevels = ['N5', 'N4'];
        if (!validLevels.includes(level.toUpperCase())) {
            throw new Error(`Invalid JLPT level: ${level}. Supported levels: ${validLevels.join(', ')}`);
        }
        const targetLevel = level.toUpperCase();
        const listToSeed = targetLevel === 'N5' ? kanji_lists_1.N5_KANJI_LIST : kanji_lists_1.N4_KANJI_LIST;
        this.logger.log(`Starting ${targetLevel} Kanji seeding...`);
        const results = {
            created: 0,
            skipped: 0,
            errors: [],
        };
        for (const kanjiData of listToSeed) {
            try {
                const existing = await this.prisma.kanji.findUnique({
                    where: { character: kanjiData.character },
                });
                if (existing) {
                    results.skipped++;
                    continue;
                }
                const examplesJson = kanjiData.examples
                    ? JSON.stringify(kanjiData.examples)
                    : null;
                await this.prisma.kanji.create({
                    data: {
                        character: kanjiData.character,
                        meaning: kanjiData.meaning,
                        meaningVi: kanjiData.meaningVi,
                        onYomi: kanjiData.onYomi,
                        kunYomi: kanjiData.kunYomi,
                        strokeCount: kanjiData.strokeCount,
                        jlptLevel: targetLevel,
                        grade: kanjiData.grade,
                        examples: examplesJson,
                    },
                });
                results.created++;
            }
            catch (error) {
                const errorMsg = `Failed to seed kanji "${kanjiData.character}": ${error.message}`;
                this.logger.error(errorMsg);
                results.errors.push(errorMsg);
            }
        }
        this.logger.log(`${targetLevel} Kanji seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);
        return results;
    }
    async getStudyProgress(userId, kanjiId) {
        const where = { userId };
        if (kanjiId)
            where.kanjiId = kanjiId;
        return this.prisma.kanjiStudyProgress.findMany({
            where,
            include: {
                kanji: true,
            },
            orderBy: {
                nextReviewDate: 'asc',
            },
        });
    }
    async updateStudyProgress(userId, kanjiId, isCorrect) {
        const existing = await this.prisma.kanjiStudyProgress.findUnique({
            where: {
                userId_kanjiId: {
                    userId,
                    kanjiId,
                },
            },
        });
        const masteryScore = existing
            ? (0, helpers_1.clampMasteryScore)(existing.masteryScore + (isCorrect ? constants_1.MASTERY_INCREMENT.KANJI_CORRECT : constants_1.MASTERY_INCREMENT.KANJI_INCORRECT))
            : isCorrect ? constants_1.MASTERY_INCREMENT.KANJI_CORRECT : 0;
        const nextReviewDate = (0, helpers_1.calculateNextReviewDate)(masteryScore);
        if (existing) {
            return this.prisma.kanjiStudyProgress.update({
                where: {
                    userId_kanjiId: {
                        userId,
                        kanjiId,
                    },
                },
                data: {
                    masteryScore,
                    nextReviewDate,
                    reviewCount: existing.reviewCount + 1,
                    correctCount: isCorrect
                        ? existing.correctCount + 1
                        : existing.correctCount,
                    incorrectCount: isCorrect
                        ? existing.incorrectCount
                        : existing.incorrectCount + 1,
                },
            });
        }
        else {
            return this.prisma.kanjiStudyProgress.create({
                data: {
                    userId,
                    kanjiId,
                    masteryScore,
                    nextReviewDate,
                    reviewCount: 1,
                    correctCount: isCorrect ? 1 : 0,
                    incorrectCount: isCorrect ? 0 : 1,
                },
            });
        }
    }
};
exports.KanjiService = KanjiService;
exports.KanjiService = KanjiService = KanjiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], KanjiService);
//# sourceMappingURL=kanji.service.js.map