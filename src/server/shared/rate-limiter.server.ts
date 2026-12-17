import "server-only";

interface WindowEntry {
  timestamps: number[];
}

const buckets = new Map<string, WindowEntry>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const entry = buckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= maxRequests) {
    buckets.set(key, entry);
    return false;
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);
  return true;
}
