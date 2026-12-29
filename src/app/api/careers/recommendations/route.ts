import { NextResponse } from "next/server";
import {
  generateCareerRecommendations,
  getAssessmentProfileForMap,
  getUserCareerRecommendations,
} from "@/lib/services/career-map.service";
import { getCurrentUser } from "@/lib/auth/session";
import { consumeRateLimit } from "@/lib/services/rate-limit.service";
import { toOverloadHttpResponse, withBulkhead } from "@/lib/resilience/overload-guard";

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
      const rate = await consumeRateLimit(`career-refresh:${user.id}`, 15, 5 * 60 * 1000);
      if (!rate.allowed) {
        return NextResponse.json(
          {
            success: false,
            code: "RATE_LIMITED",
            retryAfterSeconds: rate.retryAfterSeconds,
            error: "Pembaruan rekomendasi terlalu sering. Silakan tunggu sejenak.",
          },
          { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
        );
      }

      await withBulkhead(
        "matching-engine",
        () => generateCareerRecommendations(user.id),
        { maxConcurrent: 25, maxQueue: 40, queueTimeoutMs: 1500, retryAfterSeconds: 3 }
      );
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
    return toOverloadHttpResponse(err, "Gagal memuat rekomendasi karier.");
  }
}
