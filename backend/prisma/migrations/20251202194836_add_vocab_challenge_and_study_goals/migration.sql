-- CreateTable
CREATE TABLE "vocab_challenges" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "challenger_id" INTEGER NOT NULL,
    "opponent_id" INTEGER NOT NULL,
    "vocab_card_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "challenger_score" INTEGER,
    "opponent_score" INTEGER,
    "challenger_time" INTEGER,
    "opponent_time" INTEGER,
    "winner_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    CONSTRAINT "vocab_challenges_challenger_id_fkey" FOREIGN KEY ("challenger_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "vocab_challenges_opponent_id_fkey" FOREIGN KEY ("opponent_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "vocab_challenges_vocab_card_id_fkey" FOREIGN KEY ("vocab_card_id") REFERENCES "vocab_cards" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "vocab_challenges_winner_id_fkey" FOREIGN KEY ("winner_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "study_goals" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "target_count" INTEGER NOT NULL,
    "current_count" INTEGER NOT NULL DEFAULT 0,
    "deadline" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    CONSTRAINT "study_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "vocab_challenges_challenger_id_idx" ON "vocab_challenges"("challenger_id");

-- CreateIndex
CREATE INDEX "vocab_challenges_opponent_id_idx" ON "vocab_challenges"("opponent_id");

-- CreateIndex
CREATE INDEX "vocab_challenges_status_idx" ON "vocab_challenges"("status");

-- CreateIndex
CREATE INDEX "vocab_challenges_vocab_card_id_idx" ON "vocab_challenges"("vocab_card_id");

-- CreateIndex
CREATE INDEX "study_goals_user_id_idx" ON "study_goals"("user_id");

-- CreateIndex
CREATE INDEX "study_goals_status_idx" ON "study_goals"("status");
