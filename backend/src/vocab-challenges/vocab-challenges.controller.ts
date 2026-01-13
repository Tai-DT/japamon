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
import { VocabChallengesService } from './vocab-challenges.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('vocab-challenges')
@UseGuards(JwtAuthGuard)
export class VocabChallengesController {
  constructor(private readonly vocabChallengesService: VocabChallengesService) {}

  /**
   * Tạo challenge
   */
  @Post()
  async createChallenge(@Request() req, @Body() body: { opponentId: number; vocabCardId: number }) {
    return this.vocabChallengesService.createChallenge(req.user.id, body);
  }

  /**
   * Lấy challenges của user
   */
  @Get()
  async getUserChallenges(@Request() req) {
    return this.vocabChallengesService.getUserChallenges(req.user.id);
  }

  /**
   * Accept challenge
   */
  @Post(':id/accept')
  async acceptChallenge(@Request() req, @Param('id', ParseIntPipe) challengeId: number) {
    return this.vocabChallengesService.acceptChallenge(req.user.id, challengeId);
  }

  /**
   * Submit answer
   */
  @Post(':id/submit')
  async submitAnswer(
    @Request() req,
    @Param('id', ParseIntPipe) challengeId: number,
    @Body() body: { isCorrect: boolean; responseTime: number },
  ) {
    return this.vocabChallengesService.submitAnswer(req.user.id, challengeId, body);
  }

  /**
   * Get challenge result
   */
  @Get(':id/result')
  async getChallengeResult(@Request() req, @Param('id', ParseIntPipe) challengeId: number) {
    return this.vocabChallengesService.getChallengeResult(challengeId, req.user.id);
  }
}
