import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AccountLimitsService } from './account-limits.service';

@Controller('account-limits')
@UseGuards(JwtAuthGuard)
export class AccountLimitsController {
  constructor(private accountLimitsService: AccountLimitsService) { }

  @Get('limits')
  async getLimitsStatus(@Request() req) {
    return this.accountLimitsService.getLimitsStatus(req.user.id);
  }

  @Get('check/study')
  async checkStudyLimit(@Request() req) {
    return this.accountLimitsService.canPerformAction(req.user.id, 'study');
  }

  @Get('check/battle')
  async checkBattleLimit(@Request() req) {
    return this.accountLimitsService.canPerformAction(req.user.id, 'battle');
  }

  @Get('check/gacha')
  async checkGachaLimit(@Request() req) {
    return this.accountLimitsService.canPerformAction(req.user.id, 'gacha');
  }

  @Get('check/dungeon')
  async checkDungeonLimit(@Request() req) {
    return this.accountLimitsService.canPerformAction(req.user.id, 'dungeon');
  }
}
