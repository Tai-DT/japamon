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
var GrammarQuizService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GrammarQuizService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const grammar_service_1 = require("./grammar.service");
let GrammarQuizService = GrammarQuizService_1 = class GrammarQuizService {
    prisma;
    grammarService;
    logger = new common_1.Logger(GrammarQuizService_1.name);
    constructor(prisma, grammarService) {
        this.prisma = prisma;
        this.grammarService = grammarService;
    }
    async generateQuiz(userId, jlptLevel = 'N5', questionCount = 10, questionTypes) {
        const studyProgress = await this.prisma.grammarStudyProgress.findMany({
            where: { userId },
            include: { grammar: true },
            orderBy: { nextReviewDate: 'asc' },
            take: 50,
        });
        let grammarList;
        if (studyProgress.length < questionCount) {
            grammarList = await this.prisma.grammar.findMany({
                where: { jlptLevel },
                take: questionCount * 2,
            });
        }
        else {
            grammarList = studyProgress.map((sp) => sp.grammar);
        }
        const shuffled = grammarList.sort(() => Math.random() - 0.5);
        const selectedGrammar = shuffled.slice(0, questionCount);
        const types = questionTypes || ['structure', 'meaning', 'usage', 'complete'];
        const questions = [];
        for (let i = 0; i < selectedGrammar.length; i++) {
            const grammar = selectedGrammar[i];
            const type = types[i % types.length];
            let question;
            try {
                switch (type) {
                    case 'structure':
                        question = await this.generateStructureQuestion(grammar, grammarList);
                        break;
                    case 'meaning':
                        question = await this.generateMeaningQuestion(grammar, grammarList);
                        break;
                    case 'usage':
                        question = await this.generateUsageQuestion(grammar, grammarList);
                        break;
                    case 'complete':
                        question = await this.generateCompleteQuestion(grammar, grammarList);
                        break;
                    default:
                        question = await this.generateMeaningQuestion(grammar, grammarList);
                }
                questions.push(question);
            }
            catch (error) {
                this.logger.warn(`Failed to generate question for grammar ${grammar.id}: ${error.message}`);
            }
        }
        return questions;
    }
    async generateStructureQuestion(grammar, allGrammar) {
        const wrongGrammar = allGrammar
            .filter((g) => g.id !== grammar.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [
            { text: grammar.structure, isCorrect: true },
            ...wrongGrammar.map((g) => ({
                text: g.structure,
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        const examples = this.parseExamples(grammar.examples);
        return {
            id: Date.now() + Math.random(),
            grammarId: grammar.id,
            type: 'structure',
            question: `Cấu trúc ngữ pháp nào có nghĩa là "${grammar.meaningVi || grammar.meaning}"?`,
            questionVi: `Cấu trúc ngữ pháp nào có nghĩa là "${grammar.meaningVi || grammar.meaning}"?`,
            options,
            correctAnswer: grammar.structure,
            grammar: {
                structure: grammar.structure,
                meaning: grammar.meaning,
                meaningVi: grammar.meaningVi,
                explanation: grammar.explanation,
                explanationVi: grammar.explanationVi,
                examples,
            },
        };
    }
    async generateMeaningQuestion(grammar, allGrammar) {
        const wrongGrammar = allGrammar
            .filter((g) => g.id !== grammar.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [
            { text: grammar.meaningVi || grammar.meaning, isCorrect: true },
            ...wrongGrammar.map((g) => ({
                text: g.meaningVi || g.meaning,
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        const examples = this.parseExamples(grammar.examples);
        return {
            id: Date.now() + Math.random(),
            grammarId: grammar.id,
            type: 'meaning',
            question: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
            questionVi: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
            options,
            correctAnswer: grammar.meaningVi || grammar.meaning,
            grammar: {
                structure: grammar.structure,
                meaning: grammar.meaning,
                meaningVi: grammar.meaningVi,
                explanation: grammar.explanation,
                explanationVi: grammar.explanationVi,
                examples,
            },
        };
    }
    async generateUsageQuestion(grammar, allGrammar) {
        const examples = this.parseExamples(grammar.examples);
        if (examples.length === 0) {
            return this.generateMeaningQuestion(grammar, allGrammar);
        }
        const example = examples[0];
        const incompleteSentence = example.japanese.replace(grammar.structure, '______');
        const wrongGrammar = allGrammar
            .filter((g) => g.id !== grammar.id && g.structure)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [
            { text: grammar.structure, isCorrect: true },
            ...wrongGrammar.map((g) => ({
                text: g.structure,
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        return {
            id: Date.now() + Math.random(),
            grammarId: grammar.id,
            type: 'usage',
            question: `Điền vào chỗ trống: ${incompleteSentence}`,
            questionVi: `Điền vào chỗ trống: ${incompleteSentence}`,
            options,
            correctAnswer: grammar.structure,
            grammar: {
                structure: grammar.structure,
                meaning: grammar.meaning,
                meaningVi: grammar.meaningVi,
                explanation: grammar.explanation,
                explanationVi: grammar.explanationVi,
                examples,
            },
        };
    }
    async generateCompleteQuestion(grammar, allGrammar) {
        const examples = this.parseExamples(grammar.examples);
        if (examples.length === 0) {
            return this.generateMeaningQuestion(grammar, allGrammar);
        }
        const example = examples[0];
        const wrongExamples = allGrammar
            .filter((g) => g.id !== grammar.id)
            .map((g) => this.parseExamples(g.examples))
            .flat()
            .filter((e) => e.japanese)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [
            { text: example.japanese, isCorrect: true },
            ...wrongExamples.map((e) => ({
                text: e.japanese,
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        return {
            id: Date.now() + Math.random(),
            grammarId: grammar.id,
            type: 'complete',
            question: `Câu nào sử dụng đúng cấu trúc "${grammar.structure}"?`,
            questionVi: `Câu nào sử dụng đúng cấu trúc "${grammar.structure}"?`,
            options,
            correctAnswer: example.japanese,
            grammar: {
                structure: grammar.structure,
                meaning: grammar.meaning,
                meaningVi: grammar.meaningVi,
                explanation: grammar.explanation,
                explanationVi: grammar.explanationVi,
                examples,
            },
        };
    }
    async submitAnswer(userId, grammarId, answer, responseTime) {
        const grammar = await this.prisma.grammar.findUnique({
            where: { id: grammarId },
        });
        if (!grammar) {
            throw new Error('Grammar not found');
        }
        const normalizedAnswer = answer.trim().toLowerCase();
        const examples = this.parseExamples(grammar.examples);
        const isCorrect = normalizedAnswer === grammar.structure.toLowerCase() ||
            normalizedAnswer === (grammar.meaningVi || grammar.meaning).toLowerCase() ||
            examples.some((e) => e.japanese.toLowerCase() === normalizedAnswer ||
                (e.meaningVi || e.meaning).toLowerCase() === normalizedAnswer);
        await this.grammarService.updateStudyProgress(userId, grammarId, isCorrect);
        return {
            isCorrect,
            correctAnswer: grammar.structure,
            meaning: grammar.meaningVi || grammar.meaning,
            grammar,
        };
    }
    async getPracticeSession(userId, jlptLevel = 'N5', count = 20) {
        const questions = await this.generateQuiz(userId, jlptLevel, count);
        return {
            sessionId: Date.now(),
            questions,
            totalQuestions: questions.length,
        };
    }
    parseExamples(examplesJson) {
        try {
            if (typeof examplesJson === 'string') {
                return JSON.parse(examplesJson);
            }
            return Array.isArray(examplesJson) ? examplesJson : [];
        }
        catch {
            return [];
        }
    }
};
exports.GrammarQuizService = GrammarQuizService;
exports.GrammarQuizService = GrammarQuizService = GrammarQuizService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        grammar_service_1.GrammarService])
], GrammarQuizService);
//# sourceMappingURL=grammar-quiz.service.js.map