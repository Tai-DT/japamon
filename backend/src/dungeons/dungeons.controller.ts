import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DungeonsService } from './dungeons.service';

@Controller('dungeons')
@UseGuards(JwtAuthGuard)
export class DungeonsController {
  constructor(private dungeonsService: DungeonsService) { }

  @Get()
  async getAvailableDungeons(@Request() req) {
    return this.dungeonsService.getAvailableDungeons(req.user.id);
  }

  @Get('current')
  async getCurrentRun(@Request() req) {
    return this.dungeonsService.getCurrentRun(req.user.id);
  }

  @Post('enter/:dungeonId')
  async enterDungeon(
    @Request() req,
    @Param('dungeonId', ParseIntPipe) dungeonId: number,
  ) {
    return this.dungeonsService.enterDungeon(req.user.id, dungeonId);
  }

  @Post('progress/:runId')
  async progressFloor(
    @Request() req,
    @Param('runId', ParseIntPipe) runId: number,
    @Body() body: { answer: string; vocabCardId: number },
  ) {
    return this.dungeonsService.progressFloor(
      req.user.id,
      runId,
      body.answer,
      body.vocabCardId,
    );
  }

  @Post('abandon/:runId')
  async abandonRun(
    @Request() req,
    @Param('runId', ParseIntPipe) runId: number,
  ) {
    return this.dungeonsService.abandonRun(req.user.id, runId);
  }

  @Get('history')
  async getDungeonHistory(@Request() req) {
    return this.dungeonsService.getDungeonHistory(req.user.id);
  }
}
