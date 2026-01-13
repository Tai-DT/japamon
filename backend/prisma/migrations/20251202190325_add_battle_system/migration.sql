-- CreateTable
CREATE TABLE "battles" (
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
    CONSTRAINT "battles_player1_id_fkey" FOREIGN KEY ("player1_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "battles_player2_id_fkey" FOREIGN KEY ("player2_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "battles_winner_id_fkey" FOREIGN KEY ("winner_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "battles_player1_japamon_id_fkey" FOREIGN KEY ("player1_japamon_id") REFERENCES "user_japamons" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "battles_player2_japamon_id_fkey" FOREIGN KEY ("player2_japamon_id") REFERENCES "user_japamons" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "battle_moves" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "battle_id" INTEGER NOT NULL,
    "player_id" INTEGER NOT NULL,
    "move_type" TEXT NOT NULL,
    "damage" INTEGER NOT NULL DEFAULT 0,
    "turn_number" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "battle_moves_battle_id_fkey" FOREIGN KEY ("battle_id") REFERENCES "battles" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
