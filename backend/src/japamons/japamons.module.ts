import { Module } from '@nestjs/common';
import { JapamonsController } from './japamons.controller';
import { JapamonsService } from './japamons.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [JapamonsController],
  providers: [JapamonsService],
  exports: [JapamonsService],
})
export class JapamonsModule {}




