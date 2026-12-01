import { NextResponse } from "next/server";
import {
  getUserPortfolio,
  canAccessUserPortfolio,
  updatePortfolioSettings,
} from "@/lib/services/portfolio.service";
import { getCompetenciesCatalog } from "@/lib/services/idp.service";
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
          { success: false, error: "Akses ditolak: Anda tidak memiliki wewenang untuk melihat portofolio siswa ini." },
          { status: 403 }
        );
      }
    }

    const [portfolio, competenciesCatalog] = await Promise.all([
      getUserPortfolio(targetUserId),
      getCompetenciesCatalog(),
    ]);
    return NextResponse.json({ success: true, portfolio, competenciesCatalog });
  } catch (err) {
    console.error("Get portfolio error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat portofolio." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { title, summary, isPublic } = body;

    await updatePortfolioSettings(user.id, {
      title: typeof title === "string" ? title : undefined,
      summary: typeof summary === "string" ? summary : undefined,
      isPublic: typeof isPublic === "boolean" ? isPublic : undefined,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update portfolio error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui pengaturan portofolio." }, { status: 500 });
  }
}
