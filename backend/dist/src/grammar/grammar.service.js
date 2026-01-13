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
var GrammarService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GrammarService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const grammar_lists_1 = require("../japanese-api/grammar-lists");
const constants_1 = require("../common/constants");
const helpers_1 = require("../common/helpers");
let GrammarService = GrammarService_1 = class GrammarService {
    prisma;
    logger = new common_1.Logger(GrammarService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(jlptLevel, category) {
        const where = {};
        if (jlptLevel)
            where.jlptLevel = jlptLevel;
        if (category)
            where.category = category;
        return this.prisma.grammar.findMany({
            where,
            orderBy: [
                { category: 'asc' },
                { structure: 'asc' },
            ],
        });
    }
    async findOne(id) {
        const grammar = await this.prisma.grammar.findUnique({
            where: { id },
        });
        if (!grammar) {
            throw new common_1.NotFoundException(`Grammar with ID ${id} not found`);
        }
        return grammar;
    }
    async findByStructure(structure) {
        const grammar = await this.prisma.grammar.findFirst({
            where: { structure },
        });
        if (!grammar) {
            throw new common_1.NotFoundException(`Grammar structure "${structure}" not found`);
        }
        return grammar;
    }
    async create(data) {
        return this.prisma.grammar.create({
            data,
        });
    }
    async update(id, data) {
        const grammar = await this.findOne(id);
        return this.prisma.grammar.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        const grammar = await this.findOne(id);
        return this.prisma.grammar.delete({
            where: { id },
        });
    }
    async seedN5Grammar() {
        this.logger.log('Starting N5 Grammar seeding...');
        const results = {
            created: 0,
            skipped: 0,
            errors: [],
        };
        for (const grammarData of grammar_lists_1.N5_GRAMMAR_LIST) {
            try {
                const existing = await this.prisma.grammar.findFirst({
                    where: { structure: grammarData.structure },
                });
                if (existing) {
                    results.skipped++;
                    continue;
                }
                const examplesJson = JSON.stringify(grammarData.examples);
                await this.prisma.grammar.create({
                    data: {
                        structure: grammarData.structure,
                        meaning: grammarData.meaning,
                        meaningVi: grammarData.meaningVi,
                        explanation: grammarData.explanation,
                        explanationVi: grammarData.explanationVi,
                        jlptLevel: 'N5',
                        category: grammarData.category,
                        usage: grammarData.usage,
                        usageVi: grammarData.usageVi,
                        examples: examplesJson,
                        notes: grammarData.notes,
                        notesVi: grammarData.notesVi,
                    },
                });
                results.created++;
            }
            catch (error) {
                const errorMsg = `Failed to seed grammar "${grammarData.structure}": ${error.message}`;
                this.logger.error(errorMsg);
                results.errors.push(errorMsg);
            }
        }
        this.logger.log(`N5 Grammar seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);
        return results;
    }
    async seedData(level) {
        const validLevels = ['N5', 'N4'];
        if (!validLevels.includes(level.toUpperCase())) {
            throw new Error(`Invalid JLPT level: ${level}. Supported levels: ${validLevels.join(', ')}`);
        }
        const targetLevel = level.toUpperCase();
        const listToSeed = targetLevel === 'N5' ? grammar_lists_1.N5_GRAMMAR_LIST : grammar_lists_1.N4_GRAMMAR_LIST;
        this.logger.log(`Starting ${targetLevel} Grammar seeding...`);
        const results = {
            created: 0,
            skipped: 0,
            errors: [],
        };
        for (const grammarData of listToSeed) {
            try {
                const existing = await this.prisma.grammar.findFirst({
                    where: { structure: grammarData.structure },
                });
                if (existing) {
                    results.skipped++;
                    continue;
                }
                const examplesJson = JSON.stringify(grammarData.examples);
                await this.prisma.grammar.create({
                    data: {
                        structure: grammarData.structure,
                        meaning: grammarData.meaning,
                        meaningVi: grammarData.meaningVi,
                        explanation: grammarData.explanation,
                        explanationVi: grammarData.explanationVi,
                        jlptLevel: targetLevel,
                        category: grammarData.category,
                        usage: grammarData.usage,
                        usageVi: grammarData.usageVi,
                        examples: examplesJson,
                        notes: grammarData.notes,
                        notesVi: grammarData.notesVi,
                    },
                });
                results.created++;
            }
            catch (error) {
                const errorMsg = `Failed to seed grammar "${grammarData.structure}": ${error.message}`;
                this.logger.error(errorMsg);
                results.errors.push(errorMsg);
            }
        }
        this.logger.log(`${targetLevel} Grammar seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);
        return results;
    }
    async getStudyProgress(userId, grammarId) {
        const where = { userId };
        if (grammarId)
            where.grammarId = grammarId;
        return this.prisma.grammarStudyProgress.findMany({
            where,
            include: {
                grammar: true,
            },
            orderBy: {
                nextReviewDate: 'asc',
            },
        });
    }
    async updateStudyProgress(userId, grammarId, isCorrect) {
        const existing = await this.prisma.grammarStudyProgress.findUnique({
            where: {
                userId_grammarId: {
                    userId,
                    grammarId,
                },
            },
        });
        const now = new Date();
        const masteryScore = existing
            ? (0, helpers_1.clampMasteryScore)(existing.masteryScore + (isCorrect ? constants_1.MASTERY_INCREMENT.GRAMMAR_CORRECT : constants_1.MASTERY_INCREMENT.GRAMMAR_INCORRECT))
            : isCorrect ? constants_1.MASTERY_INCREMENT.GRAMMAR_CORRECT : 0;
        const nextReviewDate = (0, helpers_1.calculateNextReviewDate)(masteryScore);
        if (existing) {
            return this.prisma.grammarStudyProgress.update({
                where: {
                    userId_grammarId: {
                        userId,
                        grammarId,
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
            return this.prisma.grammarStudyProgress.create({
                data: {
                    userId,
                    grammarId,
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
exports.GrammarService = GrammarService;
exports.GrammarService = GrammarService = GrammarService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GrammarService);
//# sourceMappingURL=grammar.service.js.map