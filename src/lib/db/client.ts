import { createClient, Client as LibSqlClient, InArgs } from "@libsql/client";
import { Pool, PoolConfig } from "pg";
import fs from "fs";
import path from "path";
import { isTransientDbError } from "@/lib/resilience/overload-guard";

export type DatabaseRow = Record<string, unknown>;

export interface DatabaseResult {
  rows: DatabaseRow[];
  columns?: string[];
}

export interface DatabaseClient {
  execute(stmt: string | { sql: string; args?: unknown[] }): Promise<DatabaseResult>;
}

interface DbTelemetryState {
  totalQueries: number;
  failedQueries: number;
  retriedQueries: number;
  totalLatencyMs: number;
  maxLatencyMs: number;
  lastErrorAt: string | null;
  lastErrorCode: string | null;
  dialect: "postgres" | "sqlite";
}

const globalForDb = globalThis as unknown as {
  __kutubDbInstance?: DatabaseClient;
  __kutubPgPool?: Pool;
  __kutubDbTelemetry?: DbTelemetryState;
};

function getTelemetry(dialect: "postgres" | "sqlite" = "sqlite"): DbTelemetryState {
  if (!globalForDb.__kutubDbTelemetry) {
    globalForDb.__kutubDbTelemetry = {
      totalQueries: 0,
      failedQueries: 0,
      retriedQueries: 0,
      totalLatencyMs: 0,
      maxLatencyMs: 0,
      lastErrorAt: null,
      lastErrorCode: null,
      dialect,
    };
  } else {
    globalForDb.__kutubDbTelemetry.dialect = dialect;
  }
  return globalForDb.__kutubDbTelemetry;
}

function isReadOnlySelect(sql: string): boolean {
  const normalized = sql.trimStart().toUpperCase();
  return normalized.startsWith("SELECT ") || normalized.startsWith("WITH ");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveDefaultPgPoolMax(connectionString: string): number {
  const envMax = Number(process.env.DB_POOL_MAX);
  if (Number.isFinite(envMax) && envMax >= 1 && envMax <= 50) {
    return Math.floor(envMax);
  }
  // Keep serverless per-instance pool compact so 100+ concurrent Lambdas fit Neon PgBouncer cleanly
  const isServerless = Boolean(process.env.VERCEL) || connectionString.includes("-pooler");
  return isServerless ? 5 : 10;
}

class PgDatabaseClient implements DatabaseClient {
  private pool: Pool;

  constructor(connectionStringOrConfig: string | PoolConfig) {
    if (typeof connectionStringOrConfig === "string") {
      const isRemote =
        !connectionStringOrConfig.includes("127.0.0.1") &&
        !connectionStringOrConfig.includes("localhost");

      this.pool = new Pool({
        connectionString: connectionStringOrConfig,
        ssl: isRemote ? { rejectUnauthorized: false } : undefined,
        max: resolveDefaultPgPoolMax(connectionStringOrConfig),
        idleTimeoutMillis: 20000,
        connectionTimeoutMillis: 8000,
        statement_timeout: 12000,
        query_timeout: 12000,
        allowExitOnIdle: true,
      });
    } else {
      this.pool = new Pool(connectionStringOrConfig);
    }

    this.pool.on("error", (poolErr) => {
      const tel = getTelemetry("postgres");
      tel.lastErrorAt = new Date().toISOString();
      tel.lastErrorCode = (poolErr as { code?: string })?.code || "POOL_IDLE_ERROR";
      console.error("[pg.Pool] Unexpected idle client error:", tel.lastErrorCode);
    });

    globalForDb.__kutubPgPool = this.pool;
  }

  async execute(stmt: string | { sql: string; args?: unknown[] }): Promise<DatabaseResult> {
    let sql = typeof stmt === "string" ? stmt : stmt.sql;
    const args = typeof stmt === "string" ? [] : stmt.args || [];

    // 1. Transform SQLite datetime('now', '<offset>') -> (NOW() + INTERVAL '<offset>')
    sql = sql.replace(
      /\bdatetime\s*\(\s*['"]now['"]\s*,\s*['"]([+-]?\d+)\s*(days?|months?|years?|hours?|minutes?|seconds?)['"]\s*\)/gi,
      "(NOW() + INTERVAL '$1 $2')"
    );
    // Transform SQLite datetime('now') -> CURRENT_TIMESTAMP
    sql = sql.replace(/\bdatetime\s*\(\s*['"]now['"]\s*\)/gi, "CURRENT_TIMESTAMP");
    sql = sql.replace(/\(datetime\('now'\)\)/gi, "CURRENT_TIMESTAMP");

    // 2. Transform INSERT OR REPLACE INTO <table> (<cols>) VALUES (<vals>)
    if (/INSERT\s+OR\s+REPLACE\s+INTO/i.test(sql)) {
      const match = sql.match(
        /INSERT\s+OR\s+REPLACE\s+INTO\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i
      );
      if (match) {
        const table = match[1];
        const cols = match[2].split(",").map((c) => c.trim());
        const otherCols = cols.filter((c) => c.toLowerCase() !== "id");
        const updateClauses = otherCols.map((c) => `"${c}" = EXCLUDED."${c}"`).join(", ");
        sql = `INSERT INTO ${table} (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${match[3]}) ON CONFLICT (id) DO UPDATE SET ${updateClauses}`;
      }
    }

    // 2b. Transform INSERT OR IGNORE INTO <table> (...) VALUES (...) -> ON CONFLICT DO NOTHING
    if (/INSERT\s+OR\s+IGNORE\s+INTO/i.test(sql)) {
      sql = sql.replace(/INSERT\s+OR\s+IGNORE\s+INTO/i, "INSERT INTO");
      if (!/ON\s+CONFLICT/i.test(sql)) {
        sql = sql.replace(/;?\s*$/, " ON CONFLICT DO NOTHING;");
      }
    }

    // 3. Transform SQLite ? placeholders to PG $1, $2, $3...
    if (args && args.length > 0) {
      let paramIndex = 1;
      sql = sql.replace(/\?/g, () => `$${paramIndex++}`);
    }

    const telemetry = getTelemetry("postgres");
    const canRetryRead = isReadOnlySelect(sql);
    const maxAttempts = canRetryRead ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const t0 = Date.now();
      telemetry.totalQueries += 1;
      try {
        const res = await this.pool.query(sql, args as never[]);
        const elapsed = Date.now() - t0;
        telemetry.totalLatencyMs += elapsed;
        if (elapsed > telemetry.maxLatencyMs) {
          telemetry.maxLatencyMs = elapsed;
        }
        return {
          rows: res.rows as DatabaseRow[],
          columns: res.fields ? res.fields.map((f) => f.name) : [],
        };
      } catch (err: unknown) {
        const pgErr = err as { code?: string };
        // Ignore concurrent DDL collisions
        if (
          (pgErr?.code === "23505" || pgErr?.code === "42P07" || pgErr?.code === "42710") &&
          /CREATE\s+(TABLE|INDEX)/i.test(sql)
        ) {
          return { rows: [], columns: [] };
        }

        telemetry.failedQueries += 1;
        telemetry.lastErrorAt = new Date().toISOString();
        telemetry.lastErrorCode = pgErr?.code || "QUERY_ERROR";

        if (attempt < maxAttempts && isTransientDbError(err)) {
          telemetry.retriedQueries += 1;
          const jitterMs = 30 + Math.floor(Math.random() * 55);
          await sleep(jitterMs);
          continue;
        }
        throw err;
      }
    }

    throw new Error("Unreachable PgDatabaseClient execution path.");
  }
}

class LibSqlDatabaseClient implements DatabaseClient {
  private client: LibSqlClient;

  constructor(url: string) {
    this.client = createClient({ url });
  }

  async execute(stmt: string | { sql: string; args?: unknown[] }): Promise<DatabaseResult> {
    const sql = typeof stmt === "string" ? stmt : stmt.sql;
    const args = typeof stmt === "string" ? [] : stmt.args || [];
    const telemetry = getTelemetry("sqlite");
    const canRetryRead = isReadOnlySelect(sql);
    const maxAttempts = canRetryRead ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const t0 = Date.now();
      telemetry.totalQueries += 1;
      try {
        const res = await this.client.execute(
          typeof stmt === "string" ? stmt : { sql, args: args as InArgs }
        );
        const elapsed = Date.now() - t0;
        telemetry.totalLatencyMs += elapsed;
        if (elapsed > telemetry.maxLatencyMs) {
          telemetry.maxLatencyMs = elapsed;
        }
        return {
          rows: res.rows as unknown as DatabaseRow[],
          columns: res.columns,
        };
      } catch (err: unknown) {
        telemetry.failedQueries += 1;
        telemetry.lastErrorAt = new Date().toISOString();
        telemetry.lastErrorCode = (err as { code?: string })?.code || "SQLITE_ERROR";

        if (attempt < maxAttempts && isTransientDbError(err)) {
          telemetry.retriedQueries += 1;
          await sleep(25 + Math.floor(Math.random() * 40));
          continue;
        }
        throw err;
      }
    }

    throw new Error("Unreachable LibSqlDatabaseClient execution path.");
  }
}

export function isPostgresConfigured(): boolean {
  const dbUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL ||
    "";
  return dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");
}

export function getDb(): DatabaseClient {
  if (globalForDb.__kutubDbInstance) {
    return globalForDb.__kutubDbInstance;
  }

  const dbUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL ||
    "file:data/careerpath.db";

  if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
    const instance = new PgDatabaseClient(dbUrl);
    globalForDb.__kutubDbInstance = instance;
    return instance;
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const instance = new LibSqlDatabaseClient(dbUrl);
  globalForDb.__kutubDbInstance = instance;
  return instance;
}

export function getDbTelemetry() {
  const tel = getTelemetry(isPostgresConfigured() ? "postgres" : "sqlite");
  const pool = globalForDb.__kutubPgPool;
  return {
    dialect: tel.dialect,
    totalQueries: tel.totalQueries,
    failedQueries: tel.failedQueries,
    retriedQueries: tel.retriedQueries,
    avgLatencyMs:
      tel.totalQueries > 0 ? Math.round((tel.totalLatencyMs / tel.totalQueries) * 10) / 10 : 0,
    maxLatencyMs: tel.maxLatencyMs,
    lastErrorAt: tel.lastErrorAt,
    lastErrorCode: tel.lastErrorCode,
    pool: pool
      ? {
          totalCount: pool.totalCount,
          idleCount: pool.idleCount,
          waitingCount: pool.waitingCount,
        }
      : null,
  };
}

export async function checkDatabaseHealth(): Promise<{
  ok: boolean;
  latencyMs: number;
  dialect: "postgres" | "sqlite";
  error?: string;
}> {
  const start = Date.now();
  const dialect = isPostgresConfigured() ? "postgres" : "sqlite";
  try {
    const db = getDb();
    await db.execute("SELECT 1 as ok;");
    return {
      ok: true,
      latencyMs: Date.now() - start,
      dialect,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      dialect,
      error: (err as Error)?.message || "Database check failed",
    };
  }
}
