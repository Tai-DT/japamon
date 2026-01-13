import { Module } from '@nestjs/common';
import { CultivationService } from './cultivation.service';
import { TribulationService } from './tribulation.service';
import { CultivationController } from './cultivation.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CultivationController],
  providers: [CultivationService, TribulationService],
  exports: [CultivationService, TribulationService],
})
export class CultivationModule {}
