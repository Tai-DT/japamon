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
var JLPTService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.JLPTService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const JLPT_CONFIGS = {
    N5: {
        vocabCount: 20,
        kanjiCount: 15,
        grammarCount: 15,
        readingCount: 5,
        timeLimit: 60,
        passingScore: 60,
    },
    N4: {
        vocabCount: 25,
        kanjiCount: 20,
        grammarCount: 20,
        readingCount: 8,
        timeLimit: 90,
        passingScore: 60,
    },
    N3: {
        vocabCount: 30,
        kanjiCount: 25,
        grammarCount: 25,
        readingCount: 10,
        timeLimit: 120,
        passingScore: 60,
    },
    N2: {
        vocabCount: 35,
        kanjiCount: 30,
        grammarCount: 30,
        readingCount: 12,
        timeLimit: 150,
        passingScore: 60,
    },
    N1: {
        vocabCount: 40,
        kanjiCount: 35,
        grammarCount: 35,
        readingCount: 15,
        timeLimit: 180,
        passingScore: 60,
    },
};
let JLPTService = JLPTService_1 = class JLPTService {
    prisma;
    logger = new common_1.Logger(JLPTService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    getConfig(jlptLevel) {
        const config = JLPT_CONFIGS[jlptLevel.toUpperCase()];
        if (!config) {
            throw new common_1.BadRequestException(`Invalid JLPT level: ${jlptLevel}`);
        }
        return config;
    }
    async startTest(userId, jlptLevel) {
        const config = this.getConfig(jlptLevel);
        const activeTest = await this.prisma.jLPTTest.findFirst({
            where: {
                userId,
                status: { in: ['pending', 'in_progress'] },
            },
        });
        if (activeTest) {
            throw new common_1.BadRequestException('You already have an active test. Please complete it first.');
        }
        const questions = await this.generateQuestions(jlptLevel, config);
        const test = await this.prisma.jLPTTest.create({
            data: {
                userId,
                jlptLevel: jlptLevel.toUpperCase(),
                status: 'pending',
                timeLimit: config.timeLimit,
                questions: JSON.stringify(questions),
                totalQuestions: questions.length,
                startedAt: new Date(),
            },
        });
        return {
            ...test,
            questions,
            status: 'in_progress',
        };
    }
    async generateQuestions(jlptLevel, config) {
        const questions = [];
        const vocabQuestions = await this.generateVocabQuestions(jlptLevel, config.vocabCount);
        questions.push(...vocabQuestions);
        const kanjiQuestions = await this.generateKanjiQuestions(jlptLevel, config.kanjiCount);
        questions.push(...kanjiQuestions);
        const grammarQuestions = await this.generateGrammarQuestions(jlptLevel, config.grammarCount);
        questions.push(...grammarQuestions);
        const readingQuestions = await this.generateReadingQuestions(jlptLevel, config.readingCount);
        questions.push(...readingQuestions);
        return questions.sort(() => Math.random() - 0.5);
    }
    async generateVocabQuestions(jlptLevel, count) {
        const vocabCards = await this.prisma.vocabCard.findMany({
            where: { jlptLevel: jlptLevel.toUpperCase() },
            take: count * 3,
        });
        if (vocabCards.length < count) {
            throw new common_1.BadRequestException(`Not enough vocabulary cards for ${jlptLevel}`);
        }
        const shuffled = vocabCards.sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, count);
        const questions = [];
        for (const card of selected) {
            const wrongCards = shuffled
                .filter((c) => c.id !== card.id)
                .slice(0, 3);
            const options = [
                { text: card.meaning, isCorrect: true },
                ...wrongCards.map((c) => ({ text: c.meaning, isCorrect: false })),
            ].sort(() => Math.random() - 0.5);
            questions.push({
                id: `vocab_${card.id}`,
                type: 'vocab',
                question: `Nghĩa của từ "${card.kana}" (${card.romaji}) là gì?`,
                questionVi: `Nghĩa của từ "${card.kana}" (${card.romaji}) là gì?`,
                options,
                correctAnswer: card.meaning,
                data: {
                    vocabCardId: card.id,
                    kanji: card.kanji,
                    kana: card.kana,
                    romaji: card.romaji,
                },
            });
        }
        return questions;
    }
    async generateKanjiQuestions(jlptLevel, count) {
        const kanjiList = await this.prisma.kanji.findMany({
            where: { jlptLevel: jlptLevel.toUpperCase() },
            take: count * 3,
        });
        if (kanjiList.length < count) {
            throw new common_1.BadRequestException(`Not enough kanji for ${jlptLevel}`);
        }
        const shuffled = kanjiList.sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, count);
        const questions = [];
        for (const kanji of selected) {
            const wrongKanji = shuffled
                .filter((k) => k.id !== kanji.id)
                .slice(0, 3);
            const options = [
                { text: kanji.meaningVi || kanji.meaning, isCorrect: true },
                ...wrongKanji.map((k) => ({
                    text: k.meaningVi || k.meaning,
                    isCorrect: false,
                })),
            ].sort(() => Math.random() - 0.5);
            questions.push({
                id: `kanji_${kanji.id}`,
                type: 'kanji',
                question: `Nghĩa của chữ "${kanji.character}" là gì?`,
                questionVi: `Nghĩa của chữ "${kanji.character}" là gì?`,
                options,
                correctAnswer: kanji.meaningVi || kanji.meaning,
                data: {
                    kanjiId: kanji.id,
                    character: kanji.character,
                    onYomi: kanji.onYomi,
                    kunYomi: kanji.kunYomi,
                },
            });
        }
        return questions;
    }
    async generateGrammarQuestions(jlptLevel, count) {
        const grammarList = await this.prisma.grammar.findMany({
            where: { jlptLevel: jlptLevel.toUpperCase() },
            take: count * 3,
        });
        if (grammarList.length < count) {
            throw new common_1.BadRequestException(`Not enough grammar for ${jlptLevel}`);
        }
        const shuffled = grammarList.sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, count);
        const questions = [];
        for (const grammar of selected) {
            try {
                const examples = JSON.parse(grammar.examples || '[]');
                const example = examples[0] || { japanese: grammar.structure };
                const wrongGrammar = shuffled
                    .filter((g) => g.id !== grammar.id)
                    .slice(0, 3);
                const options = [
                    { text: grammar.meaningVi || grammar.meaning, isCorrect: true },
                    ...wrongGrammar.map((g) => ({
                        text: g.meaningVi || g.meaning,
                        isCorrect: false,
                    })),
                ].sort(() => Math.random() - 0.5);
                questions.push({
                    id: `grammar_${grammar.id}`,
                    type: 'grammar',
                    question: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
                    questionVi: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
                    options,
                    correctAnswer: grammar.meaningVi || grammar.meaning,
                    data: {
                        grammarId: grammar.id,
                        structure: grammar.structure,
                        example: example.japanese,
                    },
                });
            }
            catch (error) {
                this.logger.warn(`Failed to parse grammar examples for ${grammar.id}`);
            }
        }
        return questions;
    }
    async generateReadingQuestions(jlptLevel, count) {
        const grammarList = await this.prisma.grammar.findMany({
            where: { jlptLevel: jlptLevel.toUpperCase() },
            take: count * 2,
        });
        const questions = [];
        const shuffled = grammarList.sort(() => Math.random() - 0.5);
        for (let i = 0; i < Math.min(count, shuffled.length); i++) {
            const grammar = shuffled[i];
            try {
                const examples = JSON.parse(grammar.examples || '[]');
                if (examples.length === 0)
                    continue;
                const example = examples[0];
                const passage = example.japanese || grammar.structure;
                const meaning = example.meaningVi || example.meaning || grammar.meaningVi || grammar.meaning;
                const wrongOptions = [
                    'Không có trong đoạn văn',
                    'Ngược lại với ý chính',
                    'Không liên quan',
                ];
                const options = [
                    { text: meaning, isCorrect: true },
                    ...wrongOptions.map((text) => ({ text, isCorrect: false })),
                ].sort(() => Math.random() - 0.5);
                questions.push({
                    id: `reading_${grammar.id}`,
                    type: 'reading',
                    question: `Đọc đoạn văn sau và chọn nghĩa đúng:\n\n${passage}`,
                    questionVi: `Đọc đoạn văn sau và chọn nghĩa đúng:\n\n${passage}`,
                    options,
                    correctAnswer: meaning,
                    data: {
                        passage,
                        grammarId: grammar.id,
                    },
                });
            }
            catch (error) {
                continue;
            }
        }
        return questions;
    }
    async submitAnswer(testId, questionId, answer) {
        const test = await this.prisma.jLPTTest.findUnique({
            where: { id: testId },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found');
        }
        if (test.status !== 'in_progress') {
            throw new common_1.BadRequestException('Test is not in progress');
        }
        const questions = JSON.parse(test.questions);
        const question = questions.find((q) => q.id === questionId);
        if (!question) {
            throw new common_1.NotFoundException('Question not found');
        }
        const isCorrect = this.checkAnswer(question, answer);
        const answers = test.answers ? JSON.parse(test.answers) : {};
        const existingAnswer = answers[questionId];
        const wasCorrect = existingAnswer?.isCorrect;
        answers[questionId] = {
            answer,
            isCorrect,
            submittedAt: new Date().toISOString(),
        };
        let correctAnswersDelta = 0;
        if (wasCorrect === undefined) {
            correctAnswersDelta = isCorrect ? 1 : 0;
        }
        else if (wasCorrect !== isCorrect) {
            correctAnswersDelta = isCorrect ? 1 : -1;
        }
        const updatedTest = await this.prisma.jLPTTest.update({
            where: { id: testId },
            data: {
                answers: JSON.stringify(answers),
                correctAnswers: correctAnswersDelta !== 0
                    ? { increment: correctAnswersDelta }
                    : undefined,
            },
        });
        return {
            isCorrect,
            correctAnswer: question.correctAnswer,
        };
    }
    checkAnswer(question, answer) {
        const normalizedAnswer = answer.trim().toLowerCase();
        const normalizedCorrect = question.correctAnswer.trim().toLowerCase();
        if (normalizedAnswer === normalizedCorrect) {
            return true;
        }
        if (question.options) {
            const selectedOption = question.options.find((opt) => opt.text.trim().toLowerCase() === normalizedAnswer);
            return selectedOption?.isCorrect || false;
        }
        return false;
    }
    async completeTest(testId) {
        const test = await this.prisma.jLPTTest.findUnique({
            where: { id: testId },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found');
        }
        if (test.status === 'completed') {
            return test;
        }
        if (test.startedAt) {
            const elapsedMinutes = (Date.now() - new Date(test.startedAt).getTime()) / 1000 / 60;
            if (elapsedMinutes > test.timeLimit) {
                if (elapsedMinutes > test.timeLimit * 1.1) {
                    await this.prisma.jLPTTest.update({
                        where: { id: testId },
                        data: { status: 'expired' },
                    });
                    throw new common_1.BadRequestException('Test time limit exceeded. Test has expired.');
                }
            }
        }
        const config = this.getConfig(test.jlptLevel);
        const answers = test.answers ? JSON.parse(test.answers) : {};
        const questions = JSON.parse(test.questions);
        let correctCount = 0;
        for (const question of questions) {
            const answerData = answers[question.id];
            if (answerData && answerData.isCorrect) {
                correctCount++;
            }
        }
        const score = Math.round((correctCount / questions.length) * 100);
        const passed = score >= config.passingScore;
        const updatedTest = await this.prisma.jLPTTest.update({
            where: { id: testId },
            data: {
                status: 'completed',
                score,
                correctAnswers: correctCount,
                passed,
                completedAt: new Date(),
            },
        });
        if (passed) {
            await this.prisma.user.update({
                where: { id: test.userId },
                data: {
                    exp: { increment: 200 },
                    gold: { increment: 100 },
                },
            });
        }
        return updatedTest;
    }
    async getTest(testId, userId) {
        const test = await this.prisma.jLPTTest.findUnique({
            where: { id: testId },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found');
        }
        if (test.userId !== userId) {
            throw new common_1.BadRequestException('You do not have access to this test');
        }
        const questions = JSON.parse(test.questions);
        const answers = test.answers ? JSON.parse(test.answers) : {};
        return {
            ...test,
            questions: test.status === 'completed' ? questions : questions.map((q) => ({
                ...q,
                correctAnswer: test.status === 'completed' ? q.correctAnswer : undefined,
            })),
            answers,
        };
    }
    async getUserTests(userId, jlptLevel) {
        const where = { userId };
        if (jlptLevel) {
            where.jlptLevel = jlptLevel.toUpperCase();
        }
        return this.prisma.jLPTTest.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
    }
    async getTestStatistics(userId) {
        const tests = await this.prisma.jLPTTest.findMany({
            where: {
                userId,
                status: 'completed',
            },
        });
        const stats = {
            totalTests: tests.length,
            passedTests: tests.filter((t) => t.passed).length,
            failedTests: tests.filter((t) => t.passed === false).length,
            averageScore: 0,
            byLevel: {},
        };
        if (tests.length > 0) {
            const totalScore = tests.reduce((sum, t) => sum + (t.score || 0), 0);
            stats.averageScore = Math.round(totalScore / tests.length);
        }
        for (const test of tests) {
            if (!stats.byLevel[test.jlptLevel]) {
                stats.byLevel[test.jlptLevel] = {
                    total: 0,
                    passed: 0,
                    failed: 0,
                    averageScore: 0,
                };
            }
            const levelStats = stats.byLevel[test.jlptLevel];
            levelStats.total++;
            if (test.passed) {
                levelStats.passed++;
            }
            else {
                levelStats.failed++;
            }
        }
        for (const level in stats.byLevel) {
            const levelTests = tests.filter((t) => t.jlptLevel === level);
            if (levelTests.length > 0) {
                const totalScore = levelTests.reduce((sum, t) => sum + (t.score || 0), 0);
                stats.byLevel[level].averageScore = Math.round(totalScore / levelTests.length);
            }
        }
        return stats;
    }
};
exports.JLPTService = JLPTService;
exports.JLPTService = JLPTService = JLPTService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JLPTService);
//# sourceMappingURL=jlpt.service.js.map