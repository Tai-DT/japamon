import { Module } from '@nestjs/common';
import { KanjiController } from './kanji.controller';
import { KanjiService } from './kanji.service';
import { KanjiQuizService } from './kanji-quiz.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [KanjiController],
  providers: [KanjiService, KanjiQuizService],
  exports: [KanjiService, KanjiQuizService],
})
export class KanjiModule {}
