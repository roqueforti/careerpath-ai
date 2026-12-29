import { NextResponse } from "next/server";

export type OverloadCode =
  | "SERVER_BUSY"
  | "CIRCUIT_OPEN"
  | "DB_OVERLOADED"
  | "RATE_LIMITED"
  | "PAYLOAD_TOO_LARGE";

export class OverloadError extends Error {
  readonly statusCode: number;
  readonly retryAfterSeconds: number;
  readonly code: OverloadCode;

  constructor(
    message: string,
    options?: {
      statusCode?: number;
      retryAfterSeconds?: number;
      code?: OverloadCode;
    }
  ) {
    super(message);
    this.name = "OverloadError";
    this.statusCode = options?.statusCode ?? 503;
    this.retryAfterSeconds = options?.retryAfterSeconds ?? 5;
    this.code = options?.code ?? "SERVER_BUSY";
  }
}

const TRANSIENT_PG_CODES = new Set([
  "53300", // too_many_connections
  "53400", // configuration_limit_exceeded
  "57P01", // admin_shutdown
  "57P02", // crash_shutdown
  "57P03", // cannot_connect_now
  "40001", // serialization_failure
  "40P01", // deadlock_detected
  "08001", // sqlclient_unable_to_establish_sqlconnection
  "08006", // connection_failure
]);

const TRANSIENT_NET_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EPIPE",
  "SQLITE_BUSY",
]);

export function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string };
  if (e.code && (TRANSIENT_PG_CODES.has(e.code) || TRANSIENT_NET_CODES.has(e.code))) {
    return true;
  }
  const msg = (e.message || "").toLowerCase();
  return (
    msg.includes("too many connections") ||
    msg.includes("connection terminated") ||
    msg.includes("connection timeout") ||
    msg.includes("timeout exceeded") ||
    msg.includes("sqlite_busy") ||
    msg.includes("database is locked") ||
    msg.includes("remaining connection slots")
  );
}

// =============================================================================
// 1. CONCURRENCY BULKHEAD + BOUNDED WAIT QUEUE (LOAD SHEDDING)
// =============================================================================

interface Waiter {
  resolve: () => void;
  reject: (err: OverloadError) => void;
  timer: ReturnType<typeof setTimeout>;
}

interface BulkheadBucket {
  name: string;
  active: number;
  maxConcurrent: number;
  maxQueue: number;
  queue: Waiter[];
  completed: number;
  rejected: number;
  timedOut: number;
}

export interface BulkheadOptions {
  maxConcurrent?: number;
  maxQueue?: number;
  queueTimeoutMs?: number;
  retryAfterSeconds?: number;
}

const globalForResilience = globalThis as unknown as {
  __kutubBulkheads?: Map<string, BulkheadBucket>;
  __kutubCircuitBreakers?: Map<string, CircuitBreaker>;
  __kutubPeriodicTasks?: Map<string, number>;
};

function getBulkheadMap(): Map<string, BulkheadBucket> {
  if (!globalForResilience.__kutubBulkheads) {
    globalForResilience.__kutubBulkheads = new Map();
  }
  return globalForResilience.__kutubBulkheads;
}

function getBucket(name: string, opts?: BulkheadOptions): BulkheadBucket {
  const map = getBulkheadMap();
  let bucket = map.get(name);
  if (!bucket) {
    bucket = {
      name,
      active: 0,
      maxConcurrent: opts?.maxConcurrent ?? 20,
      maxQueue: opts?.maxQueue ?? 30,
      queue: [],
      completed: 0,
      rejected: 0,
      timedOut: 0,
    };
    map.set(name, bucket);
  }
  return bucket;
}

/**
 * Enforces bounded concurrency per endpoint/resource with short queueing and
 * immediate HTTP 503 load shedding once capacity saturates.
 */
export async function withBulkhead<T>(
  name: string,
  task: () => Promise<T>,
  opts?: BulkheadOptions
): Promise<T> {
  const bucket = getBucket(name, opts);
  const queueTimeoutMs = opts?.queueTimeoutMs ?? 1500;
  const retryAfter = opts?.retryAfterSeconds ?? 4;

  if (bucket.active < bucket.maxConcurrent) {
    bucket.active += 1;
  } else if (bucket.queue.length < bucket.maxQueue) {
    await new Promise<void>((resolve, reject) => {
      const waiter: Waiter = {
        resolve: () => {
          clearTimeout(waiter.timer);
          resolve();
        },
        reject: (err) => {
          clearTimeout(waiter.timer);
          reject(err);
        },
        timer: setTimeout(() => {
          const idx = bucket.queue.indexOf(waiter);
          if (idx >= 0) bucket.queue.splice(idx, 1);
          bucket.timedOut += 1;
          reject(
            new OverloadError(
              "Server sedang sibuk menangani lonjakan permintaan. Silakan coba beberapa detik lagi.",
              { statusCode: 503, retryAfterSeconds: retryAfter, code: "SERVER_BUSY" }
            )
          );
        }, queueTimeoutMs),
      };
      bucket.queue.push(waiter);
    });
  } else {
    bucket.rejected += 1;
    throw new OverloadError(
      "Kapasitas antrean layanan sedang penuh sementara. Silakan coba kembali sebentar lagi.",
      { statusCode: 503, retryAfterSeconds: retryAfter, code: "SERVER_BUSY" }
    );
  }

  try {
    const res = await task();
    bucket.completed += 1;
    return res;
  } finally {
    const next = bucket.queue.shift();
    if (next) {
      next.resolve();
    } else {
      bucket.active = Math.max(0, bucket.active - 1);
    }
  }
}

export function getBulkheadSnapshots(): Array<{
  name: string;
  active: number;
  maxConcurrent: number;
  queued: number;
  maxQueue: number;
  completed: number;
  rejected: number;
  timedOut: number;
}> {
  const out: Array<{
    name: string;
    active: number;
    maxConcurrent: number;
    queued: number;
    maxQueue: number;
    completed: number;
    rejected: number;
    timedOut: number;
  }> = [];
  for (const b of getBulkheadMap().values()) {
    out.push({
      name: b.name,
      active: b.active,
      maxConcurrent: b.maxConcurrent,
      queued: b.queue.length,
      maxQueue: b.maxQueue,
      completed: b.completed,
      rejected: b.rejected,
      timedOut: b.timedOut,
    });
  }
  return out;
}

// =============================================================================
// 2. CIRCUIT BREAKER FOR EXTERNAL PROVIDERS (LLM / REMOTE APIS)
// =============================================================================

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export interface CircuitBreakerOptions {
  failureThreshold?: number;
  resetTimeoutMs?: number;
}

export class CircuitBreaker {
  readonly name: string;
  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private state: CircuitState = "CLOSED";
  private consecutiveFailures = 0;
  private openedAt = 0;
  private totalTrips = 0;
  private halfOpenProbeInFlight = false;

  constructor(name: string, options?: CircuitBreakerOptions) {
    this.name = name;
    this.failureThreshold = options?.failureThreshold ?? 4;
    this.resetTimeoutMs = options?.resetTimeoutMs ?? 30_000;
  }

  canExecute(): boolean {
    if (this.state === "CLOSED") return true;

    const elapsed = Date.now() - this.openedAt;
    if (this.state === "OPEN") {
      if (elapsed >= this.resetTimeoutMs) {
        this.state = "HALF_OPEN";
        this.halfOpenProbeInFlight = true;
        return true;
      }
      return false;
    }

    // HALF_OPEN: allow only 1 probe at a time to prevent thundering herd on recovery
    if (!this.halfOpenProbeInFlight) {
      this.halfOpenProbeInFlight = true;
      return true;
    }
    return false;
  }

  recordSuccess(): void {
    this.consecutiveFailures = 0;
    this.state = "CLOSED";
    this.halfOpenProbeInFlight = false;
  }

  recordFailure(): void {
    this.consecutiveFailures += 1;
    this.halfOpenProbeInFlight = false;
    if (this.state === "HALF_OPEN" || this.consecutiveFailures >= this.failureThreshold) {
      if (this.state !== "OPEN") {
        this.totalTrips += 1;
      }
      this.state = "OPEN";
      this.openedAt = Date.now();
    }
  }

  getSnapshot(): {
    name: string;
    state: CircuitState;
    consecutiveFailures: number;
    totalTrips: number;
    retryAfterSeconds: number;
  } {
    const remainingMs =
      this.state === "OPEN"
        ? Math.max(0, this.resetTimeoutMs - (Date.now() - this.openedAt))
        : 0;
    return {
      name: this.name,
      state: this.state,
      consecutiveFailures: this.consecutiveFailures,
      totalTrips: this.totalTrips,
      retryAfterSeconds: Math.ceil(remainingMs / 1000),
    };
  }
}

export function getCircuitBreaker(
  name: string,
  options?: CircuitBreakerOptions
): CircuitBreaker {
  if (!globalForResilience.__kutubCircuitBreakers) {
    globalForResilience.__kutubCircuitBreakers = new Map();
  }
  const map = globalForResilience.__kutubCircuitBreakers;
  let breaker = map.get(name);
  if (!breaker) {
    breaker = new CircuitBreaker(name, options);
    map.set(name, breaker);
  }
  return breaker;
}

export function getCircuitBreakerSnapshots() {
  const map = globalForResilience.__kutubCircuitBreakers;
  if (!map) return [];
  return Array.from(map.values()).map((b) => b.getSnapshot());
}

// =============================================================================
// 3. PERIODIC BACKGROUND SYNC COOLDOWN (PER-INSTANCE BOUNDED THROTTLE)
// =============================================================================

const MAX_PERIODIC_KEYS = 2000;

export function shouldRunPeriodicTask(key: string, intervalMs: number): boolean {
  if (!globalForResilience.__kutubPeriodicTasks) {
    globalForResilience.__kutubPeriodicTasks = new Map();
  }
  const map = globalForResilience.__kutubPeriodicTasks;
  const now = Date.now();
  const prev = map.get(key);
  if (prev !== undefined && now - prev < intervalMs) {
    return false;
  }

  if (map.size >= MAX_PERIODIC_KEYS) {
    const cutoff = now - intervalMs;
    for (const [k, ts] of map.entries()) {
      if (ts < cutoff) map.delete(k);
    }
    while (map.size >= MAX_PERIODIC_KEYS) {
      const oldest = map.keys().next().value;
      if (!oldest) break;
      map.delete(oldest);
    }
  }

  map.set(key, now);
  return true;
}

// =============================================================================
// 4. STANDARDIZED OVERLOAD HTTP MAPPER
// =============================================================================

export function toOverloadHttpResponse(err: unknown, defaultMessage: string): NextResponse {
  if (err instanceof OverloadError) {
    return NextResponse.json(
      {
        success: false,
        code: err.code,
        retryAfterSeconds: err.retryAfterSeconds,
        error: err.message,
      },
      {
        status: err.statusCode,
        headers: {
          "Retry-After": String(err.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const typed = err as { statusCode?: number; retryAfterSeconds?: number; message?: string; code?: string };
  if (typed?.statusCode === 429) {
    const retry = typed.retryAfterSeconds ?? 15;
    return NextResponse.json(
      {
        success: false,
        code: "RATE_LIMITED",
        retryAfterSeconds: retry,
        error: typed.message || "Batas permintaan tercapai sementara.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(retry), "Cache-Control": "no-store" },
      }
    );
  }

  if (isTransientDbError(err)) {
    return NextResponse.json(
      {
        success: false,
        code: "DB_OVERLOADED",
        retryAfterSeconds: 5,
        error: "Basis data sedang padat sementara. Silakan muat ulang beberapa detik lagi.",
      },
      {
        status: 503,
        headers: { "Retry-After": "5", "Cache-Control": "no-store" },
      }
    );
  }

  return NextResponse.json(
    { success: false, error: defaultMessage },
    { status: 500 }
  );
}
