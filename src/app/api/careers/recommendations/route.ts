import { NextResponse } from "next/server";
import {
  generateCareerRecommendations,
  getAssessmentProfileForMap,
  getUserCareerRecommendations,
} from "@/lib/services/career-map.service";
import { getCurrentUser } from "@/lib/auth/session";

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

    const [recommendations, assessmentContext] = await Promise.all([
      getUserCareerRecommendations(user.id),
      getAssessmentProfileForMap(user.id),
    ]);

    return NextResponse.json({
      success: true,
      recommendations,
      assessmentContext,
    });
  } catch (err) {
    console.error("Recommendations error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat rekomendasi karier." },
      { status: 500 }
    );
  }
}
