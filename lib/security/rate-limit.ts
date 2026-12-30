/**
 * Lightweight per-instance in-memory sliding window rate limiter.
 * Enforced on public API routes in the Node server runtime. Limits are tracked
 * per server instance (sufficient for single-server / small deployments).
 */

interface WindowEntry {
  timestamps: number[];
}

const buckets = new Map<string, WindowEntry>();

// Periodically clear stale keys so the map does not grow unboundedly.
let lastCleanup = Date.now();
function maybeCleanup(now: number) {
  if (now - lastCleanup < 5 * 60 * 1000) return;
  lastCleanup = now;
  for (const [key, entry] of buckets.entries()) {
    if (entry.timestamps.length === 0 || now - entry.timestamps[entry.timestamps.length - 1] > 3600_000) {
      buckets.delete(key);
    }
  }
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    "unknown"
  );
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  maybeCleanup(now);
  const entry = buckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0];
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Common public form guard: honeypot + rate limiting. Returns a Response to short-circuit or null to proceed. */
export function guardPublicSubmission(
  request: Request,
  routeKey: string,
  honeypotValue: unknown,
  limit = 6,
  windowMs = 10 * 60 * 1000
): Response | null {
  // Honeypot: real users never fill this hidden field. Pretend success to bots.
  if (typeof honeypotValue === "string" && honeypotValue.trim().length > 0) {
    return Response.json({ ok: true });
  }

  const ip = getClientIp(request);
  const result = checkRateLimit(`${routeKey}:${ip}`, limit, windowMs);
  if (!result.allowed) {
    return Response.json(
      {
        ok: false,
        error: `Too many submissions from your connection. Please try again in ${Math.ceil(
          result.retryAfterSeconds / 60
        )} minute(s), or reach us directly on WhatsApp.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(result.retryAfterSeconds) },
      }
    );
  }
  return null;
}
