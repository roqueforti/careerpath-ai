import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  generateCareerRecommendations,
  getCareerProfileSummary,
} from "@/lib/services/career-map.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    if (searchParams.get("refresh") === "1") {
      await generateCareerRecommendations(user.id);
    }

    const profile = await getCareerProfileSummary(user.id);
    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Profil karier tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error("Career profile error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat profil karier." },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    await generateCareerRecommendations(user.id);
    const profile = await getCareerProfileSummary(user.id);

    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error("Refresh career profile error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui kalkulasi profil karier." },
      { status: 500 }
    );
  }
}
