import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { JapamonsModule } from './japamons/japamons.module';
import { VocabCardsModule } from './vocab-cards/vocab-cards.module';
import { UserJapamonsModule } from './user-japamons/user-japamons.module';
import { StudyProgressModule } from './study-progress/study-progress.module';
import { PaymentsModule } from './payments/payments.module';
import { BattlesModule } from './battles/battles.module';
import { LevelTestsModule } from './level-tests/level-tests.module';
import { BattleRoomsModule } from './battle-rooms/battle-rooms.module';
import { AdminConfigModule } from './admin-config/admin-config.module';
import { FriendsModule } from './friends/friends.module';
import { MessagesModule } from './messages/messages.module';
import { StudyStreakModule } from './study-streak/study-streak.module';
import { StudyRoomsModule } from './study-rooms/study-rooms.module';
import { VocabChallengesModule } from './vocab-challenges/vocab-challenges.module';
import { StudyGoalsModule } from './study-goals/study-goals.module';
import { AchievementsModule } from './achievements/achievements.module';
import { DailyQuestsModule } from './daily-quests/daily-quests.module';
import { ReviewQueueModule } from './review-queue/review-queue.module';
import { VocabCollectionsModule } from './vocab-collections/vocab-collections.module';
import { EnergyModule } from './energy/energy.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { BattleEnvironmentsModule } from './battle-environments/battle-environments.module';
import { PokeapiModule } from './pokeapi/pokeapi.module';
import { JapaneseApiModule } from './japanese-api/japanese-api.module';
import { KanjiModule } from './kanji/kanji.module';
import { GrammarModule } from './grammar/grammar.module';
import { JLPTModule } from './jlpt/jlpt.module';
import { VipModule } from './vip/vip.module';

// New Mega Features Modules
import { AccountLimitsModule } from './account-limits/account-limits.module';
import { CultivationModule } from './cultivation/cultivation.module';
import { BotHuntModule } from './bot-hunt/bot-hunt.module';
import { DungeonsModule } from './dungeons/dungeons.module';
import { GachaModule } from './gacha/gacha.module';
import { DailyLoginModule } from './daily-login/daily-login.module';
import { ComboModule } from './combo/combo.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60, // 60 seconds
      limit: 100, // 100 requests per minute
    }]),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    AdminModule,
    UsersModule,
    JapamonsModule,
    VocabCardsModule,
    UserJapamonsModule,
    StudyProgressModule,
    PaymentsModule,
    BattlesModule,
    LevelTestsModule,
    BattleRoomsModule,
    AdminConfigModule,
    FriendsModule,
    MessagesModule,
    StudyStreakModule,
    StudyRoomsModule,
    VocabChallengesModule,
    StudyGoalsModule,
    AchievementsModule,
    DailyQuestsModule,
    ReviewQueueModule,
    VocabCollectionsModule,
    EnergyModule,
    AnalyticsModule,
    BattleEnvironmentsModule,
    PokeapiModule,
    JapaneseApiModule,
    KanjiModule,
    GrammarModule,
    JLPTModule,
    VipModule,
    // New Mega Features
    AccountLimitsModule,
    CultivationModule,
    BotHuntModule,
    DungeonsModule,
    GachaModule,
    DailyLoginModule,
    ComboModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
