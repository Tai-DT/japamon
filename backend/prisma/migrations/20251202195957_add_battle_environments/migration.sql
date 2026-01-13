-- CreateTable
CREATE TABLE "battle_environments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "description" TEXT,
    "image_url" TEXT,
    "fire_multiplier" REAL NOT NULL DEFAULT 1.0,
    "water_multiplier" REAL NOT NULL DEFAULT 1.0,
    "grass_multiplier" REAL NOT NULL DEFAULT 1.0,
    "electric_multiplier" REAL NOT NULL DEFAULT 1.0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_battles" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "player1_id" INTEGER NOT NULL,
    "player2_id" INTEGER,
    "player1_japamon_id" INTEGER NOT NULL,
    "player2_japamon_id" INTEGER,
    "battle_type" TEXT NOT NULL DEFAULT 'vocab',
    "environment_id" INTEGER,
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
    CONSTRAINT "battles_battle_room_id_fkey" FOREIGN KEY ("battle_room_id") REFERENCES "battle_rooms" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "battles_environment_id_fkey" FOREIGN KEY ("environment_id") REFERENCES "battle_environments" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_battles" ("battle_room_id", "battle_type", "completed_at", "created_at", "current_player_id", "id", "player1_id", "player1_japamon_id", "player2_id", "player2_japamon_id", "status", "turn", "updated_at", "winner_id") SELECT "battle_room_id", "battle_type", "completed_at", "created_at", "current_player_id", "id", "player1_id", "player1_japamon_id", "player2_id", "player2_japamon_id", "status", "turn", "updated_at", "winner_id" FROM "battles";
DROP TABLE "battles";
ALTER TABLE "new_battles" RENAME TO "battles";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "battle_environments_name_key" ON "battle_environments"("name");
