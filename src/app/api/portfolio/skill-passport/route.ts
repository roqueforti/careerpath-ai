import { NextResponse } from "next/server";
import {
  getSkillPassport,
  canAccessUserPortfolio,
  claimCompetency,
} from "@/lib/services/portfolio.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const targetUserId = searchParams.get("userId") || user.id;

    if (targetUserId !== user.id) {
      const isAllowed = await canAccessUserPortfolio(user.id, user.role, targetUserId);
      if (!isAllowed) {
        return NextResponse.json(
          { success: false, error: "Akses ditolak: Anda tidak memiliki wewenang untuk melihat Skill Passport siswa ini." },
          { status: 403 }
        );
      }
    }

    const passport = await getSkillPassport(targetUserId);
    return NextResponse.json({ success: true, passport });
  } catch (err) {
    console.error("Skill passport error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat Skill Passport." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const competencyId = typeof body?.competencyId === "string" ? body.competencyId.trim() : "";
    if (!competencyId) {
      return NextResponse.json({ success: false, error: "ID kompetensi wajib diisi." }, { status: 400 });
    }

    const result = await claimCompetency(user.id, competencyId);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Claim competency error:", err);
    return NextResponse.json({ success: false, error: "Gagal menambahkan kompetensi." }, { status: 500 });
  }
}
