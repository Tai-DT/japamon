import { Module } from '@nestjs/common';
import { StudyGoalsService } from './study-goals.service';
import { StudyGoalsController } from './study-goals.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [StudyGoalsController],
  providers: [StudyGoalsService],
  exports: [StudyGoalsService],
})
export class StudyGoalsModule {}
