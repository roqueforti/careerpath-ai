import { NextResponse } from "next/server";
import {
  getDiscussions,
  addDiscussionComment,
  createDiscussionThread,
  InteractionType,
} from "@/lib/services/mentoring.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ALLOWED_INTERACTIONS: InteractionType[] = [
  "CHAT",
  "DISCUSSION",
  "DOCUMENT_FEEDBACK",
  "VIDEO_FEEDBACK",
];

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const discussions = await getDiscussions(user.id);
    return NextResponse.json({ success: true, discussions });
  } catch (err) {
    console.error("Get discussions error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat diskusi." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const interactionType: InteractionType = ALLOWED_INTERACTIONS.includes(body?.interactionType)
      ? body.interactionType
      : "CHAT";
    const attachmentUrl =
      typeof body?.attachmentUrl === "string" && body.attachmentUrl.trim()
        ? body.attachmentUrl.trim()
        : undefined;

    if (body?.action === "create_thread") {
      const { counterpartId, title, targetType, initialMessage } = body;
      if (!counterpartId || !title || !initialMessage) {
        return NextResponse.json(
          { success: false, error: "Penerima, judul topik, dan pesan pembuka wajib diisi." },
          { status: 400 }
        );
      }

      const validTargetTypes = ["IDP", "PORTFOLIO_ITEM", "EVIDENCE", "GENERAL"];
      const resolvedTargetType = validTargetTypes.includes(targetType) ? targetType : "GENERAL";

      const result = await createDiscussionThread(user.id, user.role, {
        counterpartId: String(counterpartId),
        title: String(title),
        targetType: resolvedTargetType,
        initialMessage: String(initialMessage),
        interactionType,
        attachmentUrl,
      });

      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, discussionId: result.discussionId }, { status: 201 });
    }

    const { discussionId, message } = body;
    if (!discussionId || !message || String(message).trim() === "") {
      return NextResponse.json({ success: false, error: "Pesan komentar tidak boleh kosong." }, { status: 400 });
    }

    const result = await addDiscussionComment(
      user.id,
      String(discussionId),
      String(message),
      interactionType,
      attachmentUrl
    );
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 403 });
    }

    return NextResponse.json({ success: true, commentId: result.commentId }, { status: 201 });
  } catch (err) {
    console.error("Add comment error:", err);
    return NextResponse.json({ success: false, error: "Gagal mengirim komentar." }, { status: 500 });
  }
}
