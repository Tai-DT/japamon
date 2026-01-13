-- CreateTable
CREATE TABLE "daily_quests" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "quest_type" TEXT NOT NULL,
    "target_value" INTEGER NOT NULL,
    "current_value" INTEGER NOT NULL DEFAULT 0,
    "reward_exp" INTEGER NOT NULL DEFAULT 0,
    "reward_gold" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'active',
    "quest_date" DATETIME NOT NULL,
    "completed_at" DATETIME,
    "claimed_at" DATETIME,
    CONSTRAINT "daily_quests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "review_sessions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    "cards_reviewed" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "incorrect_count" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "review_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "study_reminders" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "time" TEXT NOT NULL,
    "days_of_week" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "study_reminders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "vocab_collections" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "vocab_collections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "vocab_collection_items" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "collection_id" INTEGER NOT NULL,
    "vocab_card_id" INTEGER NOT NULL,
    "added_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "vocab_collection_items_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "vocab_collections" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "vocab_collection_items_vocab_card_id_fkey" FOREIGN KEY ("vocab_card_id") REFERENCES "vocab_cards" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "daily_quests_user_id_quest_date_idx" ON "daily_quests"("user_id", "quest_date");

-- CreateIndex
CREATE INDEX "daily_quests_status_idx" ON "daily_quests"("status");

-- CreateIndex
CREATE UNIQUE INDEX "daily_quests_user_id_quest_date_quest_type_key" ON "daily_quests"("user_id", "quest_date", "quest_type");

-- CreateIndex
CREATE INDEX "review_sessions_user_id_started_at_idx" ON "review_sessions"("user_id", "started_at");

-- CreateIndex
CREATE INDEX "study_reminders_user_id_idx" ON "study_reminders"("user_id");

-- CreateIndex
CREATE INDEX "vocab_collections_user_id_idx" ON "vocab_collections"("user_id");

-- CreateIndex
CREATE INDEX "vocab_collections_is_public_idx" ON "vocab_collections"("is_public");

-- CreateIndex
CREATE INDEX "vocab_collection_items_collection_id_idx" ON "vocab_collection_items"("collection_id");

-- CreateIndex
CREATE UNIQUE INDEX "vocab_collection_items_collection_id_vocab_card_id_key" ON "vocab_collection_items"("collection_id", "vocab_card_id");
