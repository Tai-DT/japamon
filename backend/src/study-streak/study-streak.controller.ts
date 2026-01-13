import { Controller, Get, UseGuards, Request, Query, ParseIntPipe } from '@nestjs/common';
import { StudyStreakService } from './study-streak.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('study-streak')
@UseGuards(JwtAuthGuard)
export class StudyStreakController {
  constructor(private readonly studyStreakService: StudyStreakService) {}

  /**
   * Lấy streak của user hiện tại
   */
  @Get()
  async getStreak(@Request() req) {
    return this.studyStreakService.getStreak(req.user.id);
  }

  /**
   * Lấy leaderboard streaks
   */
  @Get('leaderboard')
  async getLeaderboard(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.studyStreakService.getStreakLeaderboard(limitNum);
  }
}
