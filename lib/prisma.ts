import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const rawUrl = process.env.DATABASE_URL || "file:./dev.db";
const connectionString = rawUrl.replace("file:", "");
const adapter = new PrismaBetterSqlite3({ url: connectionString });
const prisma = new PrismaClient({
    adapter,
    log: ["query", "info", "warn", "error"]
});

export { prisma };
