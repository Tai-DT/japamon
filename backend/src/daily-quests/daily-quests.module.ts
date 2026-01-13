import { Module } from '@nestjs/common';
import { DailyQuestsService } from './daily-quests.service';
import { DailyQuestsController } from './daily-quests.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [PrismaModule, UsersModule],
  controllers: [DailyQuestsController],
  providers: [DailyQuestsService],
  exports: [DailyQuestsService],
})
export class DailyQuestsModule {}
