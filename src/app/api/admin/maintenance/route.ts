import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import { runAdminMaintenanceAction } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === "string" ? body.action : "";

    const result = await runAdminMaintenanceAction(
      guard.user.id,
      action,
      extractRequestIp(request)
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json({
      success: true,
      action: result.action,
      details: result.details,
    });
  } catch (err) {
    console.error("Admin maintenance POST error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menjalankan aksi pemeliharaan sistem." },
      { status: 500 }
    );
  }
}
