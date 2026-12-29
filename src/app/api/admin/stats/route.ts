import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { getAdminOverviewStats } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const overview = await getAdminOverviewStats();
    return NextResponse.json({
      success: true,
      stats: overview.stats,
      extended: overview.extended,
    });
  } catch (err) {
    console.error("Admin stats fetch error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat statistik platform." },
      { status: 500 }
    );
  }
}
