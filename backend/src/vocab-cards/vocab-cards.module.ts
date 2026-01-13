import { Module } from '@nestjs/common';
import { JapaneseApiModule } from '../japanese-api/japanese-api.module';
import { VocabCardsController } from './vocab-cards.controller';
import { VocabCardsService } from './vocab-cards.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule, JapaneseApiModule],
  controllers: [VocabCardsController],
  providers: [VocabCardsService],
  exports: [VocabCardsService],
})
export class VocabCardsModule { }




