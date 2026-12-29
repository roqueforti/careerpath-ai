import { getDb } from "../db/client";
import { cachedFetch } from "../cache/server-cache";
import { ensureLearningResourcesSeeded } from "../db/seed";
import { recalculateCareerMaturity } from "./analytics.service";
import { logAudit } from "./audit.service";

export interface IdpGoal {
  id: string;
  title: string;
  targetCompetency?: string;
  metric: string;
  status: "ACTIVE" | "ACHIEVED";
}

export interface ActivityEvidenceItem {
  id: string;
  title: string;
  fileUrl: string;
  validationStatus: string;
  reviewFeedback?: string | null;
  portfolioItemId?: string | null;
  createdAt: string;
}

export interface IdpActivity {
  id: string;
  planId: string;
  competencyId?: string | null;
  competencyName?: string | null;
  title: string;
  description: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  targetDate: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  successIndicators: string;
  linkedEvidence: ActivityEvidenceItem[];
}

export interface IdpMilestone {
  id: string;
  planId: string;
  activityId?: string | null;
  activityTitle?: string | null;
  title: string;
  dueDate: string;
  isCompleted: boolean;
  completedAt?: string | null;
}

export interface ActivityProgressLogItem {
  id: string;
  activityId: string;
  activityTitle: string;
  statusBefore: string;
  statusAfter: string;
  notes: string | null;
  loggedAt: string;
}

export interface MentorFeedbackItem {
  id: string;
  mentorId: string;
  mentorName: string;
  targetType: string;
  targetId: string;
  feedbackText: string;
  rating: number | null;
  createdAt: string;
}

export interface IdpDiscussionComment {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  message: string;
  createdAt: string;
}

export interface IdpDiscussionThread {
  id: string;
  title: string;
  createdAt: string;
  comments: IdpDiscussionComment[];
}

export interface LearningResourceItem {
  id: string;
  competencyId: string;
  competencyName: string;
  title: string;
  resourceType: "COURSE" | "ARTICLE" | "PROJECT_LAB" | "CERTIFICATION" | "VIDEO";
  provider: string;
  url: string;
  estimatedHours: number;
  difficultyLevel: "BASIC" | "INTERMEDIATE" | "ADVANCED";
  description: string;
}

export interface CompetencyCatalogItem {
  id: string;
  name: string;
  code: string;
  category: string;
  description: string;
}

export interface DevelopmentRecommendation {
  competencyId: string;
  competencyName: string;
  expectedLevel: string;
  importance: string;
  gapReason: string;
  suggestedActivityTitle: string;
  suggestedSuccessIndicator: string;
  resources: LearningResourceItem[];
}

export interface DevelopmentPlanDetail {
  id: string;
  userId: string;
  targetCareerId: string;
  targetCareerTitle: string;
  title: string;
  rationale: string;
  status: "DRAFT" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
  progressPercentage: number;
  targetEndDate: string;
  createdAt: string;
  goals: IdpGoal[];
  activities: IdpActivity[];
  milestones: IdpMilestone[];
  progressLogs: ActivityProgressLogItem[];
  mentorFeedback: MentorFeedbackItem[];
  discussions: IdpDiscussionThread[];
}

async function recalculatePlanProgress(planId: string): Promise<number> {
  const db = getDb();
  const allActs = await db.execute({
    sql: `SELECT status FROM development_activities WHERE plan_id = ?;`,
    args: [planId],
  });

  const activeRows = allActs.rows.filter((r) => String(r.status) !== "CANCELLED");
  const total = activeRows.length;
  const completedCount = activeRows.filter((r) => String(r.status) === "COMPLETED").length;
  const newPercentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  await db.execute({
    sql: `UPDATE development_plans SET progress_percentage = ?, updated_at = datetime('now') WHERE id = ?;`,
    args: [newPercentage, planId],
  });

  return newPercentage;
}

function parseGoalsJson(raw: unknown): IdpGoal[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(String(raw));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((g) => g && typeof g.title === "string")
      .map((g, i) => ({
        id: typeof g.id === "string" ? g.id : `goal-${i + 1}`,
        title: String(g.title),
        targetCompetency: g.targetCompetency ? String(g.targetCompetency) : undefined,
        metric: g.metric ? String(g.metric) : "",
        status: g.status === "ACHIEVED" ? "ACHIEVED" : "ACTIVE",
      }));
  } catch {
    return [];
  }
}

export async function getUserActiveIdp(userId: string): Promise<DevelopmentPlanDetail | null> {
  const db = getDb();
  const planRes = await db.execute({
    sql: `SELECT p.*, o.title as target_career_title 
          FROM development_plans p 
          JOIN occupations o ON p.target_career_id = o.id 
          WHERE p.user_id = ? AND p.status IN ('ACTIVE', 'DRAFT')
          ORDER BY CASE p.status WHEN 'ACTIVE' THEN 1 ELSE 2 END, p.created_at DESC 
          LIMIT 1;`,
    args: [userId],
  });

  if (planRes.rows.length === 0) return null;
  const planRow = planRes.rows[0];
  const planId = String(planRow.id);

  const [actRes, evidRes, msRes, logRes, fbRes, discRes] = await Promise.all([
    db.execute({
      sql: `SELECT a.*, c.name as competency_name 
            FROM development_activities a 
            LEFT JOIN competencies c ON a.competency_id = c.id 
            WHERE a.plan_id = ? 
            ORDER BY 
              CASE a.priority WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END, 
              a.target_date ASC;`,
      args: [planId],
    }),
    db.execute({
      sql: `SELECT ef.*
            FROM evidence_files ef
            JOIN development_activities da ON ef.activity_id = da.id
            WHERE da.plan_id = ? AND ef.user_id = ?
            ORDER BY ef.created_at DESC;`,
      args: [planId, userId],
    }),
    db.execute({
      sql: `SELECT m.*, a.title as activity_title
            FROM idp_milestones m
            LEFT JOIN development_activities a ON m.activity_id = a.id
            WHERE m.plan_id = ?
            ORDER BY m.is_completed ASC, m.due_date ASC;`,
      args: [planId],
    }),
    db.execute({
      sql: `SELECT l.*, a.title as activity_title
            FROM activity_progress_logs l
            JOIN development_activities a ON l.activity_id = a.id
            WHERE a.plan_id = ?
            ORDER BY l.logged_at DESC
            LIMIT 25;`,
      args: [planId],
    }),
    db.execute({
      sql: `SELECT mf.*, u.full_name as mentor_name
            FROM mentor_feedback mf
            JOIN users u ON mf.mentor_id = u.id
            WHERE mf.mentee_id = ? AND mf.target_type = 'IDP' AND mf.target_id = ?
            ORDER BY mf.created_at DESC;`,
      args: [userId, planId],
    }),
    db.execute({
      sql: `SELECT id, title, created_at
            FROM mentoring_discussions
            WHERE mentee_id = ? AND target_type = 'IDP' AND (target_id = ? OR target_id IS NULL)
            ORDER BY created_at DESC;`,
      args: [userId, planId],
    }),
  ]);

  const evidenceByActivity = new Map<string, ActivityEvidenceItem[]>();
  for (const e of evidRes.rows) {
    const actId = e.activity_id ? String(e.activity_id) : "";
    if (!actId) continue;
    const list = evidenceByActivity.get(actId) ?? [];
    list.push({
      id: String(e.id),
      title: String(e.title),
      fileUrl: String(e.file_url),
      validationStatus: String(e.validation_status),
      reviewFeedback: e.review_feedback ? String(e.review_feedback) : null,
      portfolioItemId: e.portfolio_item_id ? String(e.portfolio_item_id) : null,
      createdAt: String(e.created_at),
    });
    evidenceByActivity.set(actId, list);
  }

  const activities: IdpActivity[] = actRes.rows.map((r) => {
    const actId = String(r.id);
    return {
      id: actId,
      planId: String(r.plan_id),
      competencyId: r.competency_id ? String(r.competency_id) : null,
      competencyName: r.competency_name ? String(r.competency_name) : null,
      title: String(r.title),
      description: String(r.description),
      priority: r.priority as IdpActivity["priority"],
      targetDate: String(r.target_date),
      status: r.status as IdpActivity["status"],
      successIndicators: String(r.success_indicators),
      linkedEvidence: evidenceByActivity.get(actId) ?? [],
    };
  });

  const discussions: IdpDiscussionThread[] = [];
  for (const d of discRes.rows) {
    const commRes = await db.execute({
      sql: `SELECT mc.*, u.full_name as user_name, u.role as user_role
            FROM mentoring_comments mc
            JOIN users u ON mc.user_id = u.id
            WHERE mc.discussion_id = ?
            ORDER BY mc.created_at ASC;`,
      args: [String(d.id)],
    });

    discussions.push({
      id: String(d.id),
      title: String(d.title),
      createdAt: String(d.created_at),
      comments: commRes.rows.map((c) => ({
        id: String(c.id),
        userId: String(c.user_id),
        userName: String(c.user_name),
        userRole: String(c.user_role),
        message: String(c.message),
        createdAt: String(c.created_at),
      })),
    });
  }

  return {
    id: planId,
    userId: String(planRow.user_id),
    targetCareerId: String(planRow.target_career_id),
    targetCareerTitle: String(planRow.target_career_title),
    title: String(planRow.title),
    rationale: String(planRow.rationale),
    status: planRow.status as DevelopmentPlanDetail["status"],
    progressPercentage: Number(planRow.progress_percentage),
    targetEndDate: String(planRow.target_end_date),
    createdAt: String(planRow.created_at),
    goals: parseGoalsJson(planRow.goals_json),
    activities,
    milestones: msRes.rows.map((m) => ({
      id: String(m.id),
      planId: String(m.plan_id),
      activityId: m.activity_id ? String(m.activity_id) : null,
      activityTitle: m.activity_title ? String(m.activity_title) : null,
      title: String(m.title),
      dueDate: String(m.due_date),
      isCompleted: Boolean(m.is_completed),
      completedAt: m.completed_at ? String(m.completed_at) : null,
    })),
    progressLogs: logRes.rows.map((l) => ({
      id: String(l.id),
      activityId: String(l.activity_id),
      activityTitle: String(l.activity_title),
      statusBefore: String(l.status_before),
      statusAfter: String(l.status_after),
      notes: l.notes ? String(l.notes) : null,
      loggedAt: String(l.logged_at),
    })),
    mentorFeedback: fbRes.rows.map((f) => ({
      id: String(f.id),
      mentorId: String(f.mentor_id),
      mentorName: String(f.mentor_name),
      targetType: String(f.target_type),
      targetId: String(f.target_id),
      feedbackText: String(f.feedback_text),
      rating: f.rating !== null && f.rating !== undefined ? Number(f.rating) : null,
      createdAt: String(f.created_at),
    })),
    discussions,
  };
}

export async function getUserPlanHistory(userId: string): Promise<
  Array<{
    id: string;
    title: string;
    targetCareerTitle: string;
    status: string;
    progressPercentage: number;
    targetEndDate: string;
    createdAt: string;
  }>
> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT p.id, p.title, p.status, p.progress_percentage, p.target_end_date, p.created_at, o.title as target_career_title
          FROM development_plans p
          JOIN occupations o ON p.target_career_id = o.id
          WHERE p.user_id = ?
          ORDER BY p.created_at DESC
          LIMIT 10;`,
    args: [userId],
  });

  return res.rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    targetCareerTitle: String(r.target_career_title),
    status: String(r.status),
    progressPercentage: Number(r.progress_percentage ?? 0),
    targetEndDate: String(r.target_end_date),
    createdAt: String(r.created_at),
  }));
}

export async function getLearningResources(competencyIds?: string[]): Promise<LearningResourceItem[]> {
  await ensureLearningResourcesSeeded();
  const db = getDb();

  let sql = `SELECT lr.*, c.name as competency_name
             FROM learning_resources lr
             JOIN competencies c ON lr.competency_id = c.id`;
  const args: string[] = [];

  if (competencyIds && competencyIds.length > 0) {
    const placeholders = competencyIds.map(() => "?").join(",");
    sql += ` WHERE lr.competency_id IN (${placeholders})`;
    args.push(...competencyIds);
  }

  sql += ` ORDER BY c.name ASC, lr.estimated_hours ASC;`;
  const res = await db.execute({ sql, args });

  return res.rows.map((r) => ({
    id: String(r.id),
    competencyId: String(r.competency_id),
    competencyName: String(r.competency_name),
    title: String(r.title),
    resourceType: r.resource_type as LearningResourceItem["resourceType"],
    provider: String(r.provider),
    url: String(r.url),
    estimatedHours: Number(r.estimated_hours ?? 4),
    difficultyLevel: r.difficulty_level as LearningResourceItem["difficultyLevel"],
    description: String(r.description),
  }));
}

export async function getCompetenciesCatalog(): Promise<CompetencyCatalogItem[]> {
  return cachedFetch(
    "catalog:competencies",
    180_000,
    async () => {
      const db = getDb();
      const res = await db.execute({
        sql: `SELECT id, name, code, category, description FROM competencies ORDER BY name ASC;`,
        args: [],
      });
      return res.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        code: String(r.code),
        category: String(r.category),
        description: String(r.description),
      }));
    },
    { staleTtlMs: 600_000 }
  );
}

export async function getDevelopmentRecommendations(userId: string): Promise<{
  targetCareerId: string | null;
  targetCareerTitle: string | null;
  completionPercentage: number;
  acquiredSkills: Array<{ competencyId: string; name: string; tier: string }>;
  gapRecommendations: DevelopmentRecommendation[];
}> {
  const db = getDb();
  await ensureLearningResourcesSeeded();

  const pRes = await db.execute({
    sql: `SELECT p.target_career_id, o.title as target_title
          FROM profiles p
          LEFT JOIN occupations o ON p.target_career_id = o.id
          WHERE p.id = ?;`,
    args: [userId],
  });

  const targetCareerId = pRes.rows[0]?.target_career_id
    ? String(pRes.rows[0].target_career_id)
    : null;
  const targetCareerTitle = pRes.rows[0]?.target_title
    ? String(pRes.rows[0].target_title)
    : null;

  if (!targetCareerId) {
    return {
      targetCareerId: null,
      targetCareerTitle: null,
      completionPercentage: 0,
      acquiredSkills: [],
      gapRecommendations: [],
    };
  }

  const [reqRes, userCompRes, allResources] = await Promise.all([
    db.execute({
      sql: `SELECT c.id, c.name, c.category, oc.expected_level, oc.importance
            FROM occupation_competencies oc
            JOIN competencies c ON oc.competency_id = c.id
            WHERE oc.occupation_id = ?
            ORDER BY CASE oc.importance WHEN 'CRITICAL' THEN 1 WHEN 'IMPORTANT' THEN 2 ELSE 3 END, c.name ASC;`,
      args: [targetCareerId],
    }),
    db.execute({
      sql: `SELECT ce.competency_id, ce.tier, c.name
            FROM competency_evidence ce
            JOIN competencies c ON ce.competency_id = c.id
            WHERE ce.user_id = ?;`,
      args: [userId],
    }),
    getLearningResources(),
  ]);

  const userCompMap = new Map<string, { name: string; tier: string }>();
  for (const r of userCompRes.rows) {
    userCompMap.set(String(r.competency_id), {
      name: String(r.name),
      tier: String(r.tier),
    });
  }

  const acquiredSkills: Array<{ competencyId: string; name: string; tier: string }> = [];
  const gapRecommendations: DevelopmentRecommendation[] = [];

  for (const req of reqRes.rows) {
    const cid = String(req.id);
    const cname = String(req.name);
    const expectedLevel = String(req.expected_level);
    const importance = String(req.importance);
    const existing = userCompMap.get(cid);

    if (existing && existing.tier !== "CLAIMED") {
      acquiredSkills.push({ competencyId: cid, name: cname, tier: existing.tier });
    } else {
      const matchedResources = allResources.filter((lr) => lr.competencyId === cid);
      const isClaimedOnly = existing?.tier === "CLAIMED";
      gapRecommendations.push({
        competencyId: cid,
        competencyName: cname,
        expectedLevel,
        importance,
        gapReason: isClaimedOnly
          ? `Baru berstatus klaim (CLAIMED); perlu bukti karya terverifikasi di PROVE untuk mencapai level ${expectedLevel}.`
          : `Belum ada bukti kompetensi untuk standar ${expectedLevel} (${importance}) pada target ${targetCareerTitle}.`,
        suggestedActivityTitle: isClaimedOnly
          ? `Bangun Portofolio & Bukti Terverifikasi: ${cname}`
          : `Pelatihan Terarah & Praktik: ${cname}`,
        suggestedSuccessIndicator: `Unggah artefak proyek/sertifikat ke PROVE untuk memvalidasi ${cname} (${expectedLevel}).`,
        resources: matchedResources,
      });
    }
  }

  const total = reqRes.rows.length;
  const completionPercentage =
    total > 0 ? Math.round((acquiredSkills.length / total) * 100) : 0;

  return {
    targetCareerId,
    targetCareerTitle,
    completionPercentage,
    acquiredSkills,
    gapRecommendations,
  };
}

export async function createDevelopmentPlan(
  userId: string,
  data: {
    targetCareerId: string;
    title: string;
    rationale: string;
    targetEndDate: string;
    status?: "DRAFT" | "ACTIVE";
    goals?: IdpGoal[];
    activities: Array<{
      title: string;
      description: string;
      priority: "HIGH" | "MEDIUM" | "LOW";
      targetDate: string;
      competencyId?: string | null;
      successIndicators: string;
    }>;
    milestones?: Array<{
      title: string;
      dueDate: string;
    }>;
  }
): Promise<{ success: boolean; planId?: string; error?: string }> {
  const db = getDb();

  const occCheck = await db.execute({
    sql: `SELECT id FROM occupations WHERE id = ?;`,
    args: [data.targetCareerId],
  });
  if (occCheck.rows.length === 0) {
    return { success: false, error: "Target karier tidak ditemukan." };
  }

  const planId = `plan-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const initialStatus = data.status === "DRAFT" ? "DRAFT" : "ACTIVE";

  await db.execute({
    sql: `UPDATE development_plans SET status = 'ARCHIVED', updated_at = datetime('now') WHERE user_id = ? AND status IN ('ACTIVE', 'DRAFT');`,
    args: [userId],
  });

  await db.execute({
    sql: `INSERT INTO development_plans (id, user_id, target_career_id, title, rationale, status, progress_percentage, target_end_date, goals_json) 
          VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?);`,
    args: [
      planId,
      userId,
      data.targetCareerId,
      data.title,
      data.rationale,
      initialStatus,
      data.targetEndDate,
      data.goals ? JSON.stringify(data.goals) : JSON.stringify([]),
    ],
  });

  const createdActivityIds: string[] = [];
  for (const act of data.activities) {
    const actId = `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    await db.execute({
      sql: `INSERT INTO development_activities (id, plan_id, competency_id, title, description, priority, target_date, status, success_indicators) 
            VALUES (?, ?, ?, ?, ?, ?, ?, 'NOT_STARTED', ?);`,
      args: [
        actId,
        planId,
        act.competencyId || null,
        act.title,
        act.description,
        act.priority,
        act.targetDate,
        act.successIndicators,
      ],
    });
    createdActivityIds.push(actId);
  }

  if (data.milestones && data.milestones.length > 0) {
    for (let i = 0; i < data.milestones.length; i++) {
      const m = data.milestones[i];
      const msId = `ms-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      await db.execute({
        sql: `INSERT INTO idp_milestones (id, plan_id, activity_id, title, due_date, is_completed) VALUES (?, ?, ?, ?, ?, 0);`,
        args: [msId, planId, createdActivityIds[i] ?? null, m.title, m.dueDate],
      });
    }
  }

  await logAudit(userId, "IDP_CREATED", "development_plans", planId, { title: data.title });
  await recalculateCareerMaturity(userId);

  return { success: true, planId };
}

export async function updateDevelopmentPlan(
  userId: string,
  planId: string,
  updates: {
    title?: string;
    rationale?: string;
    targetEndDate?: string;
    status?: "DRAFT" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
    targetCareerId?: string;
    goals?: IdpGoal[];
  }
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT * FROM development_plans WHERE id = ?;`,
    args: [planId],
  });

  if (existing.rows.length === 0) {
    return { success: false, error: "IDP tidak ditemukan." };
  }
  const row = existing.rows[0];
  if (String(row.user_id) !== userId) {
    return { success: false, error: "Akses ditolak." };
  }

  if (updates.targetCareerId) {
    const occCheck = await db.execute({
      sql: `SELECT id FROM occupations WHERE id = ?;`,
      args: [updates.targetCareerId],
    });
    if (occCheck.rows.length === 0) {
      return { success: false, error: "Target karier tidak ditemukan." };
    }
  }

  await db.execute({
    sql: `UPDATE development_plans
          SET title = ?, rationale = ?, target_end_date = ?, status = ?, target_career_id = ?, goals_json = ?, updated_at = datetime('now')
          WHERE id = ?;`,
    args: [
      updates.title?.trim() || String(row.title),
      updates.rationale?.trim() || String(row.rationale),
      updates.targetEndDate || String(row.target_end_date),
      updates.status || String(row.status),
      updates.targetCareerId || String(row.target_career_id),
      updates.goals !== undefined ? JSON.stringify(updates.goals) : row.goals_json ? String(row.goals_json) : "[]",
      planId,
    ],
  });

  await logAudit(userId, "IDP_UPDATED", "development_plans", planId, { status: updates.status });
  await recalculateCareerMaturity(userId);

  return { success: true };
}

export async function addActivityToPlan(
  userId: string,
  planId: string,
  act: {
    title: string;
    description: string;
    priority: "HIGH" | "MEDIUM" | "LOW";
    targetDate: string;
    competencyId?: string | null;
    successIndicators: string;
  }
): Promise<{ success: boolean; activityId?: string; newProgressPercentage?: number; error?: string }> {
  const db = getDb();
  const planCheck = await db.execute({
    sql: `SELECT user_id FROM development_plans WHERE id = ?;`,
    args: [planId],
  });

  if (planCheck.rows.length === 0 || String(planCheck.rows[0].user_id) !== userId) {
    return { success: false, error: "IDP tidak ditemukan atau akses ditolak." };
  }

  const actId = `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO development_activities (id, plan_id, competency_id, title, description, priority, target_date, status, success_indicators)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'NOT_STARTED', ?);`,
    args: [
      actId,
      planId,
      act.competencyId || null,
      act.title,
      act.description,
      act.priority,
      act.targetDate,
      act.successIndicators,
    ],
  });

  const newProgressPercentage = await recalculatePlanProgress(planId);
  await logAudit(userId, "IDP_ACTIVITY_ADDED", "development_activities", actId, { planId, title: act.title });
  await recalculateCareerMaturity(userId);

  return { success: true, activityId: actId, newProgressPercentage };
}

export async function updateActivityStatus(
  userId: string,
  activityId: string,
  newStatus: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED",
  notes?: string
): Promise<{ success: boolean; newProgressPercentage?: number }> {
  const db = getDb();

  const actRes = await db.execute({
    sql: `SELECT a.*, p.user_id, p.id as plan_id 
          FROM development_activities a 
          JOIN development_plans p ON a.plan_id = p.id 
          WHERE a.id = ?;`,
    args: [activityId],
  });

  if (actRes.rows.length === 0) return { success: false };
  const act = actRes.rows[0];

  if (String(act.user_id) !== userId) {
    return { success: false };
  }

  const oldStatus = String(act.status);
  const planId = String(act.plan_id);

  await db.execute({
    sql: `UPDATE development_activities SET status = ?, updated_at = datetime('now') WHERE id = ?;`,
    args: [newStatus, activityId],
  });

  await db.execute({
    sql: `INSERT INTO activity_progress_logs (id, activity_id, status_before, status_after, notes) VALUES (?, ?, ?, ?, ?);`,
    args: [
      `log-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      activityId,
      oldStatus,
      newStatus,
      notes?.trim() || `Status diubah menjadi ${newStatus}`,
    ],
  });

  const newPercentage = await recalculatePlanProgress(planId);
  await recalculateCareerMaturity(userId);

  return { success: true, newProgressPercentage: newPercentage };
}

export async function updateActivityDetails(
  userId: string,
  activityId: string,
  updates: {
    title?: string;
    description?: string;
    priority?: "HIGH" | "MEDIUM" | "LOW";
    targetDate?: string;
    competencyId?: string | null;
    successIndicators?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const actRes = await db.execute({
    sql: `SELECT a.*, p.user_id
          FROM development_activities a
          JOIN development_plans p ON a.plan_id = p.id
          WHERE a.id = ?;`,
    args: [activityId],
  });
  if (actRes.rows.length === 0 || String(actRes.rows[0].user_id) !== userId) {
    return { success: false, error: "Aktivitas tidak ditemukan atau akses ditolak." };
  }
  const row = actRes.rows[0];

  await db.execute({
    sql: `UPDATE development_activities
          SET title = ?, description = ?, priority = ?, target_date = ?, competency_id = ?, success_indicators = ?, updated_at = datetime('now')
          WHERE id = ?;`,
    args: [
      updates.title?.trim() || String(row.title),
      updates.description?.trim() || String(row.description),
      updates.priority || String(row.priority),
      updates.targetDate || String(row.target_date),
      updates.competencyId !== undefined ? updates.competencyId : row.competency_id ? String(row.competency_id) : null,
      updates.successIndicators?.trim() || String(row.success_indicators),
      activityId,
    ],
  });

  return { success: true };
}

export async function deleteActivity(
  userId: string,
  activityId: string
): Promise<{ success: boolean; newProgressPercentage?: number; error?: string }> {
  const db = getDb();
  const actRes = await db.execute({
    sql: `SELECT a.plan_id, p.user_id
          FROM development_activities a
          JOIN development_plans p ON a.plan_id = p.id
          WHERE a.id = ?;`,
    args: [activityId],
  });

  if (actRes.rows.length === 0 || String(actRes.rows[0].user_id) !== userId) {
    return { success: false, error: "Aktivitas tidak ditemukan atau akses ditolak." };
  }

  const planId = String(actRes.rows[0].plan_id);
  await db.execute({ sql: `DELETE FROM development_activities WHERE id = ?;`, args: [activityId] });

  const newProgressPercentage = await recalculatePlanProgress(planId);
  await recalculateCareerMaturity(userId);

  return { success: true, newProgressPercentage };
}

export async function createMilestone(
  userId: string,
  planId: string,
  data: { title: string; dueDate: string; activityId?: string | null }
): Promise<{ success: boolean; milestoneId?: string; error?: string }> {
  const db = getDb();
  const check = await db.execute({
    sql: `SELECT user_id FROM development_plans WHERE id = ?;`,
    args: [planId],
  });
  if (check.rows.length === 0 || String(check.rows[0].user_id) !== userId) {
    return { success: false, error: "IDP tidak ditemukan atau akses ditolak." };
  }

  const msId = `ms-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO idp_milestones (id, plan_id, activity_id, title, due_date, is_completed) VALUES (?, ?, ?, ?, ?, 0);`,
    args: [msId, planId, data.activityId || null, data.title, data.dueDate],
  });

  await logAudit(userId, "IDP_MILESTONE_CREATED", "idp_milestones", msId, { planId, title: data.title });
  return { success: true, milestoneId: msId };
}

export async function toggleMilestone(
  userId: string,
  milestoneId: string,
  isCompleted: boolean
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const check = await db.execute({
    sql: `SELECT m.id, p.user_id
          FROM idp_milestones m
          JOIN development_plans p ON m.plan_id = p.id
          WHERE m.id = ?;`,
    args: [milestoneId],
  });
  if (check.rows.length === 0 || String(check.rows[0].user_id) !== userId) {
    return { success: false, error: "Milestone tidak ditemukan atau akses ditolak." };
  }

  await db.execute({
    sql: `UPDATE idp_milestones
          SET is_completed = ?, completed_at = CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END
          WHERE id = ?;`,
    args: [isCompleted ? 1 : 0, isCompleted ? 1 : 0, milestoneId],
  });

  await recalculateCareerMaturity(userId);
  return { success: true };
}

export async function deleteMilestone(
  userId: string,
  milestoneId: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const check = await db.execute({
    sql: `SELECT m.id, p.user_id
          FROM idp_milestones m
          JOIN development_plans p ON m.plan_id = p.id
          WHERE m.id = ?;`,
    args: [milestoneId],
  });
  if (check.rows.length === 0 || String(check.rows[0].user_id) !== userId) {
    return { success: false, error: "Milestone tidak ditemukan atau akses ditolak." };
  }

  await db.execute({ sql: `DELETE FROM idp_milestones WHERE id = ?;`, args: [milestoneId] });
  return { success: true };
}

/**
 * Connects a DEVELOP activity directly to PROVE:
 * creates a portfolio artifact + evidence_files row linked via activity_id,
 * upgrades competency_evidence to EVIDENCE_BACKED, and optionally marks activity completed.
 */
export async function submitActivityEvidence(
  userId: string,
  activityId: string,
  data: {
    evidenceTitle: string;
    evidenceUrl: string;
    portfolioDescription?: string;
    portfolioCategory?: "PROJECT" | "CERTIFICATE" | "EXPERIENCE" | "ORGANIZATION" | "WRITING";
    competencyId?: string | null;
    markActivityCompleted?: boolean;
  }
): Promise<{ success: boolean; evidenceId?: string; portfolioItemId?: string; error?: string }> {
  const db = getDb();
  const actRes = await db.execute({
    sql: `SELECT a.*, p.user_id, p.id as plan_id
          FROM development_activities a
          JOIN development_plans p ON a.plan_id = p.id
          WHERE a.id = ?;`,
    args: [activityId],
  });

  if (actRes.rows.length === 0 || String(actRes.rows[0].user_id) !== userId) {
    return { success: false, error: "Aktivitas IDP tidak ditemukan atau akses ditolak." };
  }
  const act = actRes.rows[0];
  const resolvedCompetencyId =
    data.competencyId || (act.competency_id ? String(act.competency_id) : null);

  // Ensure portfolio exists
  let portRes = await db.execute({
    sql: `SELECT id FROM portfolios WHERE user_id = ?;`,
    args: [userId],
  });
  if (portRes.rows.length === 0) {
    const newPortId = `port-${userId}`;
    await db.execute({
      sql: `INSERT INTO portfolios (id, user_id, title, summary, is_public) VALUES (?, ?, 'Portofolio Karier Saya', 'Kumpulan karya dan bukti kompetensi.', 1);`,
      args: [newPortId, userId],
    });
    portRes = await db.execute({ sql: `SELECT id FROM portfolios WHERE user_id = ?;`, args: [userId] });
  }
  const portfolioId = String(portRes.rows[0].id);

  const itemId = `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const category = data.portfolioCategory || "PROJECT";
  await db.execute({
    sql: `INSERT INTO portfolio_items (id, portfolio_id, user_id, title, description, category, project_url, is_public)
          VALUES (?, ?, ?, ?, ?, ?, ?, 1);`,
    args: [
      itemId,
      portfolioId,
      userId,
      data.evidenceTitle,
      data.portfolioDescription?.trim() || `Bukti pengembangan aktivitas IDP: ${String(act.title)}.`,
      category,
      data.evidenceUrl,
    ],
  });

  const evidenceId = `evid-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO evidence_files (id, user_id, portfolio_item_id, activity_id, title, file_url, file_type, file_size, validation_status)
          VALUES (?, ?, ?, ?, ?, ?, 'link/external', 1024, 'UNREVIEWED');`,
    args: [evidenceId, userId, itemId, activityId, data.evidenceTitle, data.evidenceUrl],
  });

  if (resolvedCompetencyId) {
    await db.execute({
      sql: `INSERT OR REPLACE INTO competency_evidence (id, user_id, competency_id, evidence_file_id, tier)
            VALUES (?, ?, ?, ?, 'EVIDENCE_BACKED');`,
      args: [`ce-${userId}-${resolvedCompetencyId}`, userId, resolvedCompetencyId, evidenceId],
    });
  }

  if (data.markActivityCompleted) {
    await updateActivityStatus(
      userId,
      activityId,
      "COMPLETED",
      `Bukti karya '${data.evidenceTitle}' dikirim ke modul PROVE.`
    );
  } else {
    await recalculateCareerMaturity(userId);
  }

  await logAudit(userId, "IDP_EVIDENCE_SUBMITTED", "evidence_files", evidenceId, {
    activityId,
    portfolioItemId: itemId,
  });

  return { success: true, evidenceId, portfolioItemId: itemId };
}

export async function addIdpMentorFeedback(
  actorUserId: string,
  actorRole: string,
  data: {
    menteeId: string;
    planId: string;
    feedbackText: string;
    rating?: number;
  }
): Promise<{ success: boolean; feedbackId?: string; error?: string }> {
  const db = getDb();

  if (actorRole !== "MENTOR" && actorRole !== "PLATFORM_ADMIN" && actorRole !== "INSTITUTION_ADMIN") {
    return { success: false, error: "Hanya mentor atau admin berwenang yang dapat mengirim umpan balik IDP." };
  }

  if (actorRole === "MENTOR") {
    const assignCheck = await db.execute({
      sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
      args: [actorUserId, data.menteeId],
    });
    if (assignCheck.rows.length === 0) {
      return { success: false, error: "Anda tidak terdaftar sebagai mentor aktif untuk peserta didik ini." };
    }
  }

  const planCheck = await db.execute({
    sql: `SELECT id, title FROM development_plans WHERE id = ? AND user_id = ?;`,
    args: [data.planId, data.menteeId],
  });
  if (planCheck.rows.length === 0) {
    return { success: false, error: "IDP tidak ditemukan untuk peserta didik ini." };
  }

  const feedbackId = `mf-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const validRating =
    typeof data.rating === "number" && data.rating >= 1 && data.rating <= 5 ? Math.round(data.rating) : null;

  await db.execute({
    sql: `INSERT INTO mentor_feedback (id, mentor_id, mentee_id, target_type, target_id, feedback_text, rating)
          VALUES (?, ?, ?, 'IDP', ?, ?, ?);`,
    args: [feedbackId, actorUserId, data.menteeId, data.planId, data.feedbackText.trim(), validRating],
  });

  await db.execute({
    sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url)
          VALUES (?, ?, 'FEEDBACK_RECEIVED', 'Umpan Balik Mentor pada IDP', ?, '/development-plans');`,
    args: [
      `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      data.menteeId,
      `Mentor memberikan masukan pada '${String(planCheck.rows[0].title)}'.`,
    ],
  });

  await logAudit(actorUserId, "IDP_MENTOR_FEEDBACK", "mentor_feedback", feedbackId, {
    planId: data.planId,
    menteeId: data.menteeId,
  });

  return { success: true, feedbackId };
}
