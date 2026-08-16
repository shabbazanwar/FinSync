type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Periodic sweep so the in-memory map doesn't grow unbounded over the
// lifetime of the process. Render runs this app as a single persistent
// `next start` process (WEB_CONCURRENCY=1), so in-memory state is safe here
// — it would need a shared store (e.g. Redis) if ever scaled to multiple
// instances, since each instance would otherwise track its own counts.
const SWEEP_INTERVAL_MS = 10 * 60 * 1000;
const sweepTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(key);
  }
}, SWEEP_INTERVAL_MS);
sweepTimer.unref();

/**
 * Fixed-window rate limiter. Returns true if the call under `key` is
 * allowed, false if the limit has been exceeded for the current window.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;

  bucket.count++;
  return true;
}

// Render (and most PaaS hosts) put the app behind a reverse proxy, so the
// real client IP arrives via this header rather than the socket address.
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}
