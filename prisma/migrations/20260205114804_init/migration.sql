-- CreateTable
CREATE TABLE "Tournament" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "config" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MatchSlot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tournamentId" TEXT NOT NULL,
    "slot" INTEGER NOT NULL,
    "time" TEXT NOT NULL,
    "court1" TEXT NOT NULL,
    "court2" TEXT NOT NULL,
    "resting" TEXT NOT NULL,
    "round" TEXT,
    "balanced" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "MatchSlot_tournamentId_fkey" FOREIGN KEY ("tournamentId") REFERENCES "Tournament" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MatchResult" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tournamentId" TEXT NOT NULL,
    "slot" INTEGER NOT NULL,
    "court" TEXT NOT NULL,
    "player1" TEXT NOT NULL,
    "player2" TEXT NOT NULL,
    "score1" INTEGER NOT NULL,
    "score2" INTEGER NOT NULL,
    "winner" TEXT NOT NULL,
    CONSTRAINT "MatchResult_tournamentId_fkey" FOREIGN KEY ("tournamentId") REFERENCES "Tournament" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Tournament_code_key" ON "Tournament"("code");

-- CreateIndex
CREATE UNIQUE INDEX "MatchSlot_tournamentId_slot_key" ON "MatchSlot"("tournamentId", "slot");

-- CreateIndex
CREATE UNIQUE INDEX "MatchResult_tournamentId_slot_court_key" ON "MatchResult"("tournamentId", "slot", "court");
