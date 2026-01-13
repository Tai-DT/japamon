-- CreateTable
CREATE TABLE "account_limits" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "daily_study_limit" INTEGER NOT NULL DEFAULT 50,
    "daily_battle_limit" INTEGER NOT NULL DEFAULT 5,
    "daily_gacha_limit" INTEGER NOT NULL DEFAULT 1,
    "daily_dungeon_limit" INTEGER NOT NULL DEFAULT 3,
    "daily_study_used" INTEGER NOT NULL DEFAULT 0,
    "daily_battle_used" INTEGER NOT NULL DEFAULT 0,
    "daily_gacha_used" INTEGER NOT NULL DEFAULT 0,
    "daily_dungeon_used" INTEGER NOT NULL DEFAULT 0,
    "is_unlimited" BOOLEAN NOT NULL DEFAULT false,
    "unlocked_at" DATETIME,
    "unlock_reason" TEXT,
    "last_reset_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "account_limits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bot_hunts" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "difficulty" TEXT NOT NULL,
    "element" TEXT NOT NULL,
    "image_url" TEXT,
    "base_hp" INTEGER NOT NULL,
    "base_attack" INTEGER NOT NULL,
    "base_defense" INTEGER NOT NULL DEFAULT 10,
    "min_level" INTEGER NOT NULL DEFAULT 1,
    "min_cultivation" INTEGER NOT NULL DEFAULT 1,
    "vip_only" BOOLEAN NOT NULL DEFAULT true,
    "spawn_chance" REAL NOT NULL DEFAULT 0.1,
    "cooldown_minutes" INTEGER NOT NULL DEFAULT 60,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "rewards" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "bot_hunt_sessions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bot_hunt_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    "player_hp" INTEGER NOT NULL,
    "bot_hp" INTEGER NOT NULL,
    "turns_used" INTEGER NOT NULL DEFAULT 0,
    "damage_dealt" INTEGER NOT NULL DEFAULT 0,
    "damage_taken" INTEGER NOT NULL DEFAULT 0,
    "rewards_received" TEXT,
    CONSTRAINT "bot_hunt_sessions_bot_hunt_id_fkey" FOREIGN KEY ("bot_hunt_id") REFERENCES "bot_hunts" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bot_hunt_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dungeons" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "description_vi" TEXT,
    "image_url" TEXT,
    "difficulty" TEXT NOT NULL,
    "min_level" INTEGER NOT NULL DEFAULT 1,
    "min_cultivation" INTEGER NOT NULL DEFAULT 1,
    "recommended_power" INTEGER NOT NULL DEFAULT 100,
    "total_floors" INTEGER NOT NULL DEFAULT 5,
    "energy_cost" INTEGER NOT NULL DEFAULT 20,
    "time_limit" INTEGER NOT NULL DEFAULT 3600,
    "floor_rewards" TEXT NOT NULL,
    "clear_rewards" TEXT NOT NULL,
    "first_clear_bonus" TEXT,
    "boss_name" TEXT,
    "boss_image_url" TEXT,
    "boss_stats" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "dungeon_runs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dungeon_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "current_floor" INTEGER NOT NULL DEFAULT 1,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    "total_damage_dealt" INTEGER NOT NULL DEFAULT 0,
    "total_damage_taken" INTEGER NOT NULL DEFAULT 0,
    "monsters_killed" INTEGER NOT NULL DEFAULT 0,
    "questions_answered" INTEGER NOT NULL DEFAULT 0,
    "correct_answers" INTEGER NOT NULL DEFAULT 0,
    "items_found" TEXT,
    "rewards_received" TEXT,
    "is_first_clear" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "dungeon_runs_dungeon_id_fkey" FOREIGN KEY ("dungeon_id") REFERENCES "dungeons" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "dungeon_runs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cultivation_realms" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "description" TEXT,
    "description_vi" TEXT,
    "level" INTEGER NOT NULL,
    "sub_levels" INTEGER NOT NULL DEFAULT 4,
    "required_exp" INTEGER NOT NULL,
    "required_level" INTEGER NOT NULL,
    "required_cards" INTEGER NOT NULL DEFAULT 0,
    "exp_multiplier" REAL NOT NULL DEFAULT 1.0,
    "gold_multiplier" REAL NOT NULL DEFAULT 1.0,
    "energy_bonus" INTEGER NOT NULL DEFAULT 0,
    "attack_bonus" REAL NOT NULL DEFAULT 0,
    "defense_bonus" REAL NOT NULL DEFAULT 0,
    "unlocks_features" TEXT,
    "image_url" TEXT,
    "color" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "user_cultivations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "realm_id" INTEGER NOT NULL,
    "sub_level" INTEGER NOT NULL DEFAULT 1,
    "cultivation_exp" INTEGER NOT NULL DEFAULT 0,
    "total_cultivation_exp" INTEGER NOT NULL DEFAULT 0,
    "breakthrough_attempts" INTEGER NOT NULL DEFAULT 0,
    "last_breakthrough" DATETIME,
    "active_technique_id" INTEGER,
    "power_level" INTEGER NOT NULL DEFAULT 100,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "user_cultivations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_cultivations_realm_id_fkey" FOREIGN KEY ("realm_id") REFERENCES "cultivation_realms" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "user_cultivations_active_technique_id_fkey" FOREIGN KEY ("active_technique_id") REFERENCES "cultivation_techniques" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cultivation_techniques" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT NOT NULL,
    "description" TEXT,
    "description_vi" TEXT,
    "type" TEXT NOT NULL,
    "element" TEXT,
    "rarity" TEXT NOT NULL DEFAULT 'common',
    "min_realm_id" INTEGER NOT NULL,
    "required_items" TEXT,
    "base_power" INTEGER NOT NULL DEFAULT 10,
    "cultivation_bonus" REAL NOT NULL DEFAULT 0,
    "effects" TEXT NOT NULL,
    "image_url" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "cultivation_techniques_min_realm_id_fkey" FOREIGN KEY ("min_realm_id") REFERENCES "cultivation_realms" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_techniques" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_cultivation_id" INTEGER NOT NULL,
    "technique_id" INTEGER NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "exp" INTEGER NOT NULL DEFAULT 0,
    "max_level" INTEGER NOT NULL DEFAULT 10,
    "mastery_score" INTEGER NOT NULL DEFAULT 0,
    "times_used" INTEGER NOT NULL DEFAULT 0,
    "learned_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "user_techniques_user_cultivation_id_fkey" FOREIGN KEY ("user_cultivation_id") REFERENCES "user_cultivations" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_techniques_technique_id_fkey" FOREIGN KEY ("technique_id") REFERENCES "cultivation_techniques" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "gacha_banners" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "image_url" TEXT,
    "type" TEXT NOT NULL DEFAULT 'standard',
    "rates" TEXT NOT NULL,
    "item_pool" TEXT NOT NULL,
    "single_pull_cost" INTEGER NOT NULL DEFAULT 100,
    "ten_pull_cost" INTEGER NOT NULL DEFAULT 900,
    "pull_currency" TEXT NOT NULL DEFAULT 'gold',
    "pity_counter" INTEGER NOT NULL DEFAULT 90,
    "soft_pity_start" INTEGER NOT NULL DEFAULT 75,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "start_date" DATETIME,
    "end_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "gacha_pulls" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "banner_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "pull_type" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "results" TEXT NOT NULL,
    "pity_count" INTEGER NOT NULL,
    "was_pity" BOOLEAN NOT NULL DEFAULT false,
    "pulled_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "gacha_pulls_banner_id_fkey" FOREIGN KEY ("banner_id") REFERENCES "gacha_banners" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "gacha_pulls_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "daily_login_rewards" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "day" INTEGER NOT NULL,
    "rewards" TEXT NOT NULL,
    "is_milestone" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "user_daily_logins" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "current_day" INTEGER NOT NULL DEFAULT 1,
    "month_start_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_login_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total_logins" INTEGER NOT NULL DEFAULT 0,
    "consecutive_days" INTEGER NOT NULL DEFAULT 0,
    "claimed_days" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "user_daily_logins_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_combos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "current_combo" INTEGER NOT NULL DEFAULT 0,
    "highest_combo" INTEGER NOT NULL DEFAULT 0,
    "session_started_at" DATETIME,
    "last_correct_at" DATETIME,
    "current_multiplier" REAL NOT NULL DEFAULT 1.0,
    "total_correct_streak" INTEGER NOT NULL DEFAULT 0,
    "combo_breaks" INTEGER NOT NULL DEFAULT 0,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "user_combos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "rankings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "type" TEXT NOT NULL,
    "period" TEXT,
    "rankings" TEXT NOT NULL,
    "calculated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "user_rankings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "overall_score" INTEGER NOT NULL DEFAULT 0,
    "weekly_score" INTEGER NOT NULL DEFAULT 0,
    "monthly_score" INTEGER NOT NULL DEFAULT 0,
    "cultivation_score" INTEGER NOT NULL DEFAULT 0,
    "battle_score" INTEGER NOT NULL DEFAULT 0,
    "overall_rank" INTEGER,
    "weekly_rank" INTEGER,
    "monthly_rank" INTEGER,
    "titles" TEXT NOT NULL DEFAULT '[]',
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "user_rankings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "story_chapters" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "chapter_number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "title_vi" TEXT,
    "description" TEXT,
    "dialogues" TEXT NOT NULL,
    "required_level" INTEGER NOT NULL DEFAULT 1,
    "required_chapter" INTEGER,
    "required_cards" INTEGER NOT NULL DEFAULT 0,
    "rewards" TEXT NOT NULL,
    "vocab_topic" TEXT,
    "vocab_required" INTEGER NOT NULL DEFAULT 0,
    "image_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "user_story_progress" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "chapter_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'locked',
    "current_dialogue" INTEGER NOT NULL DEFAULT 0,
    "choices" TEXT NOT NULL DEFAULT '[]',
    "completed_at" DATETIME,
    "rewards_received" TEXT,
    CONSTRAINT "user_story_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_story_progress_chapter_id_fkey" FOREIGN KEY ("chapter_id") REFERENCES "story_chapters" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tournaments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "format" TEXT NOT NULL DEFAULT 'single_elimination',
    "max_participants" INTEGER NOT NULL DEFAULT 64,
    "min_level" INTEGER NOT NULL DEFAULT 1,
    "min_cultivation" INTEGER NOT NULL DEFAULT 1,
    "entry_fee" INTEGER NOT NULL DEFAULT 0,
    "vip_free_entry" BOOLEAN NOT NULL DEFAULT true,
    "registration_start" DATETIME NOT NULL,
    "registration_end" DATETIME NOT NULL,
    "tournament_start" DATETIME NOT NULL,
    "tournament_end" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'upcoming',
    "prizes" TEXT NOT NULL,
    "bracket" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "tournament_participants" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tournament_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "registered_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "seed" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'active',
    "current_round" INTEGER NOT NULL DEFAULT 1,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "final_rank" INTEGER,
    "prizes_received" TEXT,
    CONSTRAINT "tournament_participants_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournaments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "tournament_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tournament_matches" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tournament_id" INTEGER NOT NULL,
    "round" INTEGER NOT NULL,
    "match_number" INTEGER NOT NULL,
    "player1_id" INTEGER,
    "player2_id" INTEGER,
    "winner_id" INTEGER,
    "player1_score" INTEGER,
    "player2_score" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "scheduled_at" DATETIME,
    "completed_at" DATETIME,
    "battle_id" INTEGER,
    CONSTRAINT "tournament_matches_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournaments" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "referrals" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "referrer_id" INTEGER NOT NULL,
    "referee_id" INTEGER NOT NULL,
    "code_used" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "registered_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "first_study_at" DATETIME,
    "ten_cards_at" DATETIME,
    "vip_purchase_at" DATETIME,
    "referrer_rewards" TEXT,
    "referee_rewards" TEXT,
    CONSTRAINT "referrals_referrer_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "referrals_referee_id_fkey" FOREIGN KEY ("referee_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_referral_codes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "max_usage" INTEGER NOT NULL DEFAULT 100,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "user_referral_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "seasonal_events" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL,
    "quests" TEXT,
    "special_items" TEXT,
    "special_japamons" TEXT,
    "event_currency" TEXT,
    "shop_items" TEXT,
    "banner_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "user_event_progress" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "event_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "event_currency" INTEGER NOT NULL DEFAULT 0,
    "quest_progress" TEXT NOT NULL DEFAULT '{}',
    "completed_quests" TEXT NOT NULL DEFAULT '[]',
    "purchases" TEXT NOT NULL DEFAULT '[]',
    "special_unlocks" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "user_event_progress_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "seasonal_events" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_event_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mystery_boxes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "rarity" TEXT NOT NULL,
    "obtain_method" TEXT NOT NULL,
    "contents" TEXT NOT NULL,
    "guaranteed_items" TEXT,
    "image_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "user_mystery_boxes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "box_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "obtained_from" TEXT NOT NULL,
    "obtained_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "opened" BOOLEAN NOT NULL DEFAULT false,
    "opened_at" DATETIME,
    "rewards" TEXT,
    CONSTRAINT "user_mystery_boxes_box_id_fkey" FOREIGN KEY ("box_id") REFERENCES "mystery_boxes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_mystery_boxes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mini_games" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "settings" TEXT NOT NULL,
    "rewards" TEXT NOT NULL,
    "daily_limit" INTEGER NOT NULL DEFAULT 3,
    "energy_cost" INTEGER NOT NULL DEFAULT 5,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "mini_game_sessions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "game_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "score" INTEGER NOT NULL DEFAULT 0,
    "game_data" TEXT,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    "duration" INTEGER,
    "rewards_received" TEXT,
    CONSTRAINT "mini_game_sessions_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "mini_games" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "mini_game_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "items" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "name_vi" TEXT,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "rarity" TEXT NOT NULL DEFAULT 'common',
    "effects" TEXT,
    "max_stack" INTEGER NOT NULL DEFAULT 99,
    "sell_price" INTEGER NOT NULL DEFAULT 0,
    "buy_price" INTEGER,
    "tradeable" BOOLEAN NOT NULL DEFAULT true,
    "image_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "user_items" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "item_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "is_equipped" BOOLEAN NOT NULL DEFAULT false,
    "equipped_at" DATETIME,
    "obtained_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "user_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "account_limits_user_id_key" ON "account_limits"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "cultivation_realms_name_key" ON "cultivation_realms"("name");

-- CreateIndex
CREATE UNIQUE INDEX "cultivation_realms_level_key" ON "cultivation_realms"("level");

-- CreateIndex
CREATE UNIQUE INDEX "user_cultivations_user_id_key" ON "user_cultivations"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_techniques_user_cultivation_id_technique_id_key" ON "user_techniques"("user_cultivation_id", "technique_id");

-- CreateIndex
CREATE UNIQUE INDEX "daily_login_rewards_day_key" ON "daily_login_rewards"("day");

-- CreateIndex
CREATE UNIQUE INDEX "user_daily_logins_user_id_key" ON "user_daily_logins"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_combos_user_id_key" ON "user_combos"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "rankings_type_period_key" ON "rankings"("type", "period");

-- CreateIndex
CREATE UNIQUE INDEX "user_rankings_user_id_key" ON "user_rankings"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "story_chapters_chapter_number_key" ON "story_chapters"("chapter_number");

-- CreateIndex
CREATE UNIQUE INDEX "user_story_progress_user_id_chapter_id_key" ON "user_story_progress"("user_id", "chapter_id");

-- CreateIndex
CREATE UNIQUE INDEX "tournament_participants_tournament_id_user_id_key" ON "tournament_participants"("tournament_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "referrals_referee_id_key" ON "referrals"("referee_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_referral_codes_user_id_key" ON "user_referral_codes"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_referral_codes_code_key" ON "user_referral_codes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "user_event_progress_event_id_user_id_key" ON "user_event_progress"("event_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_items_user_id_item_id_key" ON "user_items"("user_id", "item_id");
