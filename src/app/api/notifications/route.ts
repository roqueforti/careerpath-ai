import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Autentikasi diperlukan." },
        { status: 401 }
      );
    }

    const db = getDb();
    const res = await db.execute({
      sql: `SELECT id, type, title, message, link_url, is_read, created_at
            FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 15;`,
      args: [user.id],
    });

    const notifications = res.rows.map((n) => ({
      id: String(n.id),
      type: String(n.type),
      title: String(n.title),
      message: String(n.message),
      linkUrl: n.link_url ? String(n.link_url) : null,
      isRead: Boolean(Number(n.is_read ?? 0)),
      createdAt: String(n.created_at),
    }));

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (err) {
    console.error("Notifications GET error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat notifikasi." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Autentikasi diperlukan." },
        { status: 401 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      notificationId?: string;
      markAll?: boolean;
    };

    const db = getDb();
    if (body.markAll) {
      await db.execute({
        sql: `UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0;`,
        args: [user.id],
      });
    } else if (body.notificationId) {
      await db.execute({
        sql: `UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?;`,
        args: [body.notificationId, user.id],
      });
    } else {
      return NextResponse.json(
        { success: false, error: "Parameter notificationId atau markAll diperlukan." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Notifications PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui status notifikasi." },
      { status: 500 }
    );
  }
}
