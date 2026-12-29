import { NextResponse } from "next/server";
import { getAuthorizedMenteeDetail } from "@/lib/services/mentoring.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "MENTOR" && user.role !== "PLATFORM_ADMIN")) {
      return NextResponse.json(
        { success: false, error: "Hanya mentor atau admin berwenang yang dapat membuka profil bimbingan mentee." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const result = await getAuthorizedMenteeDetail(user.id, user.role, id);
    if (!result.allowed || !result.detail) {
      return NextResponse.json(
        { success: false, error: result.error || "Akses ditolak." },
        { status: result.statusCode || 403 }
      );
    }

    return NextResponse.json({ success: true, detail: result.detail });
  } catch (err) {
    console.error("Get mentee detail error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat detail mentee." }, { status: 500 });
  }
}
