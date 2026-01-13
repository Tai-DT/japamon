import { Module, forwardRef } from '@nestjs/common';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { PrismaModule } from '../prisma/prisma.module';
import { DailyQuestsModule } from '../daily-quests/daily-quests.module';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => DailyQuestsModule),
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService],
})
export class MessagesModule {}
