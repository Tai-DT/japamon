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
exports.TribulationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
const REALM_JLPT_MAPPING = {
    1: null,
    2: 'N5',
    3: 'N5',
    4: 'N4',
    5: 'N4',
    6: 'N3',
    7: 'N3',
    8: 'N2',
    9: 'N2',
    10: 'N1',
};
const REALM_LIFESPAN = {
    1: 0,
    2: 30,
    3: 25,
    4: 20,
    5: 15,
    6: 12,
    7: 10,
    8: 7,
    9: 5,
    10: 3,
};
const REALM_EXP_PENALTY = {
    1: 0,
    2: 0.1,
    3: 0.15,
    4: 0.2,
    5: 0.25,
    6: 0.3,
    7: 0.35,
    8: 0.4,
    9: 0.45,
    10: 0.5,
};
let TribulationService = class TribulationService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async checkTribulationRequired(userId) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            return { required: false };
        }
        if (cultivation.subLevel === 4 && cultivation.tribulationStatus === 'none') {
            const nextRealm = await this.prisma.cultivationRealm.findFirst({
                where: { level: cultivation.realm.level + 1 },
            });
            if (!nextRealm) {
                return { required: false, message: 'Already at highest realm' };
            }
            const jlptLevel = REALM_JLPT_MAPPING[nextRealm.level] || 'N5';
            const lifespanDays = REALM_LIFESPAN[nextRealm.level] || 30;
            const deadline = new Date();
            deadline.setDate(deadline.getDate() + lifespanDays);
            return {
                required: true,
                deadline,
                jlptLevel,
                message: `Bạn đã đạt Đỉnh Phong ${cultivation.realm.nameVi}! Phải vượt qua Độ Kiếp ${nextRealm.nameVi} trong ${lifespanDays} ngày.`,
            };
        }
        return { required: false };
    }
    async triggerTribulation(userId) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            throw new common_1.NotFoundException('Cultivation not found');
        }
        if (cultivation.isAccountLocked) {
            throw new common_1.ForbiddenException('Tài khoản đã bị khoá do không vượt qua Độ Kiếp');
        }
        if (cultivation.subLevel !== 4) {
            throw new common_1.BadRequestException('Phải đạt Đỉnh Phong mới có thể Độ Kiếp');
        }
        if (cultivation.tribulationStatus === 'pending') {
            throw new common_1.BadRequestException('Đang chờ Độ Kiếp');
        }
        const nextRealm = await this.prisma.cultivationRealm.findFirst({
            where: { level: cultivation.realm.level + 1 },
        });
        if (!nextRealm) {
            throw new common_1.BadRequestException('Đã đạt cảnh giới cao nhất');
        }
        const lifespanDays = REALM_LIFESPAN[nextRealm.level] || 30;
        const deadline = new Date();
        deadline.setDate(deadline.getDate() + lifespanDays);
        await this.prisma.userCultivation.update({
            where: { userId },
            data: {
                tribulationStatus: 'pending',
                lifespanDeadline: deadline,
            },
        });
        return {
            message: `Độ Kiếp ${nextRealm.nameVi} đã bắt đầu!`,
            deadline,
            lifespanDays,
            jlptLevel: REALM_JLPT_MAPPING[nextRealm.level] || 'N5',
            warning: `Nếu không vượt qua trong ${lifespanDays} ngày, tài khoản sẽ bị khoá!`,
        };
    }
    async startTribulationTest(userId) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            throw new common_1.NotFoundException('Cultivation not found');
        }
        if (cultivation.isAccountLocked) {
            throw new common_1.ForbiddenException('Tài khoản đã bị khoá');
        }
        if (cultivation.tribulationStatus !== 'pending') {
            throw new common_1.BadRequestException('Không có Độ Kiếp đang chờ');
        }
        const existingTest = await this.prisma.tribulationTest.findFirst({
            where: {
                userCultivationId: cultivation.id,
                status: 'in_progress',
            },
        });
        if (existingTest) {
            throw new common_1.BadRequestException('Đang có bài thi Độ Kiếp chưa hoàn thành');
        }
        const nextRealm = await this.prisma.cultivationRealm.findFirst({
            where: { level: cultivation.realm.level + 1 },
        });
        if (!nextRealm) {
            throw new common_1.BadRequestException('Không tìm thấy cảnh giới tiếp theo');
        }
        const jlptLevel = REALM_JLPT_MAPPING[nextRealm.level] || 'N5';
        const questionCount = nextRealm.tribulationQuestions || 20;
        const passingScore = nextRealm.tribulationPassScore || 70;
        const timeLimit = nextRealm.tribulationTimeLimit || 30;
        const questions = await this.generateTribulationQuestions(jlptLevel, questionCount);
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + timeLimit);
        const test = await this.prisma.tribulationTest.create({
            data: {
                userCultivationId: cultivation.id,
                realmId: nextRealm.id,
                jlptLevel,
                questionCount,
                passingScore,
                timeLimit,
                questions: JSON.stringify(questions),
                expiresAt,
            },
            include: { realm: true },
        });
        await this.prisma.userCultivation.update({
            where: { userId },
            data: {
                tribulationStatus: 'in_progress',
                tribulationAttempts: { increment: 1 },
                lastTribulationAt: new Date(),
            },
        });
        return {
            testId: test.id,
            realmName: nextRealm.nameVi,
            jlptLevel,
            questionCount,
            passingScore,
            timeLimit,
            expiresAt,
            questions: questions.map((q) => ({
                id: q.id,
                type: q.type,
                question: q.question,
                options: q.options,
            })),
            warning: 'Trả lời sai sẽ mất kinh nghiệm tu luyện!',
        };
    }
    async generateTribulationQuestions(jlptLevel, count) {
        const vocabCards = await this.prisma.vocabCard.findMany({
            where: { jlptLevel },
            take: Math.ceil(count * 0.7),
        });
        const kanji = await this.prisma.kanji.findMany({
            where: { jlptLevel },
            take: Math.floor(count * 0.3),
        });
        const questions = [];
        let questionId = 1;
        for (const card of vocabCards) {
            if (questions.length >= count)
                break;
            const types = ['meaning', 'kana', 'kanji'];
            const type = types[Math.floor(Math.random() * types.length)];
            let question;
            if (type === 'meaning') {
                const wrongAnswers = await this.prisma.vocabCard.findMany({
                    where: { jlptLevel, id: { not: card.id } },
                    take: 3,
                });
                question = {
                    id: questionId++,
                    type: 'vocab_meaning',
                    question: `「${card.kana}」の意味は？`,
                    questionVi: `Nghĩa của「${card.kana}」là gì?`,
                    options: this.shuffleArray([
                        card.meaning,
                        ...wrongAnswers.map((w) => w.meaning),
                    ]),
                    correctAnswer: card.meaning,
                    vocabCardId: card.id,
                };
            }
            else if (type === 'kana') {
                const wrongAnswers = await this.prisma.vocabCard.findMany({
                    where: { jlptLevel, id: { not: card.id } },
                    take: 3,
                });
                question = {
                    id: questionId++,
                    type: 'vocab_reading',
                    question: `「${card.meaning}」は日本語で？`,
                    questionVi: `"${card.meaning}" trong tiếng Nhật là gì?`,
                    options: this.shuffleArray([
                        card.kana,
                        ...wrongAnswers.map((w) => w.kana),
                    ]),
                    correctAnswer: card.kana,
                    vocabCardId: card.id,
                };
            }
            else if (card.kanji) {
                const wrongAnswers = await this.prisma.vocabCard.findMany({
                    where: { jlptLevel, id: { not: card.id }, kanji: { not: null } },
                    take: 3,
                });
                question = {
                    id: questionId++,
                    type: 'vocab_kanji',
                    question: `「${card.kana}」の漢字は？`,
                    questionVi: `Kanji của「${card.kana}」là gì?`,
                    options: this.shuffleArray([
                        card.kanji,
                        ...wrongAnswers.filter((w) => w.kanji).map((w) => w.kanji),
                    ]),
                    correctAnswer: card.kanji,
                    vocabCardId: card.id,
                };
            }
            if (question) {
                questions.push(question);
            }
        }
        for (const k of kanji) {
            if (questions.length >= count)
                break;
            const wrongAnswers = await this.prisma.kanji.findMany({
                where: { jlptLevel, id: { not: k.id } },
                take: 3,
            });
            questions.push({
                id: questionId++,
                type: 'kanji_meaning',
                question: `「${k.character}」の意味は？`,
                questionVi: `Nghĩa của「${k.character}」là gì?`,
                options: this.shuffleArray([
                    k.meaning,
                    ...wrongAnswers.map((w) => w.meaning),
                ]),
                correctAnswer: k.meaning,
                kanjiId: k.id,
            });
        }
        return this.shuffleArray(questions).slice(0, count);
    }
    async submitAnswer(userId, testId, questionId, answer) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
        });
        if (!cultivation) {
            throw new common_1.NotFoundException('Cultivation not found');
        }
        const test = await this.prisma.tribulationTest.findFirst({
            where: {
                id: testId,
                userCultivationId: cultivation.id,
                status: 'in_progress',
            },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found or already completed');
        }
        if (new Date() > test.expiresAt) {
            await this.failTribulation(userId, testId, 'Hết thời gian làm bài');
            throw new common_1.BadRequestException('Hết thời gian! Độ Kiếp thất bại.');
        }
        const questions = JSON.parse(test.questions);
        const question = questions.find((q) => q.id === questionId);
        if (!question) {
            throw new common_1.BadRequestException('Câu hỏi không tồn tại');
        }
        const isCorrect = answer === question.correctAnswer;
        const answers = test.answers ? JSON.parse(test.answers) : {};
        answers[questionId] = { answer, isCorrect };
        const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;
        await this.prisma.tribulationTest.update({
            where: { id: testId },
            data: {
                answers: JSON.stringify(answers),
                correctAnswers: correctCount,
            },
        });
        return {
            isCorrect,
            correctAnswer: question.correctAnswer,
            currentScore: Math.round((correctCount / test.questionCount) * 100),
            questionsAnswered: Object.keys(answers).length,
            totalQuestions: test.questionCount,
        };
    }
    async completeTribulation(userId, testId) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            throw new common_1.NotFoundException('Cultivation not found');
        }
        const test = await this.prisma.tribulationTest.findFirst({
            where: {
                id: testId,
                userCultivationId: cultivation.id,
                status: 'in_progress',
            },
            include: { realm: true },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found');
        }
        const score = Math.round((test.correctAnswers / test.questionCount) * 100);
        const passed = score >= test.passingScore;
        if (passed) {
            return this.passTribulation(userId, testId, score);
        }
        else {
            return this.failTribulation(userId, testId, `Điểm ${score}% < ${test.passingScore}%`);
        }
    }
    async passTribulation(userId, testId, score) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        const test = await this.prisma.tribulationTest.findUnique({
            where: { id: testId },
            include: { realm: true },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found');
        }
        await this.prisma.tribulationTest.update({
            where: { id: testId },
            data: {
                status: 'passed',
                score,
                completedAt: new Date(),
            },
        });
        await this.prisma.userCultivation.update({
            where: { userId },
            data: {
                realmId: test.realmId,
                subLevel: 1,
                cultivationExp: 0,
                tribulationStatus: 'none',
                lifespanDeadline: null,
                tribulationsPassed: { increment: 1 },
            },
        });
        return {
            success: true,
            message: `🎉 ĐỘ KIẾP THÀNH CÔNG! Chúc mừng bạn đã tiến vào ${test.realm.nameVi}!`,
            score,
            newRealm: test.realm,
            newSubLevel: 'Sơ Kỳ',
        };
    }
    async failTribulation(userId, testId, reason) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            throw new common_1.NotFoundException('Cultivation not found');
        }
        const test = await this.prisma.tribulationTest.findUnique({
            where: { id: testId },
            include: { realm: true },
        });
        if (!test) {
            throw new common_1.NotFoundException('Test not found');
        }
        const penaltyPercent = REALM_EXP_PENALTY[test.realm.level] || 0.2;
        const expLostFromCurrent = Math.floor(cultivation.cultivationExp * penaltyPercent);
        const maxAllowedLoss = Math.floor(cultivation.totalCultivationExp * 0.5);
        const expLost = Math.min(expLostFromCurrent, maxAllowedLoss);
        const newExp = Math.max(0, cultivation.cultivationExp - expLost);
        await this.prisma.tribulationTest.update({
            where: { id: testId },
            data: {
                status: 'failed',
                score: Math.round((test.correctAnswers / test.questionCount) * 100),
                completedAt: new Date(),
                expPenalty: expLost,
            },
        });
        await this.prisma.userCultivation.update({
            where: { userId },
            data: {
                cultivationExp: newExp,
                tribulationStatus: 'pending',
                tribulationsFailed: { increment: 1 },
                totalExpLost: { increment: expLost },
            },
        });
        return {
            success: false,
            message: `⚡ ĐỘ KIẾP THẤT BẠI! ${reason}`,
            expLost,
            penaltyPercent: Math.round(penaltyPercent * 100),
            remainingExp: newExp,
            canRetry: true,
            lifespanRemaining: cultivation.lifespanDeadline
                ? Math.ceil((cultivation.lifespanDeadline.getTime() - Date.now()) /
                    (1000 * 60 * 60 * 24))
                : null,
            warning: 'Hãy tu luyện thêm và thử lại trước khi hết thọ nguyên!',
        };
    }
    async checkUserLifespan(userId) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            return false;
        }
        if (cultivation.tribulationStatus !== 'pending' || !cultivation.lifespanDeadline) {
            return false;
        }
        const now = new Date();
        if (cultivation.lifespanDeadline <= now && !cultivation.isAccountLocked) {
            await this.prisma.userCultivation.update({
                where: { id: cultivation.id },
                data: {
                    isAccountLocked: true,
                    lockedAt: now,
                    lockedReason: `Thọ nguyên đã hết. Không vượt qua Độ Kiếp ${cultivation.realm.nameVi} trong thời hạn.`,
                    tribulationStatus: 'failed',
                },
            });
            return true;
        }
        return false;
    }
    async checkExpiredLifespans() {
        const now = new Date();
        const expiredUsers = await this.prisma.userCultivation.findMany({
            where: {
                tribulationStatus: 'pending',
                lifespanDeadline: { lte: now },
                isAccountLocked: false,
            },
            include: { user: true, realm: true },
        });
        for (const cultivation of expiredUsers) {
            await this.prisma.userCultivation.update({
                where: { id: cultivation.id },
                data: {
                    isAccountLocked: true,
                    lockedAt: now,
                    lockedReason: `Thọ nguyên đã hết. Không vượt qua Độ Kiếp ${cultivation.realm.nameVi} trong thời hạn.`,
                    tribulationStatus: 'failed',
                },
            });
            console.log(`Account locked: User ${cultivation.userId} - Failed tribulation for ${cultivation.realm.nameVi}`);
        }
    }
    async unlockAccount(userId, penalty = 'reset_exp') {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            throw new common_1.NotFoundException('Cultivation not found');
        }
        if (!cultivation.isAccountLocked) {
            throw new common_1.BadRequestException('Account is not locked');
        }
        let updateData = {
            isAccountLocked: false,
            lockedAt: null,
            lockedReason: null,
            tribulationStatus: 'none',
            lifespanDeadline: null,
        };
        let message = '';
        switch (penalty) {
            case 'reset_realm':
                const firstRealm = await this.prisma.cultivationRealm.findFirst({
                    where: { level: 1 },
                });
                if (firstRealm) {
                    updateData.realmId = firstRealm.id;
                }
                updateData.subLevel = 1;
                updateData.cultivationExp = 0;
                updateData.totalCultivationExp = 0;
                message = 'Tài khoản đã được mở khoá. Tu vi đã bị reset về Phàm Nhân.';
                break;
            case 'reset_exp':
                updateData.subLevel = 1;
                updateData.cultivationExp = 0;
                message = 'Tài khoản đã được mở khoá. Kinh nghiệm tu luyện đã bị reset.';
                break;
            case 'none':
                message = 'Tài khoản đã được mở khoá (Admin).';
                break;
        }
        await this.prisma.userCultivation.update({
            where: { userId },
            data: updateData,
        });
        return { success: true, message };
    }
    async getTribulationStatus(userId) {
        const cultivation = await this.prisma.userCultivation.findUnique({
            where: { userId },
            include: { realm: true },
        });
        if (!cultivation) {
            return { status: 'not_cultivating' };
        }
        const nextRealm = await this.prisma.cultivationRealm.findFirst({
            where: { level: cultivation.realm.level + 1 },
        });
        const currentTest = await this.prisma.tribulationTest.findFirst({
            where: {
                userCultivationId: cultivation.id,
                status: 'in_progress',
            },
        });
        const testHistory = await this.prisma.tribulationTest.findMany({
            where: { userCultivationId: cultivation.id },
            include: { realm: true },
            orderBy: { startedAt: 'desc' },
            take: 10,
        });
        return {
            currentRealm: cultivation.realm,
            subLevel: cultivation.subLevel,
            tribulationStatus: cultivation.tribulationStatus,
            isAccountLocked: cultivation.isAccountLocked,
            lockedReason: cultivation.lockedReason,
            lifespanDeadline: cultivation.lifespanDeadline,
            lifespanRemaining: cultivation.lifespanDeadline
                ? Math.max(0, Math.ceil((cultivation.lifespanDeadline.getTime() - Date.now()) /
                    (1000 * 60 * 60 * 24)))
                : null,
            nextRealm,
            currentTest: currentTest
                ? {
                    id: currentTest.id,
                    jlptLevel: currentTest.jlptLevel,
                    questionCount: currentTest.questionCount,
                    passingScore: currentTest.passingScore,
                    expiresAt: currentTest.expiresAt,
                    timeRemaining: Math.max(0, Math.ceil((currentTest.expiresAt.getTime() - Date.now()) / (1000 * 60))),
                }
                : null,
            stats: {
                totalAttempts: cultivation.tribulationAttempts,
                passed: cultivation.tribulationsPassed,
                failed: cultivation.tribulationsFailed,
                totalExpLost: cultivation.totalExpLost,
            },
            history: testHistory.map((t) => ({
                id: t.id,
                realm: t.realm.nameVi,
                status: t.status,
                score: t.score,
                expPenalty: t.expPenalty,
                startedAt: t.startedAt,
                completedAt: t.completedAt,
            })),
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
exports.TribulationService = TribulationService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TribulationService.prototype, "checkExpiredLifespans", null);
exports.TribulationService = TribulationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TribulationService);
//# sourceMappingURL=tribulation.service.js.map