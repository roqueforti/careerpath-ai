import { NextResponse } from "next/server";
import {
  createMentoringRequest,
  getMentoringRequests,
  respondToMentoringRequest,
} from "@/lib/services/mentoring.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const requests = await getMentoringRequests(user.id, user.role);
    return NextResponse.json({ success: true, requests });
  } catch (err) {
    console.error("Get mentoring requests error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat daftar pengajuan mentoring." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { mentorId, topic, message, preferredMode } = body;

    if (!mentorId || !topic || !message) {
      return NextResponse.json(
        { success: false, error: "Mentor tujuan, topik, dan pesan pengajuan wajib diisi." },
        { status: 400 }
      );
    }

    const allowedModes = ["ASYNC_CHAT", "DOCUMENT_FEEDBACK", "VIDEO_FEEDBACK", "DISCUSSION"];
    const resolvedMode = allowedModes.includes(preferredMode) ? preferredMode : "ASYNC_CHAT";

    const result = await createMentoringRequest(user.id, {
      mentorId: String(mentorId),
      topic: String(topic),
      message: String(message),
      preferredMode: resolvedMode,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, requestId: result.requestId }, { status: 201 });
  } catch (err) {
    console.error("Create mentoring request error:", err);
    return NextResponse.json({ success: false, error: "Gagal mengirim permintaan mentoring." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { requestId, decision, responseText } = body;

    if (!requestId || !["APPROVED", "REJECTED", "WITHDRAWN"].includes(decision)) {
      return NextResponse.json({ success: false, error: "Request ID atau keputusan tidak valid." }, { status: 400 });
    }

    const result = await respondToMentoringRequest(
      user.id,
      user.role,
      String(requestId),
      decision,
      typeof responseText === "string" ? responseText : undefined
    );

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Respond mentoring request error:", err);
    return NextResponse.json({ success: false, error: "Gagal memproses permintaan mentoring." }, { status: 500 });
  }
}
