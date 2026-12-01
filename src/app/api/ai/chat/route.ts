import { NextResponse } from "next/server";
import { AiMentorMode, chatWithAiMentor } from "@/lib/services/ai.service";
import { getCurrentUser } from "@/lib/auth/session";

const ALLOWED_MODES: AiMentorMode[] = [
  "CAREER_GUIDANCE",
  "SKILL_GAP",
  "LEARNING_PLAN",
  "CV_PORTFOLIO_FEEDBACK",
  "INTERVIEW_SIMULATION",
];

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const conversationId =
      typeof body?.conversationId === "string" && body.conversationId.trim()
        ? body.conversationId.trim()
        : undefined;
    const rawMode = typeof body?.mode === "string" ? body.mode.trim() : "CAREER_GUIDANCE";
    const mode: AiMentorMode = ALLOWED_MODES.includes(rawMode as AiMentorMode)
      ? (rawMode as AiMentorMode)
      : "CAREER_GUIDANCE";

    const cvText = typeof body?.cvText === "string" ? body.cvText.slice(0, 8000) : undefined;
    const targetRole = typeof body?.targetRole === "string" ? body.targetRole.slice(0, 120) : undefined;
    const contextPreferences =
      body?.contextPreferences && typeof body.contextPreferences === "object"
        ? body.contextPreferences
        : undefined;

    if (!message) {
      return NextResponse.json({ success: false, error: "Pesan tidak boleh kosong." }, { status: 400 });
    }

    if (message.length > 6000) {
      return NextResponse.json(
        { success: false, error: "Pesan melebihi batas maksimum 6.000 karakter." },
        { status: 400 }
      );
    }

    const result = await chatWithAiMentor(user.id, message, {
      conversationId,
      mode,
      contextPreferences,
      cvText,
      targetRole,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    const typed = err as Error & { statusCode?: number; retryAfterSeconds?: number };
    if (typed?.statusCode === 429) {
      return NextResponse.json(
        { success: false, error: typed.message },
        {
          status: 429,
          headers: typed.retryAfterSeconds
            ? { "Retry-After": String(typed.retryAfterSeconds) }
            : undefined,
        }
      );
    }
    if (typed?.statusCode === 403 || typed?.statusCode === 404) {
      return NextResponse.json({ success: false, error: typed.message }, { status: typed.statusCode });
    }

    console.error("AI chat error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memproses konsultasi AI Mentor. Silakan coba kembali." },
      { status: 500 }
    );
  }
}
