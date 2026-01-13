import { Module } from '@nestjs/common';
import { VocabCollectionsService } from './vocab-collections.service';
import { VocabCollectionsController } from './vocab-collections.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [VocabCollectionsController],
  providers: [VocabCollectionsService],
  exports: [VocabCollectionsService],
})
export class VocabCollectionsModule {}
