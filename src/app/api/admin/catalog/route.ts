import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { getAdminCatalogData } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const catalog = await getAdminCatalogData();
    return NextResponse.json({ success: true, ...catalog });
  } catch (err) {
    console.error("Admin catalog GET error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat master katalog." },
      { status: 500 }
    );
  }
}
