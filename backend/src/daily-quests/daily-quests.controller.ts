import { Controller, Get, Post, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { DailyQuestsService } from './daily-quests.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('daily-quests')
@UseGuards(JwtAuthGuard)
export class DailyQuestsController {
  constructor(private readonly dailyQuestsService: DailyQuestsService) {}

  /**
   * Get user's daily quests
   */
  @Get()
  async getUserDailyQuests(@Request() req) {
    return this.dailyQuestsService.getUserDailyQuests(req.user.id);
  }

  /**
   * Generate daily quests (if not exists)
   */
  @Post('generate')
  async generateDailyQuests(@Request() req) {
    return this.dailyQuestsService.generateDailyQuests(req.user.id);
  }

  /**
   * Claim quest reward
   */
  @Post(':id/claim')
  async claimQuestReward(@Request() req, @Param('id', ParseIntPipe) questId: number) {
    return this.dailyQuestsService.claimQuestReward(req.user.id, questId);
  }
}
