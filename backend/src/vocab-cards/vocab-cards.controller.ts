import { Controller, Get, Post, Param, ParseIntPipe, Query, UseGuards, Request } from '@nestjs/common';
import { VocabCardsService } from './vocab-cards.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('vocab-cards')
export class VocabCardsController {
  constructor(private readonly vocabCardsService: VocabCardsService) { }

  @Get()
  findAll(@Query('jlptLevel') jlptLevel?: string, @Query('topic') topic?: string) {
    return this.vocabCardsService.findAll({ jlptLevel, topic });
  }

  @Get('study-queue')
  @UseGuards(JwtAuthGuard)
  getStudyQueue(@Request() req) {
    return this.vocabCardsService.getStudyQueue(req.user.id);
  }

  @Post('seed/:level')
  @UseGuards(JwtAuthGuard)
  async seedLevel(@Request() req: any, @Param('level') level: string) {
    // Check if user is admin
    return this.vocabCardsService.seedData(level);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vocabCardsService.findOne(id);
  }
}




