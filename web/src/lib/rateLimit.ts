/**
 * Simple in-memory sliding window rate limiter.
 * Suitable for single-instance deployments.
 * For multi-instance (serverless), swap to Upstash Redis.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt < now) store.delete(key);
  }
}, 60_000);

interface RateLimitConfig {
  /** Maximum requests allowed in the window */
  maxRequests: number;
  /** Window duration in seconds */
  windowSeconds: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    // First request or window expired — start fresh
    const resetAt = now + config.windowSeconds * 1000;
    store.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: config.maxRequests - 1, resetAt };
  }

  if (entry.count >= config.maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetAt: entry.resetAt,
  };
}

/* ─── Pre-configured limits ────────────────────────────────── */

/** General API: 60 requests per minute */
export function rateLimitApi(ip: string) {
  return rateLimit(`api:${ip}`, { maxRequests: 60, windowSeconds: 60 });
}

/** Auth endpoints: 10 attempts per minute (brute-force protection) */
export function rateLimitAuth(ip: string) {
  return rateLimit(`auth:${ip}`, { maxRequests: 10, windowSeconds: 60 });
}

/** Order creation: 5 per minute per IP */
export function rateLimitOrder(ip: string) {
  return rateLimit(`order:${ip}`, { maxRequests: 5, windowSeconds: 60 });
}

/** Review creation: 3 per minute per user */
export function rateLimitReview(userId: string) {
  return rateLimit(`review:${userId}`, { maxRequests: 3, windowSeconds: 60 });
}
