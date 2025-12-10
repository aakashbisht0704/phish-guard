-- CreateTable
CREATE TABLE "EmailAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subject" TEXT,
    "sender" TEXT,
    "rawText" TEXT NOT NULL,
    "phishingScore" REAL NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "suspiciousPhrases" TEXT NOT NULL,
    "similarTemplates" TEXT,
    "metadata" TEXT
);

-- CreateTable
CREATE TABLE "PhishingTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
