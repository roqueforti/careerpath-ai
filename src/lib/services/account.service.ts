import { getDb } from "@/lib/db/client";
import { logAudit } from "@/lib/services/audit.service";

export interface AccountSettingsData {
  preferredLanguage: "id" | "en";
  dashboardCompact: boolean;
  isPublicProfile: boolean;
  aiContextEnabled: boolean;
  mentorAccessEnabled: boolean;
  notifyAssessment: boolean;
  notifyIdpDeadline: boolean;
  notifyMentorFeedback: boolean;
  notifyEvidence: boolean;
  notifyOpportunity: boolean;
  updatedAt: string | null;
}

export type AccountSettingsUpdate = Partial<Omit<AccountSettingsData, "updatedAt">>;

export interface UnifiedAccountHistory {
  assessments: Array<{
    attemptId: string;
    assessmentTitle: string;
    assessmentType: string;
    primaryDimension: string;
    secondaryDimension: string | null;
    summary: string;
    completedAt: string;
  }>;
  careerRecommendations: Array<{
    id: string;
    occupationId: string;
    title: string;
    slug: string;
    category: string;
    matchScore: number;
    isTarget: boolean;
    isSaved: boolean;
    createdAt: string;
  }>;
  idps: Array<{
    id: string;
    title: string;
    status: string;
    progressPercentage: number;
    targetEndDate: string | null;
    activityCount: number;
    completedActivityCount: number;
    createdAt: string;
  }>;
  portfolio: Array<{
    id: string;
    title: string;
    category: string;
    role: string | null;
    evidenceCount: number;
    validatedCount: number;
    createdAt: string;
  }>;
  mentoring: Array<{
    id: string;
    recordType: "REQUEST" | "FEEDBACK" | "TASK";
    title: string;
    status: string;
    counterpartName: string | null;
    createdAt: string;
  }>;
  opportunities: Array<{
    id: string;
    opportunityId: string;
    title: string;
    type: string;
    organization: string;
    deadline: string | null;
    savedAt: string;
  }>;
}

function toBool(val: unknown, fallback = true): boolean {
  if (val === null || val === undefined) return fallback;
  return Number(val) !== 0 && val !== false;
}

/**
 * Loads account, privacy, and notification settings from user_settings + profiles.
 */
export async function getUserAccountSettings(userId: string): Promise<AccountSettingsData> {
  const db = getDb();
  const [settingsRes, profileRes] = await Promise.all([
    db.execute({
      sql: `SELECT preferred_language, dashboard_compact, ai_context_enabled, mentor_access_enabled,
                   notify_assessment, notify_idp_deadline, notify_mentor_feedback,
                   notify_evidence, notify_opportunity, updated_at
            FROM user_settings
            WHERE user_id = ?
            LIMIT 1;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT is_public FROM profiles WHERE id = ? LIMIT 1;`,
      args: [userId],
    }),
  ]);

  const row = settingsRes.rows[0];
  const prof = profileRes.rows[0];

  return {
    preferredLanguage: row?.preferred_language === "en" ? "en" : "id",
    dashboardCompact: toBool(row?.dashboard_compact, false),
    isPublicProfile: toBool(prof?.is_public, false),
    aiContextEnabled: toBool(row?.ai_context_enabled, true),
    mentorAccessEnabled: toBool(row?.mentor_access_enabled, true),
    notifyAssessment: toBool(row?.notify_assessment, true),
    notifyIdpDeadline: toBool(row?.notify_idp_deadline, true),
    notifyMentorFeedback: toBool(row?.notify_mentor_feedback, true),
    notifyEvidence: toBool(row?.notify_evidence, true),
    notifyOpportunity: toBool(row?.notify_opportunity, true),
    updatedAt: row?.updated_at ? String(row.updated_at) : null,
  };
}

/**
 * Persists account, privacy, and notification preferences across PostgreSQL and SQLite.
 */
export async function updateUserAccountSettings(
  userId: string,
  input: AccountSettingsUpdate
): Promise<AccountSettingsData> {
  const db = getDb();
  const current = await getUserAccountSettings(userId);

  const next: Omit<AccountSettingsData, "updatedAt"> = {
    preferredLanguage: input.preferredLanguage ?? current.preferredLanguage,
    dashboardCompact: input.dashboardCompact ?? current.dashboardCompact,
    isPublicProfile: input.isPublicProfile ?? current.isPublicProfile,
    aiContextEnabled: input.aiContextEnabled ?? current.aiContextEnabled,
    mentorAccessEnabled: input.mentorAccessEnabled ?? current.mentorAccessEnabled,
    notifyAssessment: input.notifyAssessment ?? current.notifyAssessment,
    notifyIdpDeadline: input.notifyIdpDeadline ?? current.notifyIdpDeadline,
    notifyMentorFeedback: input.notifyMentorFeedback ?? current.notifyMentorFeedback,
    notifyEvidence: input.notifyEvidence ?? current.notifyEvidence,
    notifyOpportunity: input.notifyOpportunity ?? current.notifyOpportunity,
  };

  // Upsert compatible with both SQLite and PostgreSQL via PgDatabaseClient translator
  await db.execute({
    sql: `DELETE FROM user_settings WHERE user_id = ?;`,
    args: [userId],
  });

  await db.execute({
    sql: `INSERT INTO user_settings (
            user_id, preferred_language, dashboard_compact, ai_context_enabled,
            mentor_access_enabled, notify_assessment, notify_idp_deadline,
            notify_mentor_feedback, notify_evidence, notify_opportunity, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);`,
    args: [
      userId,
      next.preferredLanguage,
      next.dashboardCompact ? 1 : 0,
      next.aiContextEnabled ? 1 : 0,
      next.mentorAccessEnabled ? 1 : 0,
      next.notifyAssessment ? 1 : 0,
      next.notifyIdpDeadline ? 1 : 0,
      next.notifyMentorFeedback ? 1 : 0,
      next.notifyEvidence ? 1 : 0,
      next.notifyOpportunity ? 1 : 0,
    ],
  });

  if (typeof input.isPublicProfile === "boolean") {
    await db.execute({
      sql: `UPDATE profiles SET is_public = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
      args: [next.isPublicProfile ? 1 : 0, userId],
    });
  }

  if (typeof input.aiContextEnabled === "boolean") {
    await db.execute({
      sql: `DELETE FROM user_consents WHERE user_id = ? AND consent_type = 'AI_CONTEXT_PERSONALIZATION';`,
      args: [userId],
    });
    await db.execute({
      sql: `INSERT INTO user_consents (id, user_id, consent_type, is_granted)
            VALUES (?, ?, 'AI_CONTEXT_PERSONALIZATION', ?);`,
      args: [`consent-ai-${userId}`, userId, next.aiContextEnabled ? 1 : 0],
    });
  }

  await logAudit(userId, "UPDATE_ACCOUNT_SETTINGS", "user_settings", userId, next);
  return getUserAccountSettings(userId);
}

/**
 * Aggregates real historical user records across all 6 CareerPath modules.
 */
export async function getUnifiedAccountHistory(userId: string): Promise<UnifiedAccountHistory> {
  const db = getDb();

  const [
    assessmentsRes,
    recsRes,
    savedCareersRes,
    profileTargetRes,
    idpRes,
    portfolioRes,
    mentorReqRes,
    mentorFeedbackRes,
    mentorTasksRes,
    oppRes,
  ] = await Promise.all([
    db.execute({
      sql: `SELECT r.attempt_id, a.title as assessment_title, a.assessment_type,
                   r.primary_dimension, r.secondary_dimension, r.summary,
                   COALESCE(att.completed_at, r.created_at) as completed_at
            FROM assessment_results r
            JOIN assessments a ON r.assessment_id = a.id
            LEFT JOIN assessment_attempts att ON r.attempt_id = att.id
            WHERE r.user_id = ?
            ORDER BY COALESCE(att.completed_at, r.created_at) DESC
            LIMIT 15;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT cr.id, cr.occupation_id, o.title, o.slug, o.category,
                   cr.match_score, cr.created_at
            FROM career_recommendations cr
            JOIN occupations o ON cr.occupation_id = o.id
            WHERE cr.user_id = ?
            ORDER BY cr.match_score DESC, cr.created_at DESC
            LIMIT 15;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT occupation_id FROM saved_careers WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT target_career_id FROM profiles WHERE id = ? LIMIT 1;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT p.id, p.title, p.status, p.progress_percentage, p.target_end_date, p.created_at,
                   COUNT(a.id) as activity_count,
                   SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_count
            FROM individual_development_plans p
            LEFT JOIN development_activities a ON a.plan_id = p.id
            WHERE p.user_id = ?
            GROUP BY p.id, p.title, p.status, p.progress_percentage, p.target_end_date, p.created_at
            ORDER BY p.created_at DESC
            LIMIT 15;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT pi.id, pi.title, pi.category, pi.role, pi.created_at,
                   COUNT(ef.id) as evidence_count,
                   SUM(CASE WHEN ef.validation_status = 'VALIDATED' THEN 1 ELSE 0 END) as validated_count
            FROM portfolio_items pi
            LEFT JOIN evidence_files ef ON ef.portfolio_item_id = pi.id
            WHERE pi.user_id = ?
            GROUP BY pi.id, pi.title, pi.category, pi.role, pi.created_at
            ORDER BY pi.created_at DESC
            LIMIT 15;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT mr.id, mr.topic, mr.status, mr.created_at,
                   CASE WHEN mr.mentee_id = ? THEN m.full_name ELSE s.full_name END as counterpart_name
            FROM mentoring_requests mr
            LEFT JOIN users m ON mr.mentor_id = m.id
            LEFT JOIN users s ON mr.mentee_id = s.id
            WHERE mr.mentee_id = ? OR mr.mentor_id = ?
            ORDER BY mr.created_at DESC
            LIMIT 10;`,
      args: [userId, userId, userId],
    }),
    db.execute({
      sql: `SELECT mf.id, mf.target_type, mf.rating, mf.created_at,
                   CASE WHEN mf.mentee_id = ? THEN m.full_name ELSE s.full_name END as counterpart_name
            FROM mentor_feedback mf
            LEFT JOIN users m ON mf.mentor_id = m.id
            LEFT JOIN users s ON mf.mentee_id = s.id
            WHERE mf.mentee_id = ? OR mf.mentor_id = ?
            ORDER BY mf.created_at DESC
            LIMIT 10;`,
      args: [userId, userId, userId],
    }),
    db.execute({
      sql: `SELECT mt.id, mt.title, mt.status, mt.created_at,
                   CASE WHEN mt.mentee_id = ? THEN m.full_name ELSE s.full_name END as counterpart_name
            FROM mentor_tasks mt
            LEFT JOIN users m ON mt.mentor_id = m.id
            LEFT JOIN users s ON mt.mentee_id = s.id
            WHERE mt.mentee_id = ? OR mt.mentor_id = ?
            ORDER BY mt.created_at DESC
            LIMIT 10;`,
      args: [userId, userId, userId],
    }),
    db.execute({
      sql: `SELECT so.id, so.opportunity_id, o.title, o.type, o.organization, o.deadline, so.created_at
            FROM saved_opportunities so
            JOIN opportunities o ON so.opportunity_id = o.id
            WHERE so.user_id = ?
            ORDER BY so.created_at DESC
            LIMIT 15;`,
      args: [userId],
    }),
  ]);

  const savedSet = new Set(savedCareersRes.rows.map((r) => String(r.occupation_id)));
  const targetId = profileTargetRes.rows[0]?.target_career_id
    ? String(profileTargetRes.rows[0].target_career_id)
    : null;

  const mentoringCombined: UnifiedAccountHistory["mentoring"] = [
    ...mentorReqRes.rows.map((r) => ({
      id: String(r.id),
      recordType: "REQUEST" as const,
      title: String(r.topic),
      status: String(r.status),
      counterpartName: r.counterpart_name ? String(r.counterpart_name) : null,
      createdAt: String(r.created_at),
    })),
    ...mentorFeedbackRes.rows.map((r) => ({
      id: String(r.id),
      recordType: "FEEDBACK" as const,
      title: `Umpan Balik ${String(r.target_type)}${r.rating ? ` (${Number(r.rating)}/5)` : ""}`,
      status: "RECORDED",
      counterpartName: r.counterpart_name ? String(r.counterpart_name) : null,
      createdAt: String(r.created_at),
    })),
    ...mentorTasksRes.rows.map((r) => ({
      id: String(r.id),
      recordType: "TASK" as const,
      title: String(r.title),
      status: String(r.status),
      counterpartName: r.counterpart_name ? String(r.counterpart_name) : null,
      createdAt: String(r.created_at),
    })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return {
    assessments: assessmentsRes.rows.map((r) => ({
      attemptId: String(r.attempt_id),
      assessmentTitle: String(r.assessment_title),
      assessmentType: String(r.assessment_type),
      primaryDimension: String(r.primary_dimension),
      secondaryDimension: r.secondary_dimension ? String(r.secondary_dimension) : null,
      summary: String(r.summary),
      completedAt: String(r.completed_at),
    })),
    careerRecommendations: recsRes.rows.map((r) => {
      const occId = String(r.occupation_id);
      return {
        id: String(r.id),
        occupationId: occId,
        title: String(r.title),
        slug: String(r.slug),
        category: String(r.category),
        matchScore: Number(r.match_score || 0),
        isTarget: occId === targetId,
        isSaved: savedSet.has(occId),
        createdAt: String(r.created_at),
      };
    }),
    idps: idpRes.rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      status: String(r.status),
      progressPercentage: Number(r.progress_percentage || 0),
      targetEndDate: r.target_end_date ? String(r.target_end_date) : null,
      activityCount: Number(r.activity_count || 0),
      completedActivityCount: Number(r.completed_count || 0),
      createdAt: String(r.created_at),
    })),
    portfolio: portfolioRes.rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      category: String(r.category),
      role: r.role ? String(r.role) : null,
      evidenceCount: Number(r.evidence_count || 0),
      validatedCount: Number(r.validated_count || 0),
      createdAt: String(r.created_at),
    })),
    mentoring: mentoringCombined.slice(0, 15),
    opportunities: oppRes.rows.map((r) => ({
      id: String(r.id),
      opportunityId: String(r.opportunity_id),
      title: String(r.title),
      type: String(r.type),
      organization: String(r.organization),
      deadline: r.deadline ? String(r.deadline) : null,
      savedAt: String(r.created_at),
    })),
  };
}

