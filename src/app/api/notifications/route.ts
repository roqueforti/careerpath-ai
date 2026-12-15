import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { getUserNotifications } from "@/lib/services/notification.service";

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

    const { notifications, unreadCount } = await getUserNotifications(user.id, 20);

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
