import { Module, forwardRef } from '@nestjs/common';
import { BattlesController } from './battles.controller';
import { BattlesService } from './battles.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UserJapamonsModule } from '../user-japamons/user-japamons.module';
import { UsersModule } from '../users/users.module';
import { BattleEnvironmentsModule } from '../battle-environments/battle-environments.module';
import { KanjiModule } from '../kanji/kanji.module';
import { GrammarModule } from '../grammar/grammar.module';
import { CultivationModule } from '../cultivation/cultivation.module';

@Module({
  imports: [
    PrismaModule,
    UserJapamonsModule,
    UsersModule,
    forwardRef(() => BattleEnvironmentsModule),
    KanjiModule,
    GrammarModule,
    forwardRef(() => CultivationModule),
  ],
  controllers: [BattlesController],
  providers: [BattlesService],
  exports: [BattlesService],
})
export class BattlesModule {}

