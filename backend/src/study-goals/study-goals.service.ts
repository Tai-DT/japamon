import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StudyGoalsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tạo study goal
   */
  async createGoal(userId: number, data: { title: string; description?: string; targetCount: number; deadline?: Date }) {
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

  /**
   * Lấy goals của user
   */
  async getUserGoals(userId: number) {
    const goals = await this.prisma.studyGoal.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return goals;
  }

  /**
   * Update goal progress (called when user studies)
   */
  async updateGoalProgress(userId: number) {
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

  /**
   * Get goal by ID
   */
  async getGoal(goalId: number, userId: number) {
    const goal = await this.prisma.studyGoal.findUnique({
      where: { id: goalId },
    });

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    if (goal.userId !== userId) {
      throw new BadRequestException('You can only view your own goals');
    }

    return goal;
  }

  /**
   * Delete goal
   */
  async deleteGoal(goalId: number, userId: number) {
    const goal = await this.getGoal(goalId, userId);
    await this.prisma.studyGoal.delete({
      where: { id: goalId },
    });
    return { message: 'Goal deleted' };
  }
}
