import { NextResponse } from "next/server";
import { checkDatabaseHealth, getDbTelemetry } from "@/lib/db/client";
import { getCacheStats } from "@/lib/cache/server-cache";
import {
  getBulkheadSnapshots,
  getCircuitBreakerSnapshots,
} from "@/lib/resilience/overload-guard";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const [dbHealth, user] = await Promise.all([
    checkDatabaseHealth(),
    getCurrentUser().catch(() => null),
  ]);

  const isAdmin = user?.role === "PLATFORM_ADMIN";
  const status = dbHealth.ok ? "ok" : "degraded";
  const statusCode = dbHealth.ok ? 200 : 503;

  if (!isAdmin) {
    return NextResponse.json(
      {
        status,
        database: dbHealth.ok ? "ok" : "degraded",
        latencyMs: dbHealth.latencyMs,
        timestamp: new Date().toISOString(),
      },
      {
        status: statusCode,
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      }
    );
  }

  return NextResponse.json(
    {
      status,
      database: dbHealth,
      telemetry: getDbTelemetry(),
      cache: getCacheStats(),
      bulkheads: getBulkheadSnapshots(),
      circuitBreakers: getCircuitBreakerSnapshots(),
      timestamp: new Date().toISOString(),
    },
    {
      status: statusCode,
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    }
  );
}
