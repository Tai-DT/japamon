-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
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
    "is_vip" BOOLEAN NOT NULL DEFAULT false,
    "vip_expires_at" DATETIME,
    "vip_plan" TEXT,
    "vip_level" INTEGER NOT NULL DEFAULT 0,
    "pk_access_unlocked" BOOLEAN NOT NULL DEFAULT false,
    "free_pk_attempts" INTEGER NOT NULL DEFAULT 3,
    "level_tests_passed" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "new_users" ("created_at", "email", "energy", "exp", "free_pk_attempts", "gold", "id", "is_premium", "level", "level_tests_passed", "max_energy", "password_hash", "pk_access_unlocked", "premium_until", "stripe_customer_id", "updated_at", "vip_level") SELECT "created_at", "email", "energy", "exp", "free_pk_attempts", "gold", "id", "is_premium", "level", "level_tests_passed", "max_energy", "password_hash", "pk_access_unlocked", "premium_until", "stripe_customer_id", "updated_at", "vip_level" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
