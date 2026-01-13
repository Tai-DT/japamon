import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { LevelTestsService } from './level-tests.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('level-tests')
@UseGuards(JwtAuthGuard)
export class LevelTestsController {
  constructor(private readonly levelTestsService: LevelTestsService) {}

  @Post('create')
  async createTest(@Request() req, @Body() body: { level: number }) {
    return this.levelTestsService.createTest(req.user.id, body.level);
  }

  @Post(':id/submit')
  async submitTest(
    @Request() req,
    @Param('id', ParseIntPipe) testId: number,
    @Body() body: { answers: Record<number, string> },
  ) {
    return this.levelTestsService.submitTest(testId, req.user.id, body.answers);
  }

  @Get('my-tests')
  async getMyTests(@Request() req) {
    return this.levelTestsService.getUserTests(req.user.id);
  }
}




