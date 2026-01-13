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
exports.StudyProgressService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const users_service_1 = require("../users/users.service");
const user_japamons_service_1 = require("../user-japamons/user-japamons.service");
const study_streak_service_1 = require("../study-streak/study-streak.service");
const study_goals_service_1 = require("../study-goals/study-goals.service");
const daily_quests_service_1 = require("../daily-quests/daily-quests.service");
const cultivation_service_1 = require("../cultivation/cultivation.service");
const combo_service_1 = require("../combo/combo.service");
const constants_1 = require("../common/constants");
const helpers_1 = require("../common/helpers");
let StudyProgressService = class StudyProgressService {
    prisma;
    usersService;
    userJapamonsService;
    studyStreakService;
    studyGoalsService;
    dailyQuestsService;
    cultivationService;
    comboService;
    constructor(prisma, usersService, userJapamonsService, studyStreakService, studyGoalsService, dailyQuestsService, cultivationService, comboService) {
        this.prisma = prisma;
        this.usersService = usersService;
        this.userJapamonsService = userJapamonsService;
        this.studyStreakService = studyStreakService;
        this.studyGoalsService = studyGoalsService;
        this.dailyQuestsService = dailyQuestsService;
        this.cultivationService = cultivationService;
        this.comboService = comboService;
    }
    async getProgress(userId, vocabCardId) {
        return this.prisma.studyProgress.findUnique({
            where: {
                userId_vocabCardId: {
                    userId,
                    vocabCardId,
                },
            },
            include: {
                vocabCard: true,
            },
        });
    }
    async getAllProgress(userId) {
        return this.prisma.studyProgress.findMany({
            where: { userId },
            include: {
                vocabCard: true,
            },
            orderBy: { updatedAt: 'desc' },
        });
    }
    async completeStudy(userId, vocabCardId, isCorrect) {
        const vipActive = await (0, helpers_1.isVipActive)(this.prisma, userId);
        const user = await this.usersService.findById(userId);
        const energyCost = isCorrect ? constants_1.ENERGY_COSTS.STUDY_CORRECT : constants_1.ENERGY_COSTS.STUDY_INCORRECT;
        if (!vipActive && user.energy < energyCost) {
            throw new Error('Insufficient energy');
        }
        const result = await this.prisma.$transaction(async (tx) => {
            let progress = await tx.studyProgress.findUnique({
                where: {
                    userId_vocabCardId: {
                        userId,
                        vocabCardId,
                    },
                },
            });
            const now = new Date();
            let masteryScore = 0;
            if (progress) {
                masteryScore = progress.masteryScore;
                if (isCorrect) {
                    masteryScore = (0, helpers_1.clampMasteryScore)(masteryScore + constants_1.MASTERY_INCREMENT.VOCAB_CORRECT);
                }
                else {
                    masteryScore = (0, helpers_1.clampMasteryScore)(masteryScore + constants_1.MASTERY_INCREMENT.VOCAB_INCORRECT);
                }
            }
            else {
                masteryScore = isCorrect ? constants_1.MASTERY_INCREMENT.VOCAB_CORRECT : 0;
            }
            const nextReviewDate = (0, helpers_1.calculateNextReviewDate)(masteryScore);
            progress = await tx.studyProgress.upsert({
                where: {
                    userId_vocabCardId: {
                        userId,
                        vocabCardId,
                    },
                },
                update: {
                    masteryScore,
                    nextReviewDate,
                    reviewCount: { increment: 1 },
                    correctCount: isCorrect ? { increment: 1 } : undefined,
                    incorrectCount: !isCorrect ? { increment: 1 } : undefined,
                },
                create: {
                    userId,
                    vocabCardId,
                    masteryScore,
                    nextReviewDate,
                    reviewCount: 1,
                    correctCount: isCorrect ? 1 : 0,
                    incorrectCount: isCorrect ? 0 : 1,
                },
                include: {
                    vocabCard: true,
                },
            });
            let comboMultiplier = 1.0;
            if (isCorrect) {
                const comboResult = await this.comboService.recordCorrect(userId);
                comboMultiplier = comboResult.currentMultiplier || 1.0;
            }
            else {
                await this.comboService.recordWrong(userId);
            }
            const baseExp = isCorrect ? constants_1.STUDY_REWARDS.EXP_CORRECT : constants_1.STUDY_REWARDS.EXP_INCORRECT;
            const baseGold = isCorrect ? constants_1.STUDY_REWARDS.GOLD_CORRECT : constants_1.STUDY_REWARDS.GOLD_INCORRECT;
            const rewards = {
                exp: Math.floor(baseExp * comboMultiplier),
                gold: Math.floor(baseGold * comboMultiplier),
                energy: vipActive ? 0 : -energyCost,
            };
            const updatedUser = await this.usersService.updateGameStats(userId, rewards);
            try {
                await this.cultivationService.addCultivationExp(userId, 1);
            }
            catch (error) {
                console.error('Failed to add cultivation EXP:', error);
            }
            return {
                progress,
                rewards,
                user: updatedUser,
                comboMultiplier,
            };
        });
        let friendshipUpdate = null;
        if (isCorrect) {
            try {
                friendshipUpdate = await this.userJapamonsService.updateFriendship(userId, 1);
            }
            catch (error) {
                console.error('Failed to update friendship:', error);
            }
        }
        try {
            await this.studyStreakService.updateStreak(userId);
        }
        catch (error) {
            console.error('Failed to update streak:', error);
        }
        try {
            await this.studyGoalsService.updateGoalProgress(userId);
        }
        catch (error) {
            console.error('Failed to update goals:', error);
        }
        try {
            await this.dailyQuestsService.updateQuestProgress(userId, 'study_cards', 1);
        }
        catch (error) {
            console.error('Failed to update daily quests:', error);
        }
        return {
            progress: result.progress,
            rewards: result.rewards,
            user: result.user,
            friendshipUpdate,
            levelUp: result.user.level > user.level,
            comboMultiplier: result.comboMultiplier,
        };
    }
};
exports.StudyProgressService = StudyProgressService;
exports.StudyProgressService = StudyProgressService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Inject)((0, common_1.forwardRef)(() => study_streak_service_1.StudyStreakService))),
    __param(4, (0, common_1.Inject)((0, common_1.forwardRef)(() => study_goals_service_1.StudyGoalsService))),
    __param(5, (0, common_1.Inject)((0, common_1.forwardRef)(() => daily_quests_service_1.DailyQuestsService))),
    __param(6, (0, common_1.Inject)((0, common_1.forwardRef)(() => cultivation_service_1.CultivationService))),
    __param(7, (0, common_1.Inject)((0, common_1.forwardRef)(() => combo_service_1.ComboService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        users_service_1.UsersService,
        user_japamons_service_1.UserJapamonsService,
        study_streak_service_1.StudyStreakService,
        study_goals_service_1.StudyGoalsService,
        daily_quests_service_1.DailyQuestsService,
        cultivation_service_1.CultivationService,
        combo_service_1.ComboService])
], StudyProgressService);
//# sourceMappingURL=study-progress.service.js.map