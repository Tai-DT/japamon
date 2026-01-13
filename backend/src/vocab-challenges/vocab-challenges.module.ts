import { Module } from '@nestjs/common';
import { VocabChallengesService } from './vocab-challenges.service';
import { VocabChallengesController } from './vocab-challenges.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [VocabChallengesController],
  providers: [VocabChallengesService],
  exports: [VocabChallengesService],
})
export class VocabChallengesModule {}
