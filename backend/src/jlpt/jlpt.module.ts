import { Module } from '@nestjs/common';
import { JLPTController } from './jlpt.controller';
import { JLPTService } from './jlpt.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [JLPTController],
  providers: [JLPTService],
  exports: [JLPTService],
})
export class JLPTModule {}
