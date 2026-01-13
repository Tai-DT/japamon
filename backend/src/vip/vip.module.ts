import { Module } from '@nestjs/common';
import { VipController } from './vip.controller';
import { VipService } from './vip.service';
import { VipPaymentService } from './vip-payment.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ScheduleModule } from '@nestjs/schedule';

import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [PrismaModule, ScheduleModule, PaymentsModule],
  controllers: [VipController],
  providers: [VipService, VipPaymentService],
  exports: [VipService, VipPaymentService],
})
export class VipModule { }
