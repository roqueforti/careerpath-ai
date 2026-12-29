import { NextResponse } from "next/server";
import { getInstitutionAnalytics } from "@/lib/services/analytics.service";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "INSTITUTION_ADMIN" && user.role !== "PLATFORM_ADMIN")) {
      return NextResponse.json({ success: false, error: "Akses ditolak." }, { status: 403 });
    }

    let institutionId: string | undefined;
    if (user.role === "INSTITUTION_ADMIN") {
      const db = getDb();
      const memRes = await db.execute({
        sql: `SELECT institution_id FROM institution_memberships
              WHERE user_id = ? AND member_role = 'ADMIN'
              LIMIT 1;`,
        args: [user.id],
      });
      if (memRes.rows.length === 0) {
        return NextResponse.json({
          success: true,
          analytics: {
            totalStudents: 0,
            totalMentors: 0,
            maturityDistribution: { EXPLORE: 0, PLAN: 0, DEVELOP: 0, READY: 0 },
            averageIdpCompletion: 0,
            topCareerTargets: [],
            commonSkillGaps: [],
            privacySuppressed: true,
            privacyMinCohort: 5,
          },
        });
      }
      institutionId = String(memRes.rows[0].institution_id);
    } else {
      const reqInst = new URL(request.url).searchParams.get("institutionId")?.trim();
      if (reqInst) institutionId = reqInst;
    }

    const analytics = await getInstitutionAnalytics(institutionId);
    return NextResponse.json({ success: true, analytics });
  } catch (err) {
    console.error("Institution analytics error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat analitik institusi." }, { status: 500 });
  }
}
