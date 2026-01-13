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
exports.StudyGoalsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let StudyGoalsService = class StudyGoalsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createGoal(userId, data) {
        const goal = await this.prisma.studyGoal.create({
            data: {
                userId,
                title: data.title,
                description: data.description || null,
                targetCount: data.targetCount,
                currentCount: 0,
                deadline: data.deadline || null,
                status: 'active',
            },
        });
        return goal;
    }
    async getUserGoals(userId) {
        const goals = await this.prisma.studyGoal.findMany({
            where: { userId },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return goals;
    }
    async updateGoalProgress(userId) {
        const activeGoals = await this.prisma.studyGoal.findMany({
            where: {
                userId,
                status: 'active',
            },
        });
        const updates = activeGoals.map(async (goal) => {
            const newCount = goal.currentCount + 1;
            const isCompleted = newCount >= goal.targetCount;
            return this.prisma.studyGoal.update({
                where: { id: goal.id },
                data: {
                    currentCount: newCount,
                    status: isCompleted ? 'completed' : 'active',
                    completedAt: isCompleted ? new Date() : null,
                },
            });
        });
        return Promise.all(updates);
    }
    async getGoal(goalId, userId) {
        const goal = await this.prisma.studyGoal.findUnique({
            where: { id: goalId },
        });
        if (!goal) {
            throw new common_1.NotFoundException('Goal not found');
        }
        if (goal.userId !== userId) {
            throw new common_1.BadRequestException('You can only view your own goals');
        }
        return goal;
    }
    async deleteGoal(goalId, userId) {
        const goal = await this.getGoal(goalId, userId);
        await this.prisma.studyGoal.delete({
            where: { id: goalId },
        });
        return { message: 'Goal deleted' };
    }
};
exports.StudyGoalsService = StudyGoalsService;
exports.StudyGoalsService = StudyGoalsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StudyGoalsService);
//# sourceMappingURL=study-goals.service.js.map