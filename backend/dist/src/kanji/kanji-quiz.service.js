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
var KanjiQuizService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KanjiQuizService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const kanji_service_1 = require("./kanji.service");
let KanjiQuizService = KanjiQuizService_1 = class KanjiQuizService {
    prisma;
    kanjiService;
    logger = new common_1.Logger(KanjiQuizService_1.name);
    constructor(prisma, kanjiService) {
        this.prisma = prisma;
        this.kanjiService = kanjiService;
    }
    async generateQuiz(userId, jlptLevel = 'N5', questionCount = 10, questionTypes) {
        const studyProgress = await this.prisma.kanjiStudyProgress.findMany({
            where: { userId },
            include: { kanji: true },
            orderBy: { nextReviewDate: 'asc' },
            take: 50,
        });
        let kanjiList;
        if (studyProgress.length < questionCount) {
            kanjiList = await this.prisma.kanji.findMany({
                where: { jlptLevel },
                take: questionCount * 2,
            });
        }
        else {
            kanjiList = studyProgress.map((sp) => sp.kanji);
        }
        const shuffled = kanjiList.sort(() => Math.random() - 0.5);
        const selectedKanji = shuffled.slice(0, questionCount);
        const types = questionTypes || ['meaning', 'reading', 'character', 'stroke'];
        const questions = [];
        for (let i = 0; i < selectedKanji.length; i++) {
            const kanji = selectedKanji[i];
            const type = types[i % types.length];
            let question;
            switch (type) {
                case 'meaning':
                    question = await this.generateMeaningQuestion(kanji, kanjiList);
                    break;
                case 'reading':
                    question = await this.generateReadingQuestion(kanji, kanjiList);
                    break;
                case 'character':
                    question = await this.generateCharacterQuestion(kanji, kanjiList);
                    break;
                case 'stroke':
                    question = await this.generateStrokeQuestion(kanji, kanjiList);
                    break;
                default:
                    question = await this.generateMeaningQuestion(kanji, kanjiList);
            }
            questions.push(question);
        }
        return questions;
    }
    async generateMeaningQuestion(kanji, allKanji) {
        const wrongKanji = allKanji
            .filter((k) => k.id !== kanji.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [
            { text: kanji.meaningVi || kanji.meaning, isCorrect: true },
            ...wrongKanji.map((k) => ({
                text: k.meaningVi || k.meaning,
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        return {
            id: Date.now() + Math.random(),
            kanjiId: kanji.id,
            type: 'meaning',
            question: `Nghĩa của chữ "${kanji.character}" là gì?`,
            questionVi: `Nghĩa của chữ "${kanji.character}" là gì?`,
            options,
            correctAnswer: kanji.meaningVi || kanji.meaning,
            kanji: {
                character: kanji.character,
                meaning: kanji.meaning,
                meaningVi: kanji.meaningVi,
                onYomi: kanji.onYomi,
                kunYomi: kanji.kunYomi,
                strokeCount: kanji.strokeCount,
            },
        };
    }
    async generateCharacterQuestion(kanji, allKanji) {
        const wrongKanji = allKanji
            .filter((k) => k.id !== kanji.id && k.character)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const options = [
            { text: kanji.character, isCorrect: true },
            ...wrongKanji.map((k) => ({
                text: k.character,
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        return {
            id: Date.now() + Math.random(),
            kanjiId: kanji.id,
            type: 'character',
            question: `Chữ kanji nào có nghĩa là "${kanji.meaningVi || kanji.meaning}"?`,
            questionVi: `Chữ kanji nào có nghĩa là "${kanji.meaningVi || kanji.meaning}"?`,
            options,
            correctAnswer: kanji.character,
            kanji: {
                character: kanji.character,
                meaning: kanji.meaning,
                meaningVi: kanji.meaningVi,
                onYomi: kanji.onYomi,
                kunYomi: kanji.kunYomi,
                strokeCount: kanji.strokeCount,
            },
        };
    }
    async generateReadingQuestion(kanji, allKanji) {
        if (!kanji.onYomi && !kanji.kunYomi) {
            return this.generateMeaningQuestion(kanji, allKanji);
        }
        const readings = [
            ...(kanji.onYomi ? kanji.onYomi.split(',').map((r) => r.trim()) : []),
            ...(kanji.kunYomi ? kanji.kunYomi.split(',').map((r) => r.trim()) : []),
        ];
        if (readings.length === 0) {
            return this.generateMeaningQuestion(kanji, allKanji);
        }
        const correctReading = readings[0];
        const wrongKanji = allKanji
            .filter((k) => k.id !== kanji.id && (k.onYomi || k.kunYomi))
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        const wrongReadings = [];
        wrongKanji.forEach((k) => {
            if (k.onYomi) {
                wrongReadings.push(...k.onYomi.split(',').map((r) => r.trim()));
            }
            if (k.kunYomi) {
                wrongReadings.push(...k.kunYomi.split(',').map((r) => r.trim()));
            }
        });
        const options = [
            { text: correctReading, isCorrect: true },
            ...wrongReadings
                .filter((r) => r !== correctReading)
                .slice(0, 3)
                .map((r) => ({ text: r, isCorrect: false })),
        ].sort(() => Math.random() - 0.5);
        return {
            id: Date.now() + Math.random(),
            kanjiId: kanji.id,
            type: 'reading',
            question: `Cách đọc của chữ "${kanji.character}" là gì?`,
            questionVi: `Cách đọc của chữ "${kanji.character}" là gì?`,
            options,
            correctAnswer: correctReading,
            kanji: {
                character: kanji.character,
                meaning: kanji.meaning,
                meaningVi: kanji.meaningVi,
                onYomi: kanji.onYomi,
                kunYomi: kanji.kunYomi,
                strokeCount: kanji.strokeCount,
            },
        };
    }
    async generateStrokeQuestion(kanji, allKanji) {
        const wrongCounts = [
            kanji.strokeCount - 1,
            kanji.strokeCount + 1,
            kanji.strokeCount + 2,
            kanji.strokeCount - 2,
        ]
            .filter((c) => c > 0 && c !== kanji.strokeCount)
            .slice(0, 3);
        const options = [
            { text: kanji.strokeCount.toString(), isCorrect: true },
            ...wrongCounts.map((c) => ({
                text: c.toString(),
                isCorrect: false,
            })),
        ].sort(() => Math.random() - 0.5);
        return {
            id: Date.now() + Math.random(),
            kanjiId: kanji.id,
            type: 'stroke',
            question: `Chữ "${kanji.character}" có bao nhiêu nét?`,
            questionVi: `Chữ "${kanji.character}" có bao nhiêu nét?`,
            options,
            correctAnswer: kanji.strokeCount.toString(),
            kanji: {
                character: kanji.character,
                meaning: kanji.meaning,
                meaningVi: kanji.meaningVi,
                onYomi: kanji.onYomi,
                kunYomi: kanji.kunYomi,
                strokeCount: kanji.strokeCount,
            },
        };
    }
    async submitAnswer(userId, kanjiId, answer, responseTime) {
        const kanji = await this.prisma.kanji.findUnique({
            where: { id: kanjiId },
        });
        if (!kanji) {
            throw new Error('Kanji not found');
        }
        const normalizedAnswer = answer.trim().toLowerCase();
        const isCorrect = normalizedAnswer === kanji.character.toLowerCase() ||
            normalizedAnswer === (kanji.meaningVi || kanji.meaning).toLowerCase() ||
            (kanji.onYomi &&
                kanji.onYomi
                    .split(',')
                    .some((r) => r.trim().toLowerCase() === normalizedAnswer)) ||
            (kanji.kunYomi &&
                kanji.kunYomi
                    .split(',')
                    .some((r) => r.trim().toLowerCase() === normalizedAnswer)) ||
            normalizedAnswer === kanji.strokeCount.toString();
        await this.kanjiService.updateStudyProgress(userId, kanjiId, isCorrect);
        return {
            isCorrect,
            correctAnswer: kanji.character,
            meaning: kanji.meaningVi || kanji.meaning,
            kanji,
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
};
exports.KanjiQuizService = KanjiQuizService;
exports.KanjiQuizService = KanjiQuizService = KanjiQuizService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        kanji_service_1.KanjiService])
], KanjiQuizService);
//# sourceMappingURL=kanji-quiz.service.js.map