"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const admin_module_1 = require("./admin/admin.module");
const prisma_module_1 = require("./prisma/prisma.module");
const users_module_1 = require("./users/users.module");
const japamons_module_1 = require("./japamons/japamons.module");
const vocab_cards_module_1 = require("./vocab-cards/vocab-cards.module");
const user_japamons_module_1 = require("./user-japamons/user-japamons.module");
const study_progress_module_1 = require("./study-progress/study-progress.module");
const payments_module_1 = require("./payments/payments.module");
const battles_module_1 = require("./battles/battles.module");
const level_tests_module_1 = require("./level-tests/level-tests.module");
const battle_rooms_module_1 = require("./battle-rooms/battle-rooms.module");
const admin_config_module_1 = require("./admin-config/admin-config.module");
const friends_module_1 = require("./friends/friends.module");
const messages_module_1 = require("./messages/messages.module");
const study_streak_module_1 = require("./study-streak/study-streak.module");
const study_rooms_module_1 = require("./study-rooms/study-rooms.module");
const vocab_challenges_module_1 = require("./vocab-challenges/vocab-challenges.module");
const study_goals_module_1 = require("./study-goals/study-goals.module");
const achievements_module_1 = require("./achievements/achievements.module");
const daily_quests_module_1 = require("./daily-quests/daily-quests.module");
const review_queue_module_1 = require("./review-queue/review-queue.module");
const vocab_collections_module_1 = require("./vocab-collections/vocab-collections.module");
const energy_module_1 = require("./energy/energy.module");
const analytics_module_1 = require("./analytics/analytics.module");
const battle_environments_module_1 = require("./battle-environments/battle-environments.module");
const pokeapi_module_1 = require("./pokeapi/pokeapi.module");
const japanese_api_module_1 = require("./japanese-api/japanese-api.module");
const kanji_module_1 = require("./kanji/kanji.module");
const grammar_module_1 = require("./grammar/grammar.module");
const jlpt_module_1 = require("./jlpt/jlpt.module");
const vip_module_1 = require("./vip/vip.module");
const account_limits_module_1 = require("./account-limits/account-limits.module");
const cultivation_module_1 = require("./cultivation/cultivation.module");
const bot_hunt_module_1 = require("./bot-hunt/bot-hunt.module");
const dungeons_module_1 = require("./dungeons/dungeons.module");
const gacha_module_1 = require("./gacha/gacha.module");
const daily_login_module_1 = require("./daily-login/daily-login.module");
const combo_module_1 = require("./combo/combo.module");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: 60,
                    limit: 100,
                }]),
            schedule_1.ScheduleModule.forRoot(),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            users_module_1.UsersModule,
            japamons_module_1.JapamonsModule,
            vocab_cards_module_1.VocabCardsModule,
            user_japamons_module_1.UserJapamonsModule,
            study_progress_module_1.StudyProgressModule,
            payments_module_1.PaymentsModule,
            battles_module_1.BattlesModule,
            level_tests_module_1.LevelTestsModule,
            battle_rooms_module_1.BattleRoomsModule,
            admin_config_module_1.AdminConfigModule,
            friends_module_1.FriendsModule,
            messages_module_1.MessagesModule,
            study_streak_module_1.StudyStreakModule,
            study_rooms_module_1.StudyRoomsModule,
            vocab_challenges_module_1.VocabChallengesModule,
            study_goals_module_1.StudyGoalsModule,
            achievements_module_1.AchievementsModule,
            daily_quests_module_1.DailyQuestsModule,
            review_queue_module_1.ReviewQueueModule,
            vocab_collections_module_1.VocabCollectionsModule,
            energy_module_1.EnergyModule,
            analytics_module_1.AnalyticsModule,
            battle_environments_module_1.BattleEnvironmentsModule,
            pokeapi_module_1.PokeapiModule,
            japanese_api_module_1.JapaneseApiModule,
            kanji_module_1.KanjiModule,
            grammar_module_1.GrammarModule,
            jlpt_module_1.JLPTModule,
            vip_module_1.VipModule,
            account_limits_module_1.AccountLimitsModule,
            cultivation_module_1.CultivationModule,
            bot_hunt_module_1.BotHuntModule,
            dungeons_module_1.DungeonsModule,
            gacha_module_1.GachaModule,
            daily_login_module_1.DailyLoginModule,
            combo_module_1.ComboModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map