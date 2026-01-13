-- CreateTable
CREATE TABLE "kanji" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "character" TEXT NOT NULL,
    "meaning" TEXT NOT NULL,
    "meaning_vi" TEXT,
    "on_yomi" TEXT,
    "kun_yomi" TEXT,
    "stroke_count" INTEGER NOT NULL,
    "jlpt_level" TEXT NOT NULL,
    "grade" INTEGER,
    "frequency" INTEGER,
    "image_url" TEXT,
    "stroke_order" TEXT,
    "radicals" TEXT,
    "examples" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "vocab_kanji_relations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vocab_card_id" INTEGER NOT NULL,
    "kanji_id" INTEGER NOT NULL,
    "position" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "vocab_kanji_relations_vocab_card_id_fkey" FOREIGN KEY ("vocab_card_id") REFERENCES "vocab_cards" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "vocab_kanji_relations_kanji_id_fkey" FOREIGN KEY ("kanji_id") REFERENCES "kanji" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kanji_study_progress" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "kanji_id" INTEGER NOT NULL,
    "mastery_score" INTEGER NOT NULL DEFAULT 0,
    "next_review_date" DATETIME NOT NULL,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "incorrect_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "kanji_study_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kanji_study_progress_kanji_id_fkey" FOREIGN KEY ("kanji_id") REFERENCES "kanji" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "grammar" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "structure" TEXT NOT NULL,
    "meaning" TEXT NOT NULL,
    "meaning_vi" TEXT,
    "explanation" TEXT,
    "explanation_vi" TEXT,
    "jlpt_level" TEXT NOT NULL,
    "category" TEXT,
    "usage" TEXT,
    "usage_vi" TEXT,
    "examples" TEXT NOT NULL,
    "notes" TEXT,
    "notes_vi" TEXT,
    "image_url" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "grammar_study_progress" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "grammar_id" INTEGER NOT NULL,
    "mastery_score" INTEGER NOT NULL DEFAULT 0,
    "next_review_date" DATETIME NOT NULL,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "incorrect_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "grammar_study_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "grammar_study_progress_grammar_id_fkey" FOREIGN KEY ("grammar_id") REFERENCES "grammar" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "kanji_character_key" ON "kanji"("character");

-- CreateIndex
CREATE INDEX "kanji_jlpt_level_idx" ON "kanji"("jlpt_level");

-- CreateIndex
CREATE INDEX "kanji_grade_idx" ON "kanji"("grade");

-- CreateIndex
CREATE INDEX "vocab_kanji_relations_vocab_card_id_idx" ON "vocab_kanji_relations"("vocab_card_id");

-- CreateIndex
CREATE INDEX "vocab_kanji_relations_kanji_id_idx" ON "vocab_kanji_relations"("kanji_id");

-- CreateIndex
CREATE UNIQUE INDEX "vocab_kanji_relations_vocab_card_id_kanji_id_key" ON "vocab_kanji_relations"("vocab_card_id", "kanji_id");

-- CreateIndex
CREATE UNIQUE INDEX "kanji_study_progress_user_id_kanji_id_key" ON "kanji_study_progress"("user_id", "kanji_id");

-- CreateIndex
CREATE INDEX "grammar_jlpt_level_idx" ON "grammar"("jlpt_level");

-- CreateIndex
CREATE INDEX "grammar_category_idx" ON "grammar"("category");

-- CreateIndex
CREATE UNIQUE INDEX "grammar_study_progress_user_id_grammar_id_key" ON "grammar_study_progress"("user_id", "grammar_id");
