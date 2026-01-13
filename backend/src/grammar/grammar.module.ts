import { Module } from '@nestjs/common';
import { GrammarController } from './grammar.controller';
import { GrammarService } from './grammar.service';
import { GrammarQuizService } from './grammar-quiz.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GrammarController],
  providers: [GrammarService, GrammarQuizService],
  exports: [GrammarService, GrammarQuizService],
})
export class GrammarModule {}
