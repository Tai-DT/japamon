import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('achievements')
@UseGuards(JwtAuthGuard)
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  /**
   * Lấy achievements của user
   */
  @Get()
  async getUserAchievements(@Request() req) {
    return this.achievementsService.getUserAchievements(req.user.id);
  }

  /**
   * Check và unlock achievements
   */
  @Get('check')
  async checkAchievements(@Request() req) {
    return this.achievementsService.checkAchievements(req.user.id);
  }
}
