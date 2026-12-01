import { NextResponse } from "next/server";
import {
  discoverMentors,
  getMenteeFeedbackHistory,
  getMyAssignedMentors,
} from "@/lib/services/mentoring.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "ALL";

    const [mentors, assignedMentors, feedbackHistory] = await Promise.all([
      discoverMentors(user.id, category),
      getMyAssignedMentors(user.id),
      getMenteeFeedbackHistory(user.id),
    ]);

    return NextResponse.json({
      success: true,
      mentors,
      assignedMentors,
      feedbackHistory,
    });
  } catch (err) {
    console.error("Discover mentors error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat direktori mentor." }, { status: 500 });
  }
}
