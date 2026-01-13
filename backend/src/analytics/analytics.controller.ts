import { Controller, Get, Query, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /**
   * Get learning analytics
   */
  @Get('learning')
  async getLearningAnalytics(@Request() req, @Query('days') days?: string) {
    const daysNum = days ? parseInt(days) : 30;
    return this.analyticsService.getLearningAnalytics(req.user.id, daysNum);
  }

  /**
   * Get performance trends
   */
  @Get('trends')
  async getPerformanceTrends(@Request() req, @Query('days') days?: string) {
    const daysNum = days ? parseInt(days) : 30;
    return this.analyticsService.getPerformanceTrends(req.user.id, daysNum);
  }
}
