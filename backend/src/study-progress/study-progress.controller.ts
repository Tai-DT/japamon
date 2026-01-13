import { Controller, Get, Post, Body, UseGuards, Request, Param, ParseIntPipe } from '@nestjs/common';
import { StudyProgressService } from './study-progress.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('study-progress')
@UseGuards(JwtAuthGuard)
export class StudyProgressController {
  constructor(private readonly studyProgressService: StudyProgressService) {}

  @Get()
  getAllProgress(@Request() req) {
    return this.studyProgressService.getAllProgress(req.user.id);
  }

  @Get(':vocabCardId')
  getProgress(
    @Request() req,
    @Param('vocabCardId', ParseIntPipe) vocabCardId: number,
  ) {
    return this.studyProgressService.getProgress(req.user.id, vocabCardId);
  }

  @Post('complete')
  completeStudy(
    @Request() req,
    @Body() body: { vocabCardId: number; isCorrect: boolean },
  ) {
    return this.studyProgressService.completeStudy(
      req.user.id,
      body.vocabCardId,
      body.isCorrect,
    );
  }
}




