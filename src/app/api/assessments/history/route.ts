import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getUserAssessmentHistory } from "@/lib/services/assessment.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Autentikasi diperlukan untuk melihat riwayat asesmen." },
        { status: 401 }
      );
    }

    const history = await getUserAssessmentHistory(user.id);
    return NextResponse.json({ success: true, history });
  } catch (err) {
    console.error("Assessment history error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat riwayat asesmen." },
      { status: 500 }
    );
  }
}
