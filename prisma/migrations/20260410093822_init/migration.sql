-- CreateTable
CREATE TABLE "Scan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "targets" TEXT NOT NULL,
    "ports" TEXT NOT NULL,
    "alerts" TEXT NOT NULL,
    "riskScore" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
