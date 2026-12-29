import { getDb } from "@/lib/db/client";
import { isTransientDbError } from "@/lib/resilience/overload-guard";

export interface RateLimitStatus {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
}

const DEFAULT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const DEFAULT_MAX_ATTEMPTS = 5;

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown-ip";
}

async function pruneExpiredRateLimitsOccasionally(): Promise<void> {
  // Keep table size compact across 1,000+ users (~1% chance per write path)
  if (Math.random() > 0.01) return;
  try {
    const db = getDb();
    const staleCutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    await db.execute({
      sql: `DELETE FROM auth_rate_limits
            WHERE (blocked_until IS NULL OR blocked_until < ?)
              AND window_started_at < ?;`,
      args: [new Date().toISOString(), staleCutoffIso],
    });
  } catch {
    // Best-effort background hygiene; never impact caller
  }
}

export async function checkRateLimit(
  key: string,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS
): Promise<RateLimitStatus> {
  try {
    const db = getDb();
    const res = await db.execute({
      sql: `SELECT attempts, window_started_at, blocked_until FROM auth_rate_limits WHERE key = ? LIMIT 1;`,
      args: [key],
    });

    const row = res.rows[0];
    if (!row) {
      return { allowed: true, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
    }

    const now = Date.now();
    if (row.blocked_until) {
      const blockedUntilMs = Date.parse(String(row.blocked_until));
      if (!Number.isNaN(blockedUntilMs) && now < blockedUntilMs) {
        return {
          allowed: false,
          remainingAttempts: 0,
          retryAfterSeconds: Math.max(1, Math.ceil((blockedUntilMs - now) / 1000)),
        };
      }
    }

    const windowStartedMs = Date.parse(String(row.window_started_at));
    if (Number.isNaN(windowStartedMs) || now - windowStartedMs > windowMs) {
      return { allowed: true, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
    }

    const attempts = Number(row.attempts ?? 0);
    if (attempts >= maxAttempts) {
      const retryAfterSeconds = Math.max(1, Math.ceil((windowStartedMs + windowMs - now) / 1000));
      return { allowed: false, remainingAttempts: 0, retryAfterSeconds };
    }

    return {
      allowed: true,
      remainingAttempts: Math.max(0, maxAttempts - attempts),
      retryAfterSeconds: 0,
    };
  } catch (err) {
    if (isTransientDbError(err)) {
      console.warn("[rate-limit] Transient DB read issue, allowing through cleanly.");
      return { allowed: true, remainingAttempts: 1, retryAfterSeconds: 0 };
    }
    throw err;
  }
}

export async function recordRateLimitAttempt(
  key: string,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS
): Promise<RateLimitStatus> {
  try {
    const db = getDb();
    const res = await db.execute({
      sql: `SELECT attempts, window_started_at FROM auth_rate_limits WHERE key = ? LIMIT 1;`,
      args: [key],
    });

    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const existing = res.rows[0];

    let nextAttempts = 1;
    let windowStartedAt = nowIso;

    if (existing) {
      const prevStart = Date.parse(String(existing.window_started_at));
      if (!Number.isNaN(prevStart) && now - prevStart <= windowMs) {
        nextAttempts = Number(existing.attempts ?? 0) + 1;
        windowStartedAt = String(existing.window_started_at);
      }
    }

    const blockedUntil =
      nextAttempts >= maxAttempts ? new Date(now + windowMs).toISOString() : null;

    await db.execute({
      sql: `INSERT INTO auth_rate_limits (key, attempts, window_started_at, blocked_until)
            VALUES (?, ?, ?, ?)
            ON CONFLICT (key) DO UPDATE SET
              attempts = excluded.attempts,
              window_started_at = excluded.window_started_at,
              blocked_until = excluded.blocked_until;`,
      args: [key, nextAttempts, windowStartedAt, blockedUntil],
    });

    void pruneExpiredRateLimitsOccasionally();

    if (blockedUntil) {
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      };
    }

    return {
      allowed: true,
      remainingAttempts: Math.max(0, maxAttempts - nextAttempts),
      retryAfterSeconds: 0,
    };
  } catch (err) {
    if (isTransientDbError(err)) {
      return { allowed: true, remainingAttempts: 1, retryAfterSeconds: 0 };
    }
    throw err;
  }
}

/**
 * Single-call check + increment rate limiter for API endpoint burst protection.
 * Rejects without incrementing further once the current window threshold is already exceeded.
 */
export async function consumeRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<RateLimitStatus> {
  const current = await checkRateLimit(key, maxAttempts, windowMs);
  if (!current.allowed) {
    return current;
  }
  const updated = await recordRateLimitAttempt(key, maxAttempts + 1, windowMs);
  return {
    allowed: current.allowed,
    remainingAttempts: Math.max(0, maxAttempts - (maxAttempts + 1 - updated.remainingAttempts)),
    retryAfterSeconds: updated.retryAfterSeconds,
  };
}

export async function clearRateLimit(key: string): Promise<void> {
  try {
    const db = getDb();
    await db.execute({
      sql: `DELETE FROM auth_rate_limits WHERE key = ?;`,
      args: [key],
    });
  } catch (err) {
    if (!isTransientDbError(err)) {
      throw err;
    }
  }
}
