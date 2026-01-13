-- CreateTable
CREATE TABLE "tribulation_tests" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_cultivation_id" INTEGER NOT NULL,
    "realm_id" INTEGER NOT NULL,
    "jlpt_level" TEXT NOT NULL,
    "question_count" INTEGER NOT NULL,
    "passing_score" INTEGER NOT NULL,
    "time_limit" INTEGER NOT NULL,
    "questions" TEXT NOT NULL,
    "answers" TEXT,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "score" INTEGER,
    "correct_answers" INTEGER NOT NULL DEFAULT 0,
    "exp_penalty" INTEGER NOT NULL DEFAULT 0,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    "expires_at" DATETIME NOT NULL,
    CONSTRAINT "tribulation_tests_user_cultivation_id_fkey" FOREIGN KEY ("user_cultivation_id") REFERENCES "user_cultivations" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "tribulation_tests_realm_id_fkey" FOREIGN KEY ("realm_id") REFERENCES "cultivation_realms" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_cultivation_realms" (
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
    "tribulation_jlpt_level" TEXT,
    "tribulation_questions" INTEGER NOT NULL DEFAULT 20,
    "tribulation_pass_score" INTEGER NOT NULL DEFAULT 70,
    "tribulation_time_limit" INTEGER NOT NULL DEFAULT 30,
    "tribulation_exp_penalty" REAL NOT NULL DEFAULT 0.2,
    "lifespan_days" INTEGER NOT NULL DEFAULT 30,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_cultivation_realms" ("attack_bonus", "color", "created_at", "defense_bonus", "description", "description_vi", "energy_bonus", "exp_multiplier", "gold_multiplier", "id", "image_url", "level", "name", "name_en", "name_vi", "required_cards", "required_exp", "required_level", "sub_levels", "unlocks_features", "updated_at") SELECT "attack_bonus", "color", "created_at", "defense_bonus", "description", "description_vi", "energy_bonus", "exp_multiplier", "gold_multiplier", "id", "image_url", "level", "name", "name_en", "name_vi", "required_cards", "required_exp", "required_level", "sub_levels", "unlocks_features", "updated_at" FROM "cultivation_realms";
DROP TABLE "cultivation_realms";
ALTER TABLE "new_cultivation_realms" RENAME TO "cultivation_realms";
CREATE UNIQUE INDEX "cultivation_realms_name_key" ON "cultivation_realms"("name");
CREATE UNIQUE INDEX "cultivation_realms_level_key" ON "cultivation_realms"("level");
CREATE TABLE "new_user_cultivations" (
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
    "tribulation_status" TEXT NOT NULL DEFAULT 'none',
    "lifespan_deadline" DATETIME,
    "tribulation_attempts" INTEGER NOT NULL DEFAULT 0,
    "last_tribulation_at" DATETIME,
    "tribulations_failed" INTEGER NOT NULL DEFAULT 0,
    "tribulations_passed" INTEGER NOT NULL DEFAULT 0,
    "total_exp_lost" INTEGER NOT NULL DEFAULT 0,
    "is_account_locked" BOOLEAN NOT NULL DEFAULT false,
    "locked_at" DATETIME,
    "locked_reason" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "user_cultivations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_cultivations_realm_id_fkey" FOREIGN KEY ("realm_id") REFERENCES "cultivation_realms" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "user_cultivations_active_technique_id_fkey" FOREIGN KEY ("active_technique_id") REFERENCES "cultivation_techniques" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_user_cultivations" ("active_technique_id", "breakthrough_attempts", "created_at", "cultivation_exp", "id", "last_breakthrough", "power_level", "realm_id", "sub_level", "total_cultivation_exp", "updated_at", "user_id") SELECT "active_technique_id", "breakthrough_attempts", "created_at", "cultivation_exp", "id", "last_breakthrough", "power_level", "realm_id", "sub_level", "total_cultivation_exp", "updated_at", "user_id" FROM "user_cultivations";
DROP TABLE "user_cultivations";
ALTER TABLE "new_user_cultivations" RENAME TO "user_cultivations";
CREATE UNIQUE INDEX "user_cultivations_user_id_key" ON "user_cultivations"("user_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "tribulation_tests_user_cultivation_id_idx" ON "tribulation_tests"("user_cultivation_id");

-- CreateIndex
CREATE INDEX "tribulation_tests_status_idx" ON "tribulation_tests"("status");
