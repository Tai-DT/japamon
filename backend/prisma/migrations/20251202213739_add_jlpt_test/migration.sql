-- CreateTable
CREATE TABLE "jlpt_tests" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "jlpt_level" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "time_limit" INTEGER NOT NULL,
    "questions" TEXT NOT NULL,
    "answers" TEXT,
    "score" INTEGER,
    "total_questions" INTEGER NOT NULL DEFAULT 0,
    "correct_answers" INTEGER NOT NULL DEFAULT 0,
    "passed" BOOLEAN,
    "started_at" DATETIME,
    "completed_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "jlpt_tests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "jlpt_tests_user_id_idx" ON "jlpt_tests"("user_id");

-- CreateIndex
CREATE INDEX "jlpt_tests_jlpt_level_idx" ON "jlpt_tests"("jlpt_level");

-- CreateIndex
CREATE INDEX "jlpt_tests_status_idx" ON "jlpt_tests"("status");

-- CreateIndex
CREATE INDEX "jlpt_tests_created_at_idx" ON "jlpt_tests"("created_at");
