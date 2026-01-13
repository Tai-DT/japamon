import { Module, forwardRef } from '@nestjs/common';
import { StudyProgressController } from './study-progress.controller';
import { StudyProgressService } from './study-progress.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { UserJapamonsModule } from '../user-japamons/user-japamons.module';
import { StudyStreakModule } from '../study-streak/study-streak.module';
import { StudyGoalsModule } from '../study-goals/study-goals.module';
import { DailyQuestsModule } from '../daily-quests/daily-quests.module';
import { CultivationModule } from '../cultivation/cultivation.module';
import { ComboModule } from '../combo/combo.module';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    UserJapamonsModule,
    forwardRef(() => StudyStreakModule),
    forwardRef(() => StudyGoalsModule),
    forwardRef(() => DailyQuestsModule),
    forwardRef(() => CultivationModule),
    ComboModule,
  ],
  controllers: [StudyProgressController],
  providers: [StudyProgressService],
  exports: [StudyProgressService],
})
export class StudyProgressModule {}

