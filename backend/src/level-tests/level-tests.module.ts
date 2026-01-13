import { Module } from '@nestjs/common';
import { LevelTestsController } from './level-tests.controller';
import { LevelTestsService } from './level-tests.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [PrismaModule, UsersModule],
  controllers: [LevelTestsController],
  providers: [LevelTestsService],
  exports: [LevelTestsService],
})
export class LevelTestsModule {}




