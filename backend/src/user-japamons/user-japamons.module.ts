import { Module } from '@nestjs/common';
import { UserJapamonsController } from './user-japamons.controller';
import { UserJapamonsService } from './user-japamons.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [UserJapamonsController],
  providers: [UserJapamonsService],
  exports: [UserJapamonsService],
})
export class UserJapamonsModule {}




