import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Durable rate limit backed by Upstash Redis (D-034), shared across all Vercel
 * instances — unlike the old in-memory Map, which reset per instance and per cold
 * start. Fixed-window counter: cheap (1–2 commands), good enough for a fest.
 *
 * - Fails OPEN if Redis is unreachable, so an Upstash hiccup never takes the site
 *   down mid-event.
 * - Falls back to the in-memory Map when Upstash isn't configured (local dev / demo),
 *   so nothing breaks without the env vars.
 */
const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

// In-memory fallback (the old behaviour) for when Upstash isn't configured.
const hits = new Map<string, number[]>();
function memLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return { ok: true, retryAfter: 0 };
}

export async function rateLimit(key: string, limit: number, windowMs: number) {
  if (!redis) return memLimit(key, limit, windowMs);
  const k = `rl:${key}`;
  try {
    const count = await redis.incr(k);
    if (count === 1) await redis.expire(k, Math.ceil(windowMs / 1000));
    if (count > limit) {
      const ttl = await redis.pttl(k);
      return { ok: false, retryAfter: Math.ceil((ttl > 0 ? ttl : windowMs) / 1000) };
    }
    return { ok: true, retryAfter: 0 };
  } catch (e) {
    console.error("[rate-limit] Redis unavailable, allowing:", (e as Error).message);
    return { ok: true, retryAfter: 0 }; // fail open — availability wins for a live fest
  }
}
