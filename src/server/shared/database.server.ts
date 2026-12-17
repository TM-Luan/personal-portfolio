import "server-only";
import { Pool } from "pg";

declare global {
  var __portfolioPgPool: Pool | undefined;
}

export function hasDatabaseConfig(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function normalizeConnectionString(raw: string): string {
  try {
    const url = new URL(raw);
    const sslMode = url.searchParams.get("sslmode");
    const useLibpqCompat = url.searchParams.get("uselibpqcompat") === "true";

    if (!useLibpqCompat && (sslMode === "prefer" || sslMode === "require" || sslMode === "verify-ca")) {
      url.searchParams.set("sslmode", "verify-full");
    }

    return url.toString();
  } catch {
    return raw;
  }
}

export function getDatabasePool(): Pool {
  const rawConnectionString = process.env.DATABASE_URL?.trim();
  if (!rawConnectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalThis.__portfolioPgPool) {
    globalThis.__portfolioPgPool = new Pool({
      connectionString: normalizeConnectionString(rawConnectionString),
      max: 10,
    });
  }

  return globalThis.__portfolioPgPool;
}
