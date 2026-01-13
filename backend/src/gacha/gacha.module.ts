import { Module } from '@nestjs/common';
import { GachaService } from './gacha.service';
import { GachaController } from './gacha.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccountLimitsModule } from '../account-limits/account-limits.module';

@Module({
  imports: [PrismaModule, AccountLimitsModule],
  controllers: [GachaController],
  providers: [GachaService],
  exports: [GachaService],
})
export class GachaModule {}
