import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ComboService } from './combo.service';

@Controller('combo')
@UseGuards(JwtAuthGuard)
export class ComboController {
  constructor(private comboService: ComboService) { }

  @Get('status')
  async getComboStatus(@Request() req) {
    return this.comboService.getComboStatus(req.user.id);
  }

  @Post('record/correct')
  async recordCorrect(@Request() req) {
    return this.comboService.recordCorrect(req.user.id);
  }

  @Post('record/wrong')
  async recordWrong(@Request() req) {
    return this.comboService.recordWrong(req.user.id);
  }

  @Get('leaderboard')
  async getLeaderboard() {
    return this.comboService.getLeaderboard();
  }
}
