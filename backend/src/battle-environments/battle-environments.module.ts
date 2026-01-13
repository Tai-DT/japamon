import { Module } from '@nestjs/common';
import { BattleEnvironmentsService } from './battle-environments.service';
import { BattleEnvironmentsController } from './battle-environments.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BattleEnvironmentsController],
  providers: [BattleEnvironmentsService],
  exports: [BattleEnvironmentsService],
})
export class BattleEnvironmentsModule {}
