interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

const MAX_BUCKETS = 10_000;

const globalForRateLimit = globalThis as typeof globalThis & {
  __rootsRadarRateLimitBuckets?: Map<string, RateLimitBucket>;
};

function getBuckets(): Map<string, RateLimitBucket> {
  if (!globalForRateLimit.__rootsRadarRateLimitBuckets) {
    globalForRateLimit.__rootsRadarRateLimitBuckets = new Map();
  }
  return globalForRateLimit.__rootsRadarRateLimitBuckets;
}

function pruneBuckets(buckets: Map<string, RateLimitBucket>, now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (!oldestKey) break;
    buckets.delete(oldestKey);
  }
}

export function getClientIp(req: Request): string {
  // Caddy sets X-Forwarded-For from the real peer IP; using the rightmost entry
  // prevents spoofing via attacker-supplied leftmost X-Forwarded-For headers.
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && last.length <= 64) return last;
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;

  return "unknown";
}

export function checkRateLimit(
  namespace: string,
  identifier: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const buckets = getBuckets();
  pruneBuckets(buckets, now);

  const key = `${namespace}:${identifier}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}
