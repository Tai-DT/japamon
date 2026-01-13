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
import { BotHuntService } from './bot-hunt.service';

@Controller('bot-hunt')
@UseGuards(JwtAuthGuard)
export class BotHuntController {
  constructor(private botHuntService: BotHuntService) { }

  @Get('bots')
  async getAvailableBots(@Request() req) {
    return this.botHuntService.getAvailableBots(req.user.id);
  }

  @Post('start/:botId')
  async startHunt(
    @Request() req,
    @Param('botId', ParseIntPipe) botId: number,
  ) {
    return this.botHuntService.startHunt(req.user.id, botId);
  }

  @Post('attack/:sessionId')
  async attack(
    @Request() req,
    @Param('sessionId', ParseIntPipe) sessionId: number,
    @Body() body: { answer: string; vocabCardId: number },
  ) {
    return this.botHuntService.attack(
      req.user.id,
      sessionId,
      body.answer,
      body.vocabCardId,
    );
  }

  @Post('flee/:sessionId')
  async flee(
    @Request() req,
    @Param('sessionId', ParseIntPipe) sessionId: number,
  ) {
    return this.botHuntService.flee(req.user.id, sessionId);
  }

  @Get('history')
  async getHuntHistory(@Request() req) {
    return this.botHuntService.getHuntHistory(req.user.id);
  }
}
