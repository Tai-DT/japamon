import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { KanjiService } from './kanji.service';
import { KanjiQuizService } from './kanji-quiz.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('kanji')
export class KanjiController {
  constructor(
    private readonly kanjiService: KanjiService,
    private readonly kanjiQuizService: KanjiQuizService,
  ) { }

  @Get()
  async findAll(
    @Query('jlptLevel') jlptLevel?: string,
    @Query('grade') grade?: string,
  ) {
    return this.kanjiService.findAll(
      jlptLevel,
      grade ? parseInt(grade) : undefined,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.kanjiService.findOne(parseInt(id));
  }

  @Get('character/:character')
  async findByCharacter(@Param('character') character: string) {
    return this.kanjiService.findByCharacter(character);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Request() req: any, @Body() data: any) {
    // Check if user is admin (you can add admin check here)
    return this.kanjiService.create(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Request() req: any, @Param('id') id: string, @Body() data: any) {
    // Check if user is admin
    return this.kanjiService.update(parseInt(id), data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Request() req: any, @Param('id') id: string) {
    // Check if user is admin
    return this.kanjiService.delete(parseInt(id));
  }

  @Post('seed/n5')
  @UseGuards(JwtAuthGuard)
  async seedN5(@Request() req: any) {
    // Check if user is admin
    return this.kanjiService.seedN5Kanji();
  }

  @Post('seed/:level')
  @UseGuards(JwtAuthGuard)
  async seedLevel(@Request() req: any, @Param('level') level: string) {
    // Check if user is admin
    return this.kanjiService.seedData(level);
  }

  @Get('progress/:userId')
  async getStudyProgress(
    @Param('userId') userId: string,
    @Query('kanjiId') kanjiId?: string,
  ) {
    return this.kanjiService.getStudyProgress(
      parseInt(userId),
      kanjiId ? parseInt(kanjiId) : undefined,
    );
  }

  @Post('progress')
  @UseGuards(JwtAuthGuard)
  async updateStudyProgress(
    @Request() req: any,
    @Body() body: { kanjiId: number; isCorrect: boolean },
  ) {
    const userId = req.user?.id;
    if (!userId) {
      throw new Error('User not authenticated');
    }

    return this.kanjiService.updateStudyProgress(
      userId,
      body.kanjiId,
      body.isCorrect,
    );
  }

  // Quiz/Practice endpoints
  @Get('quiz/generate')
  @UseGuards(JwtAuthGuard)
  async generateQuiz(
    @Request() req: any,
    @Query('jlptLevel') jlptLevel?: string,
    @Query('count') count?: string,
    @Query('types') types?: string,
  ) {
    const userId = req.user.id;
    const questionTypes = types
      ? (types.split(',') as any[])
      : undefined;

    const questions = await this.kanjiQuizService.generateQuiz(
      userId,
      jlptLevel || 'N5',
      count ? parseInt(count) : 10,
      questionTypes,
    );

    return {
      questions,
      totalQuestions: questions.length,
    };
  }

  @Post('quiz/practice')
  @UseGuards(JwtAuthGuard)
  async getPracticeSession(
    @Request() req: any,
    @Query('jlptLevel') jlptLevel?: string,
    @Query('count') count?: string,
  ) {
    const userId = req.user.id;
    return this.kanjiQuizService.getPracticeSession(
      userId,
      jlptLevel || 'N5',
      count ? parseInt(count) : 20,
    );
  }

  @Post('quiz/submit')
  @UseGuards(JwtAuthGuard)
  async submitQuizAnswer(
    @Request() req: any,
    @Body() body: { kanjiId: number; answer: string; responseTime: number },
  ) {
    const userId = req.user.id;
    return this.kanjiQuizService.submitAnswer(
      userId,
      body.kanjiId,
      body.answer,
      body.responseTime,
    );
  }
}
