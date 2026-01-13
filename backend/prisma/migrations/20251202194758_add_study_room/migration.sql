-- CreateTable
CREATE TABLE "study_rooms" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "creator_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "topic" TEXT,
    "jlpt_level" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "study_rooms_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "study_room_participants" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "study_room_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "cards_studied" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "joined_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "study_room_participants_study_room_id_fkey" FOREIGN KEY ("study_room_id") REFERENCES "study_rooms" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "study_room_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "study_sessions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "study_room_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "vocab_card_id" INTEGER NOT NULL,
    "is_correct" BOOLEAN NOT NULL,
    "response_time" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "study_sessions_study_room_id_fkey" FOREIGN KEY ("study_room_id") REFERENCES "study_rooms" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "study_sessions_vocab_card_id_fkey" FOREIGN KEY ("vocab_card_id") REFERENCES "vocab_cards" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "study_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "study_rooms_creator_id_idx" ON "study_rooms"("creator_id");

-- CreateIndex
CREATE INDEX "study_rooms_status_idx" ON "study_rooms"("status");

-- CreateIndex
CREATE INDEX "study_room_participants_study_room_id_idx" ON "study_room_participants"("study_room_id");

-- CreateIndex
CREATE INDEX "study_room_participants_user_id_idx" ON "study_room_participants"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "study_room_participants_study_room_id_user_id_key" ON "study_room_participants"("study_room_id", "user_id");

-- CreateIndex
CREATE INDEX "study_sessions_study_room_id_idx" ON "study_sessions"("study_room_id");

-- CreateIndex
CREATE INDEX "study_sessions_user_id_idx" ON "study_sessions"("user_id");

-- CreateIndex
CREATE INDEX "study_sessions_created_at_idx" ON "study_sessions"("created_at");
