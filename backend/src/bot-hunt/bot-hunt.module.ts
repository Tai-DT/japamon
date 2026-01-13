import { Module } from '@nestjs/common';
import { BotHuntService } from './bot-hunt.service';
import { BotHuntController } from './bot-hunt.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BotHuntController],
  providers: [BotHuntService],
  exports: [BotHuntService],
})
export class BotHuntModule {}
