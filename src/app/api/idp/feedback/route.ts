import { NextResponse } from "next/server";
import { addIdpMentorFeedback } from "@/lib/services/idp.service";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { menteeId, planId, feedbackText, rating } = body;

    if (!menteeId || !planId || !feedbackText || !String(feedbackText).trim()) {
      return NextResponse.json(
        { success: false, error: "Mentee ID, Plan ID, dan isi umpan balik wajib diisi." },
        { status: 400 }
      );
    }

    const result = await addIdpMentorFeedback(user.id, user.role, {
      menteeId: String(menteeId),
      planId: String(planId),
      feedbackText: String(feedbackText),
      rating: typeof rating === "number" ? rating : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 403 });
    }

    return NextResponse.json({ success: true, feedbackId: result.feedbackId }, { status: 201 });
  } catch (err) {
    console.error("Add IDP mentor feedback error:", err);
    return NextResponse.json({ success: false, error: "Gagal menyimpan umpan balik mentor." }, { status: 500 });
  }
}
