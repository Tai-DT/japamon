import { Module } from '@nestjs/common';
import { DungeonsService } from './dungeons.service';
import { DungeonsController } from './dungeons.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccountLimitsModule } from '../account-limits/account-limits.module';

@Module({
  imports: [PrismaModule, AccountLimitsModule],
  controllers: [DungeonsController],
  providers: [DungeonsService],
  exports: [DungeonsService],
})
export class DungeonsModule {}
