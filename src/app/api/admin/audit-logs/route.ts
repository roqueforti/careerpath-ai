import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { clampAuditLimit } from "@/lib/admin/validators";
import { getAuditLogs } from "@/lib/services/audit.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const { searchParams } = new URL(request.url);
    const limit = clampAuditLimit(searchParams.get("limit") ?? 50);
    const action = searchParams.get("action") || undefined;
    const resource = searchParams.get("resource") || undefined;
    const search = searchParams.get("q") || undefined;

    const logs = await getAuditLogs({ limit, action, resource, search });
    return NextResponse.json({ success: true, logs });
  } catch (err) {
    console.error("Admin audit logs fetch error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat audit log." },
      { status: 500 }
    );
  }
}
