import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { JLPTService } from './jlpt.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('jlpt')
@UseGuards(JwtAuthGuard)
export class JLPTController {
  constructor(private readonly jlptService: JLPTService) {}

  /**
   * Get JLPT test configuration
   */
  @Get('config/:level')
  getConfig(@Param('level') level: string) {
    return this.jlptService.getConfig(level);
  }

  /**
   * Start a new JLPT test
   */
  @Post('start')
  async startTest(
    @Request() req: any,
    @Body() body: { jlptLevel: string },
  ) {
    // ✅ FIX: Validate input
    if (!body.jlptLevel) {
      throw new BadRequestException('jlptLevel is required');
    }
    const userId = req.user.id;
    return this.jlptService.startTest(userId, body.jlptLevel);
  }

  /**
   * Get test by ID
   */
  @Get('test/:id')
  async getTest(
    @Request() req: any,
    @Param('id', ParseIntPipe) testId: number,
  ) {
    const userId = req.user.id;
    return this.jlptService.getTest(testId, userId);
  }

  /**
   * Submit answer for a question
   */
  @Post('test/:id/answer')
  async submitAnswer(
    @Request() req: any,
    @Param('id', ParseIntPipe) testId: number,
    @Body() body: { questionId: string; answer: string },
  ) {
    // ✅ FIX: Validate input
    if (!body.questionId || !body.answer) {
      throw new BadRequestException('questionId and answer are required');
    }
    return this.jlptService.submitAnswer(testId, body.questionId, body.answer);
  }

  /**
   * Complete test
   */
  @Post('test/:id/complete')
  async completeTest(
    @Request() req: any,
    @Param('id', ParseIntPipe) testId: number,
  ) {
    return this.jlptService.completeTest(testId);
  }

  /**
   * Get user's test history
   */
  @Get('history')
  async getUserTests(
    @Request() req: any,
    @Query('jlptLevel') jlptLevel?: string,
  ) {
    const userId = req.user.id;
    return this.jlptService.getUserTests(userId, jlptLevel);
  }

  /**
   * Get test statistics
   */
  @Get('statistics')
  async getStatistics(@Request() req: any) {
    const userId = req.user.id;
    return this.jlptService.getTestStatistics(userId);
  }
}
