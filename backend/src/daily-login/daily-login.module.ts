import { Module } from '@nestjs/common';
import { DailyLoginService } from './daily-login.service';
import { DailyLoginController } from './daily-login.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccountLimitsModule } from '../account-limits/account-limits.module';

@Module({
  imports: [PrismaModule, AccountLimitsModule],
  controllers: [DailyLoginController],
  providers: [DailyLoginService],
  exports: [DailyLoginService],
})
export class DailyLoginModule {}
