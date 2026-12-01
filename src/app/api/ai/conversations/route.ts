import { NextResponse } from "next/server";
import {
  getUserAiConversations,
  retrieveAuthorizedAiContext,
} from "@/lib/services/ai.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const [conversations, contextSummary] = await Promise.all([
      getUserAiConversations(user.id),
      retrieveAuthorizedAiContext(user.id, "CAREER_GUIDANCE", {
        includeProfile: true,
        includeAssessments: true,
        includeIdp: true,
        includePortfolio: true,
      }),
    ]);

    return NextResponse.json({ success: true, conversations, contextSummary });
  } catch (err) {
    console.error("AI conversations error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat percakapan AI." }, { status: 500 });
  }
}
