import { Module } from '@nestjs/common';
import { AccountLimitsService } from './account-limits.service';
import { AccountLimitsController } from './account-limits.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AccountLimitsController],
  providers: [AccountLimitsService],
  exports: [AccountLimitsService],
})
export class AccountLimitsModule {}
