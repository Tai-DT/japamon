import { Controller, Get, Post, Param, ParseIntPipe, Body, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { BattlesService } from './battles.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('battles')
@UseGuards(JwtAuthGuard)
export class BattlesController {
  constructor(private readonly battlesService: BattlesService) {}

  @Post('create')
  async createBattle(
    @Request() req,
    @Body() body: { 
      japamonId: number; 
      battleType: 'vocab' | 'kanji' | 'writing' | 'grammar';
      opponentId: number; 
      opponentJapamonId: number;
    },
  ) {
    if (!body.opponentId || !body.opponentJapamonId) {
      throw new BadRequestException('Opponent and opponent Japamon are required');
    }

    const battle = await this.battlesService.createVocabBattle(
      req.user.id,
      body.japamonId,
      body.battleType || 'vocab',
      body.opponentId,
      body.opponentJapamonId,
    );
    
    return battle;
  }

  @Post(':id/vocab-answer')
  async submitVocabAnswer(
    @Request() req,
    @Param('id', ParseIntPipe) battleId: number,
    @Body() body: { vocabCardId: number; answer: string; responseTime: number },
  ) {
    return this.battlesService.submitVocabAnswer(
      battleId,
      req.user.id,
      body.vocabCardId,
      body.answer,
      body.responseTime,
    );
  }

  @Post(':id/move')
  async makeMove(
    @Request() req,
    @Param('id', ParseIntPipe) battleId: number,
    @Body() body: { moveType: 'attack' | 'defend' | 'special' },
  ) {
    return this.battlesService.makeMove(battleId, req.user.id, body.moveType);
  }

  @Get(':id')
  async getBattle(@Param('id', ParseIntPipe) battleId: number) {
    return this.battlesService.getBattle(battleId);
  }

  @Get('my-battles')
  async getMyBattles(@Request() req) {
    return this.battlesService.getUserBattles(req.user.id);
  }

  @Get('find-opponent')
  async findOpponent(@Request() req) {
    return this.battlesService.findOpponent(req.user.id);
  }
}

