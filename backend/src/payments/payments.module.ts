
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PayOSService } from './payos.service';

@Module({
  imports: [PrismaModule],
  providers: [PayOSService],
  exports: [PayOSService],
})
export class PaymentsModule { }
