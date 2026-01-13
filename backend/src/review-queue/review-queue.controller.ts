import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe, Query } from '@nestjs/common';
import { ReviewQueueService } from './review-queue.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('review-queue')
@UseGuards(JwtAuthGuard)
export class ReviewQueueController {
  constructor(private readonly reviewQueueService: ReviewQueueService) {}

  /**
   * Get review queue
   */
  @Get()
  async getReviewQueue(@Request() req, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 50;
    return this.reviewQueueService.getReviewQueue(req.user.id, limitNum);
  }

  /**
   * Start review session
   */
  @Post('session/start')
  async startReviewSession(@Request() req) {
    return this.reviewQueueService.startReviewSession(req.user.id);
  }

  /**
   * Update review session
   */
  @Post('session/:id/update')
  async updateReviewSession(
    @Param('id', ParseIntPipe) sessionId: number,
    @Body() body: { isCorrect: boolean },
  ) {
    return this.reviewQueueService.updateReviewSession(sessionId, body.isCorrect);
  }

  /**
   * Complete review session
   */
  @Post('session/:id/complete')
  async completeReviewSession(@Param('id', ParseIntPipe) sessionId: number) {
    return this.reviewQueueService.completeReviewSession(sessionId);
  }

  /**
   * Get review session history
   */
  @Get('sessions')
  async getReviewSessionHistory(@Request() req, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 20;
    return this.reviewQueueService.getReviewSessionHistory(req.user.id, limitNum);
  }
}
