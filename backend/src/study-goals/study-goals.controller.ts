import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { StudyGoalsService } from './study-goals.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('study-goals')
@UseGuards(JwtAuthGuard)
export class StudyGoalsController {
  constructor(private readonly studyGoalsService: StudyGoalsService) {}

  /**
   * Tạo study goal
   */
  @Post()
  async createGoal(@Request() req, @Body() body: { title: string; description?: string; targetCount: number; deadline?: string }) {
    const deadline = body.deadline ? new Date(body.deadline) : undefined;
    return this.studyGoalsService.createGoal(req.user.id, { ...body, deadline });
  }

  /**
   * Lấy goals của user
   */
  @Get()
  async getUserGoals(@Request() req) {
    return this.studyGoalsService.getUserGoals(req.user.id);
  }

  /**
   * Get goal by ID
   */
  @Get(':id')
  async getGoal(@Request() req, @Param('id', ParseIntPipe) goalId: number) {
    return this.studyGoalsService.getGoal(goalId, req.user.id);
  }

  /**
   * Delete goal
   */
  @Delete(':id')
  async deleteGoal(@Request() req, @Param('id', ParseIntPipe) goalId: number) {
    return this.studyGoalsService.deleteGoal(goalId, req.user.id);
  }
}
