import { Module, forwardRef } from '@nestjs/common';
import { StudyStreakService } from './study-streak.service';
import { StudyStreakController } from './study-streak.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccountLimitsModule } from '../account-limits/account-limits.module';

@Module({
  imports: [PrismaModule, forwardRef(() => AccountLimitsModule)],
  controllers: [StudyStreakController],
  providers: [StudyStreakService],
  exports: [StudyStreakService],
})
export class StudyStreakModule {}
