import "server-only";
import { Pool } from "pg";

declare global {
  var __portfolioPgPool: Pool | undefined;
}

export function hasDatabaseConfig(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDatabasePool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalThis.__portfolioPgPool) {
    globalThis.__portfolioPgPool = new Pool({
      connectionString,
      max: 10,
    });
  }

  return globalThis.__portfolioPgPool;
}
