/**
 * In-memory token-bucket rate limiter. Sufficient for this business's traffic
 * on a single-instance deployment. Caveat: state is per-process, so it does
 * NOT share across instances/cold-starts on multi-instance serverless hosting
 * (e.g. Vercel). If that ever becomes a real problem, the upgrade path is a
 * shared store like Upstash Redis — not added preemptively.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterMs?: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (bucket.count >= limit) {
    return { ok: false, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { ok: true };
}
