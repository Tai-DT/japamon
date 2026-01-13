import { Module } from '@nestjs/common';
import { JapaneseApiService } from './japanese-api.service';
import { JapaneseApiController } from './japanese-api.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [JapaneseApiController],
  providers: [JapaneseApiService],
  exports: [JapaneseApiService],
})
export class JapaneseApiModule {}
