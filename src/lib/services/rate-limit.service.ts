import { getDb } from "@/lib/db/client";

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

export async function checkRateLimit(
  key: string,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS
): Promise<RateLimitStatus> {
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
}

export async function recordRateLimitAttempt(
  key: string,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS
): Promise<RateLimitStatus> {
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
}

export async function clearRateLimit(key: string): Promise<void> {
  const db = getDb();
  await db.execute({
    sql: `DELETE FROM auth_rate_limits WHERE key = ?;`,
    args: [key],
  });
}
