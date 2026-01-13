import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DailyLoginService } from './daily-login.service';

@Controller('daily-login')
@UseGuards(JwtAuthGuard)
export class DailyLoginController {
  constructor(private dailyLoginService: DailyLoginService) { }

  @Get('status')
  async getLoginStatus(@Request() req) {
    return this.dailyLoginService.getLoginStatus(req.user.id);
  }

  @Post('check')
  async checkLogin(@Request() req) {
    return this.dailyLoginService.checkLogin(req.user.id);
  }

  @Post('claim')
  async claimReward(@Request() req) {
    return this.dailyLoginService.claimReward(req.user.id);
  }

  @Get('rewards')
  async getAllRewards() {
    return this.dailyLoginService.getAllRewards();
  }
}
