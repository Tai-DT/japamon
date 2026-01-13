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
import { GrammarService } from './grammar.service';
import { GrammarQuizService } from './grammar-quiz.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('grammar')
export class GrammarController {
  constructor(
    private readonly grammarService: GrammarService,
    private readonly grammarQuizService: GrammarQuizService,
  ) { }

  @Get()
  async findAll(
    @Query('jlptLevel') jlptLevel?: string,
    @Query('category') category?: string,
  ) {
    return this.grammarService.findAll(jlptLevel, category);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.grammarService.findOne(parseInt(id));
  }

  @Get('structure/:structure')
  async findByStructure(@Param('structure') structure: string) {
    return this.grammarService.findByStructure(structure);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Request() req: any, @Body() data: any) {
    // Check if user is admin (you can add admin check here)
    return this.grammarService.create(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Request() req: any, @Param('id') id: string, @Body() data: any) {
    // Check if user is admin
    return this.grammarService.update(parseInt(id), data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Request() req: any, @Param('id') id: string) {
    // Check if user is admin
    return this.grammarService.delete(parseInt(id));
  }

  @Post('seed/n5')
  @UseGuards(JwtAuthGuard)
  async seedN5(@Request() req: any) {
    // Check if user is admin
    return this.grammarService.seedN5Grammar();
  }

  @Post('seed/:level')
  @UseGuards(JwtAuthGuard)
  async seedLevel(@Request() req: any, @Param('level') level: string) {
    // Check if user is admin
    return this.grammarService.seedData(level);
  }

  @Get('progress/:userId')
  async getStudyProgress(
    @Param('userId') userId: string,
    @Query('grammarId') grammarId?: string,
  ) {
    return this.grammarService.getStudyProgress(
      parseInt(userId),
      grammarId ? parseInt(grammarId) : undefined,
    );
  }

  @Post('progress')
  @UseGuards(JwtAuthGuard)
  async updateStudyProgress(
    @Request() req: any,
    @Body() body: { grammarId: number; isCorrect: boolean },
  ) {
    const userId = req.user?.id;
    if (!userId) {
      throw new Error('User not authenticated');
    }

    return this.grammarService.updateStudyProgress(
      userId,
      body.grammarId,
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

    const questions = await this.grammarQuizService.generateQuiz(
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
    return this.grammarQuizService.getPracticeSession(
      userId,
      jlptLevel || 'N5',
      count ? parseInt(count) : 20,
    );
  }

  @Post('quiz/submit')
  @UseGuards(JwtAuthGuard)
  async submitQuizAnswer(
    @Request() req: any,
    @Body() body: { grammarId: number; answer: string; responseTime: number },
  ) {
    const userId = req.user.id;
    return this.grammarQuizService.submitAnswer(
      userId,
      body.grammarId,
      body.answer,
      body.responseTime,
    );
  }
}
