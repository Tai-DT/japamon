-- CreateTable
CREATE TABLE "battle_rooms" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "creator_id" INTEGER NOT NULL,
    "japamon_id" INTEGER NOT NULL,
    "room_code" TEXT NOT NULL,
    "battle_type" TEXT NOT NULL,
    "max_players" INTEGER NOT NULL DEFAULT 2,
    "status" TEXT NOT NULL DEFAULT 'waiting',
    "level" INTEGER NOT NULL DEFAULT 1,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "started_at" DATETIME,
    "completed_at" DATETIME,
    CONSTRAINT "battle_rooms_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "battle_rooms_japamon_id_fkey" FOREIGN KEY ("japamon_id") REFERENCES "japamons" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "teams" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "battle_room_id" INTEGER NOT NULL,
    "team_number" INTEGER NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "teams_battle_room_id_fkey" FOREIGN KEY ("battle_room_id") REFERENCES "battle_rooms" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "team_members" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "team_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "user_japamon_id" INTEGER NOT NULL,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "wrong_count" INTEGER NOT NULL DEFAULT 0,
    "total_time" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "team_members_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "team_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "level_tests" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "level" INTEGER NOT NULL,
    "vocab_card_ids" TEXT NOT NULL,
    "user_answers" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "passed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    CONSTRAINT "level_tests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "admin_configs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "updated_at" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_battle_moves" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "battle_id" INTEGER NOT NULL,
    "player_id" INTEGER NOT NULL,
    "move_type" TEXT NOT NULL,
    "damage" INTEGER NOT NULL DEFAULT 0,
    "turn_number" INTEGER NOT NULL,
    "vocab_card_id" INTEGER,
    "is_correct" BOOLEAN,
    "response_time" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "battle_moves_battle_id_fkey" FOREIGN KEY ("battle_id") REFERENCES "battles" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "battle_moves_vocab_card_id_fkey" FOREIGN KEY ("vocab_card_id") REFERENCES "vocab_cards" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_battle_moves" ("battle_id", "created_at", "damage", "id", "move_type", "player_id", "turn_number") SELECT "battle_id", "created_at", "damage", "id", "move_type", "player_id", "turn_number" FROM "battle_moves";
DROP TABLE "battle_moves";
ALTER TABLE "new_battle_moves" RENAME TO "battle_moves";
CREATE TABLE "new_battles" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "player1_id" INTEGER NOT NULL,
    "player2_id" INTEGER,
    "player1_japamon_id" INTEGER NOT NULL,
    "player2_japamon_id" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "winner_id" INTEGER,
    "turn" INTEGER NOT NULL DEFAULT 1,
    "current_player_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "completed_at" DATETIME,
    "battle_room_id" INTEGER,
    CONSTRAINT "battles_player1_id_fkey" FOREIGN KEY ("player1_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "battles_player2_id_fkey" FOREIGN KEY ("player2_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "battles_winner_id_fkey" FOREIGN KEY ("winner_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "battles_player1_japamon_id_fkey" FOREIGN KEY ("player1_japamon_id") REFERENCES "user_japamons" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "battles_player2_japamon_id_fkey" FOREIGN KEY ("player2_japamon_id") REFERENCES "user_japamons" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "battles_battle_room_id_fkey" FOREIGN KEY ("battle_room_id") REFERENCES "battle_rooms" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_battles" ("completed_at", "created_at", "current_player_id", "id", "player1_id", "player1_japamon_id", "player2_id", "player2_japamon_id", "status", "turn", "updated_at", "winner_id") SELECT "completed_at", "created_at", "current_player_id", "id", "player1_id", "player1_japamon_id", "player2_id", "player2_japamon_id", "status", "turn", "updated_at", "winner_id" FROM "battles";
DROP TABLE "battles";
ALTER TABLE "new_battles" RENAME TO "battles";
CREATE TABLE "new_japamons" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "element" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "base_hp" INTEGER NOT NULL,
    "base_attack" INTEGER NOT NULL,
    "evolution_level" INTEGER NOT NULL,
    "unlock_topic" TEXT,
    "unlock_vocab_count" INTEGER NOT NULL DEFAULT 10,
    "level" INTEGER NOT NULL DEFAULT 1,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_japamons" ("base_attack", "base_hp", "created_at", "element", "evolution_level", "id", "image_url", "name", "updated_at") SELECT "base_attack", "base_hp", "created_at", "element", "evolution_level", "id", "image_url", "name", "updated_at" FROM "japamons";
DROP TABLE "japamons";
ALTER TABLE "new_japamons" RENAME TO "japamons";
CREATE TABLE "new_users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "exp" INTEGER NOT NULL DEFAULT 0,
    "gold" INTEGER NOT NULL DEFAULT 0,
    "energy" INTEGER NOT NULL DEFAULT 100,
    "max_energy" INTEGER NOT NULL DEFAULT 100,
    "is_premium" BOOLEAN NOT NULL DEFAULT false,
    "premium_until" DATETIME,
    "stripe_customer_id" TEXT,
    "vip_level" INTEGER NOT NULL DEFAULT 0,
    "pk_access_unlocked" BOOLEAN NOT NULL DEFAULT false,
    "free_pk_attempts" INTEGER NOT NULL DEFAULT 3,
    "level_tests_passed" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "new_users" ("created_at", "email", "energy", "exp", "gold", "id", "is_premium", "level", "max_energy", "password_hash", "premium_until", "stripe_customer_id", "updated_at") SELECT "created_at", "email", "energy", "exp", "gold", "id", "is_premium", "level", "max_energy", "password_hash", "premium_until", "stripe_customer_id", "updated_at" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "battle_rooms_room_code_key" ON "battle_rooms"("room_code");

-- CreateIndex
CREATE UNIQUE INDEX "team_members_team_id_user_id_key" ON "team_members"("team_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "admin_configs_key_key" ON "admin_configs"("key");

-- CreateIndex
CREATE INDEX "vocab_cards_topic_idx" ON "vocab_cards"("topic");

-- CreateIndex
CREATE INDEX "vocab_cards_jlpt_level_idx" ON "vocab_cards"("jlpt_level");
