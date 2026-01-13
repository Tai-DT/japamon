import { Module } from '@nestjs/common';
import { BattleRoomsController } from './battle-rooms.controller';
import { BattleRoomsService } from './battle-rooms.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { UserJapamonsModule } from '../user-japamons/user-japamons.module';

@Module({
  imports: [PrismaModule, UsersModule, UserJapamonsModule],
  controllers: [BattleRoomsController],
  providers: [BattleRoomsService],
  exports: [BattleRoomsService],
})
export class BattleRoomsModule {}




