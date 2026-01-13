import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { BattleRoomsService } from './battle-rooms.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('battle-rooms')
@UseGuards(JwtAuthGuard)
export class BattleRoomsController {
  constructor(private readonly battleRoomsService: BattleRoomsService) {}

  @Post('create')
  async createRoom(
    @Request() req,
    @Body() body: { japamonId: number; battleType: 'solo' | 'team'; level: number },
  ) {
    return this.battleRoomsService.createRoom(
      req.user.id,
      body.japamonId,
      body.battleType,
      body.level,
    );
  }

  @Post('join')
  async joinRoom(
    @Request() req,
    @Body() body: { roomCode: string; userJapamonId: number; teamNumber?: number },
  ) {
    return this.battleRoomsService.joinRoom(
      req.user.id,
      body.roomCode,
      body.userJapamonId,
      body.teamNumber,
    );
  }

  @Post(':id/start')
  async startBattle(@Request() req, @Param('id', ParseIntPipe) roomId: number) {
    return this.battleRoomsService.startBattle(roomId, req.user.id);
  }

  @Post(':id/answer')
  async submitAnswer(
    @Request() req,
    @Param('id', ParseIntPipe) roomId: number,
    @Body() body: { vocabCardId: number; answer: string; responseTime: number },
  ) {
    return this.battleRoomsService.submitVocabAnswer(
      roomId,
      req.user.id,
      body.vocabCardId,
      body.answer,
      body.responseTime,
    );
  }

  @Post(':id/complete')
  async completeBattle(@Param('id', ParseIntPipe) roomId: number) {
    return this.battleRoomsService.completeBattle(roomId);
  }

  @Get(':id')
  async getRoom(@Param('id', ParseIntPipe) roomId: number) {
    return this.battleRoomsService.getRoom(roomId);
  }

  @Get('code/:code')
  async getRoomByCode(@Param('code') code: string) {
    return this.battleRoomsService.getRoomByCode(code);
  }
}




