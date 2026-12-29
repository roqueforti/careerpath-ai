import { NextResponse } from "next/server";
import { getAssessmentResultByAttempt } from "@/lib/services/assessment.service";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Autentikasi diperlukan untuk melihat hasil asesmen." },
        { status: 401 }
      );
    }

    const { attemptId } = await params;
    const result = await getAssessmentResultByAttempt(attemptId);
    if (!result) {
      return NextResponse.json(
        { success: false, error: "Hasil asesmen tidak ditemukan." },
        { status: 404 }
      );
    }

    const ownerId = String(result.userId || "");
    if (ownerId !== user.id && user.role !== "PLATFORM_ADMIN") {
      let authorizedAsMentor = false;
      if (user.role === "MENTOR") {
        const db = getDb();
        const [assignRes, privacyRes] = await Promise.all([
          db.execute({
            sql: `SELECT id FROM mentor_assignments
                  WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE'
                  LIMIT 1;`,
            args: [user.id, ownerId],
          }),
          db.execute({
            sql: `SELECT mentor_access_enabled FROM user_settings WHERE user_id = ? LIMIT 1;`,
            args: [ownerId],
          }),
        ]);
        const mentorAccessEnabled =
          privacyRes.rows.length === 0 || Number(privacyRes.rows[0].mentor_access_enabled ?? 1) !== 0;
        authorizedAsMentor = assignRes.rows.length > 0 && mentorAccessEnabled;
      }

      if (!authorizedAsMentor) {
        return NextResponse.json(
          { success: false, error: "Anda tidak memiliki izin untuk mengakses hasil asesmen ini." },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ success: true, result });
  } catch (err) {
    console.error("Assessment result error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat hasil asesmen." },
      { status: 500 }
    );
  }
}
