import { NextResponse } from "next/server";
import {
  deleteAiConversation,
  getConversationMessagesForUser,
} from "@/lib/services/ai.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const result = await getConversationMessagesForUser(user.id, id);

    if (!result.allowed) {
      return NextResponse.json(
        { success: false, error: result.statusCode === 404 ? "Percakapan tidak ditemukan." : "Akses ditolak." },
        { status: result.statusCode || 403 }
      );
    }

    return NextResponse.json({ success: true, messages: result.messages });
  } catch (err) {
    console.error("Get conversation messages error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat riwayat pesan." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const result = await deleteAiConversation(user.id, id);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: result.statusCode || 403 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete conversation error:", err);
    return NextResponse.json({ success: false, error: "Gagal menghapus percakapan." }, { status: 500 });
  }
}
