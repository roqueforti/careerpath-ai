import { getDb } from "@/lib/db/client";
import { getUserAccountSettings } from "@/lib/services/account.service";
import { shouldRunPeriodicTask } from "@/lib/resilience/overload-guard";

export type NotificationDbType =
  | "FEEDBACK_RECEIVED"
  | "TASK_ASSIGNED"
  | "EVIDENCE_VALIDATED"
  | "DEADLINE_APPROACHING"
  | "SYSTEM";

export type NotificationPreferenceKey =
  | "notifyAssessment"
  | "notifyIdpDeadline"
  | "notifyMentorFeedback"
  | "notifyEvidence"
  | "notifyOpportunity";

export interface NotificationItem {
  id: string;
  type: NotificationDbType;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

/**
 * Inserts a persistent notification only when the user has enabled the matching workflow preference.
 */
export async function createPreferenceAwareNotification(params: {
  userId: string;
  type: NotificationDbType;
  preferenceKey?: NotificationPreferenceKey;
  title: string;
  message: string;
  linkUrl?: string | null;
}): Promise<boolean> {
  try {
    if (params.preferenceKey) {
      const settings = await getUserAccountSettings(params.userId);
      if (!settings[params.preferenceKey]) {
        return false;
      }
    }

    const db = getDb();
    const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await db.execute({
      sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url, is_read)
            VALUES (?, ?, ?, ?, ?, ?, 0);`,
      args: [id, params.userId, params.type, params.title, params.message, params.linkUrl || null],
    });
    return true;
  } catch (err) {
    console.error("Failed to create notification:", err);
    return false;
  }
}

/**
 * Scans approaching IDP activity deadlines and pending mentor task due dates (within 7 days)
 * and emits deduplicated DEADLINE_APPROACHING alerts when enabled by user preferences.
 */
export async function syncApproachingDeadlineNotifications(userId: string): Promise<void> {
  // Throttle repeated scans across rapid dashboard/bell refreshes per user (once every 10 minutes per warm instance)
  if (!shouldRunPeriodicTask(`deadline-sync:${userId}`, 10 * 60 * 1000)) {
    return;
  }

  const settings = await getUserAccountSettings(userId);
  if (!settings.notifyIdpDeadline) {
    return;
  }

  const db = getDb();
  const nowMs = Date.now();
  const windowFutureMs = nowMs + 7 * 24 * 60 * 60 * 1000;
  const recentPastMs = nowMs - 2 * 24 * 60 * 60 * 1000;

  const [activitiesRes, tasksRes, existingRes] = await Promise.all([
    db.execute({
      sql: `SELECT da.id, da.title, da.target_date
            FROM development_activities da
            JOIN development_plans dp ON da.plan_id = dp.id
            WHERE dp.user_id = ?
              AND dp.status = 'ACTIVE'
              AND da.status IN ('NOT_STARTED', 'IN_PROGRESS')
              AND da.target_date IS NOT NULL;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT id, title, due_date
            FROM mentoring_tasks
            WHERE mentee_id = ?
              AND status IN ('PENDING', 'SUBMITTED')
              AND due_date IS NOT NULL;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT title, link_url, created_at
            FROM notifications
            WHERE user_id = ? AND type = 'DEADLINE_APPROACHING';`,
      args: [userId],
    }),
  ]);

  const recentKeys = new Set(
    existingRes.rows
      .filter((r) => {
        const created = Date.parse(String(r.created_at));
        return Number.isNaN(created) || nowMs - created < 7 * 24 * 60 * 60 * 1000;
      })
      .map((r) => `${String(r.title)}::${String(r.link_url || "")}`)
  );

  for (const act of activitiesRes.rows) {
    const dueMs = Date.parse(String(act.target_date));
    if (Number.isNaN(dueMs) || dueMs > windowFutureMs || dueMs < recentPastMs) continue;

    const title = `Tenggat Aktivitas IDP: ${String(act.title).slice(0, 60)}`;
    const linkUrl = "/development-plans";
    const key = `${title}::${linkUrl}`;
    if (recentKeys.has(key)) continue;

    recentKeys.add(key);
    await db.execute({
      sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url, is_read)
            VALUES (?, ?, 'DEADLINE_APPROACHING', ?, ?, ?, 0);`,
      args: [
        `notif-dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId,
        title,
        `Aktivitas IDP dijadwalkan selesai pada ${String(act.target_date).slice(0, 10)}. Segera perbarui progres atau unggah bukti kompetensi.`,
        linkUrl,
      ],
    });
  }

  for (const task of tasksRes.rows) {
    const dueMs = Date.parse(String(task.due_date));
    if (Number.isNaN(dueMs) || dueMs > windowFutureMs || dueMs < recentPastMs) continue;

    const title = `Tenggat Tugas Mentor: ${String(task.title).slice(0, 60)}`;
    const linkUrl = "/mentoring";
    const key = `${title}::${linkUrl}`;
    if (recentKeys.has(key)) continue;

    recentKeys.add(key);
    await db.execute({
      sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url, is_read)
            VALUES (?, ?, 'DEADLINE_APPROACHING', ?, ?, ?, 0);`,
      args: [
        `notif-mt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId,
        title,
        `Tugas bimbingan memiliki batas waktu ${String(task.due_date).slice(0, 10)}. Periksa detail di Portal Mentoring.`,
        linkUrl,
      ],
    });
  }
}

export async function getUserNotifications(
  userId: string,
  limit = 20
): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
  await syncApproachingDeadlineNotifications(userId);

  const db = getDb();
  const [listRes, countRes] = await Promise.all([
    db.execute({
      sql: `SELECT id, type, title, message, link_url, is_read, created_at
            FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT ?;`,
      args: [userId, limit],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as cnt FROM notifications WHERE user_id = ? AND is_read = 0;`,
      args: [userId],
    }),
  ]);

  const notifications: NotificationItem[] = listRes.rows.map((n) => ({
    id: String(n.id),
    type: String(n.type) as NotificationDbType,
    title: String(n.title),
    message: String(n.message),
    linkUrl: n.link_url ? String(n.link_url) : null,
    isRead: Boolean(Number(n.is_read ?? 0)),
    createdAt: String(n.created_at),
  }));

  return {
    notifications,
    unreadCount: Number(countRes.rows[0]?.cnt ?? 0),
  };
}

