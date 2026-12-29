import { getDb } from "../db/client";
import { ensureMentorProfilesSeeded } from "../db/seed";
import { logAudit } from "./audit.service";

export type MentorCategory =
  | "GURU_BK"
  | "DOSEN"
  | "ALUMNI"
  | "PRAKTISI_INDUSTRI"
  | "KONSELOR";

export type InteractionType = "CHAT" | "DISCUSSION" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK";

export interface MentorDirectoryItem {
  id: string;
  name: string;
  avatarUrl?: string | null;
  mentorCategory: MentorCategory;
  headline: string;
  organization: string;
  expertise: string;
  yearsExperience: number;
  availabilityStatus: "OPEN" | "LIMITED" | "CLOSED";
  maxMentees: number;
  activeMenteesCount: number;
  relationshipStatus: "ASSIGNED" | "PENDING_REQUEST" | "NONE";
}

export interface MentoringRequestItem {
  id: string;
  menteeId: string;
  menteeName: string;
  menteeEducationLevel?: string;
  menteeTargetCareer?: string | null;
  mentorId: string;
  mentorName: string;
  mentorCategory?: string;
  topic: string;
  message: string;
  preferredMode: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";
  mentorResponse?: string | null;
  respondedAt?: string | null;
  createdAt: string;
}

export interface MenteeSummary {
  id: string;
  name: string;
  avatarUrl?: string | null;
  educationLevel: string;
  careerMaturity: string;
  careerMaturityScore: number;
  targetCareerTitle?: string | null;
  activeIdpId?: string | null;
  activeIdpTitle?: string | null;
  idpProgressPercentage?: number;
  pendingEvidenceCount: number;
}

export interface AuthorizedMenteeDetail {
  id: string;
  name: string;
  educationLevel: string;
  careerStage: string;
  careerMaturity: string;
  careerMaturityScore: number;
  schoolName?: string | null;
  studyProgram?: string | null;
  targetCareerTitle?: string | null;
  assessmentSummaries: Array<{
    assessmentType: string;
    primaryDimension: string;
    secondaryDimension?: string | null;
    summary: string;
  }>;
  activeIdp: {
    id: string;
    title: string;
    rationale: string;
    progressPercentage: number;
    targetEndDate: string;
    activities: Array<{
      id: string;
      title: string;
      priority: string;
      status: string;
      targetDate: string;
    }>;
  } | null;
  evidenceList: Array<{
    id: string;
    title: string;
    fileUrl: string;
    evidenceCategory: string;
    validationStatus: string;
    reviewFeedback?: string | null;
    portfolioTitle?: string | null;
    competencyName?: string | null;
  }>;
  feedbackHistory: Array<{
    id: string;
    feedbackText: string;
    rating: number | null;
    createdAt: string;
  }>;
}

export interface MentoringTaskItem {
  id: string;
  mentorId: string;
  mentorName?: string;
  menteeId: string;
  menteeName?: string;
  title: string;
  description: string;
  dueDate: string;
  status: "PENDING" | "SUBMITTED" | "COMPLETED" | "REJECTED";
  completedAt?: string | null;
  createdAt: string;
}

export interface DiscussionThread {
  id: string;
  mentorId: string;
  menteeId: string;
  mentorName?: string;
  menteeName?: string;
  targetType: string;
  title: string;
  createdAt: string;
  comments: Array<{
    id: string;
    userId: string;
    userName: string;
    userRole: string;
    message: string;
    interactionType: string;
    attachmentUrl?: string | null;
    createdAt: string;
  }>;
}

export interface FeedbackHistoryEntry {
  id: string;
  source: "IDP_FEEDBACK" | "EVIDENCE_REVIEW";
  mentorName: string;
  targetTitle: string;
  feedbackText: string;
  rating: number | null;
  status?: string;
  createdAt: string;
}

export async function discoverMentors(
  userId: string,
  categoryFilter?: string
): Promise<MentorDirectoryItem[]> {
  await ensureMentorProfilesSeeded();
  const db = getDb();

  let sql = `SELECT u.id, u.full_name, u.avatar_url,
                    mp.mentor_category, mp.headline, mp.organization, mp.expertise,
                    mp.years_experience, mp.availability_status, mp.max_mentees,
                    p.bio,
                    (SELECT COUNT(*) FROM mentor_assignments ma WHERE ma.mentor_id = u.id AND ma.status = 'ACTIVE') as active_mentees_count
             FROM users u
             LEFT JOIN mentor_profiles mp ON u.id = mp.id
             LEFT JOIN profiles p ON u.id = p.id
             WHERE u.role = 'MENTOR'`;
  const args: string[] = [];

  if (categoryFilter && categoryFilter !== "ALL") {
    sql += ` AND COALESCE(mp.mentor_category, 'PRAKTISI_INDUSTRI') = ?`;
    args.push(categoryFilter);
  }
  sql += ` ORDER BY u.full_name ASC;`;

  const [mentorRes, assignRes, reqRes] = await Promise.all([
    db.execute({ sql, args }),
    db.execute({
      sql: `SELECT mentor_id FROM mentor_assignments WHERE mentee_id = ? AND status = 'ACTIVE';`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT mentor_id FROM mentoring_requests WHERE mentee_id = ? AND status = 'PENDING';`,
      args: [userId],
    }),
  ]);

  const assignedSet = new Set(assignRes.rows.map((r) => String(r.mentor_id)));
  const pendingSet = new Set(reqRes.rows.map((r) => String(r.mentor_id)));

  return mentorRes.rows.map((r) => {
    const mid = String(r.id);
    const relationshipStatus = assignedSet.has(mid)
      ? "ASSIGNED"
      : pendingSet.has(mid)
        ? "PENDING_REQUEST"
        : "NONE";

    return {
      id: mid,
      name: String(r.full_name),
      avatarUrl: r.avatar_url ? String(r.avatar_url) : null,
      mentorCategory: (r.mentor_category ? String(r.mentor_category) : "PRAKTISI_INDUSTRI") as MentorCategory,
      headline: r.headline ? String(r.headline) : "Career Mentor & Pembimbing",
      organization: r.organization ? String(r.organization) : "Jaringan Praktisi CareerPath",
      expertise: r.expertise
        ? String(r.expertise)
        : r.bio
          ? String(r.bio)
          : "Bimbingan karier, tinjauan IDP, dan validasi portofolio.",
      yearsExperience: Number(r.years_experience ?? 2),
      availabilityStatus: (r.availability_status
        ? String(r.availability_status)
        : "OPEN") as MentorDirectoryItem["availabilityStatus"],
      maxMentees: Number(r.max_mentees ?? 10),
      activeMenteesCount: Number(r.active_mentees_count ?? 0),
      relationshipStatus,
    };
  });
}

export async function getMyMentorProfile(mentorId: string) {
  await ensureMentorProfilesSeeded();
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT u.id, u.full_name, mp.*
          FROM users u
          LEFT JOIN mentor_profiles mp ON u.id = mp.id
          WHERE u.id = ?;`,
    args: [mentorId],
  });
  if (res.rows.length === 0) return null;
  const r = res.rows[0];
  return {
    id: String(r.id),
    name: String(r.full_name),
    mentorCategory: (r.mentor_category ? String(r.mentor_category) : "PRAKTISI_INDUSTRI") as MentorCategory,
    headline: r.headline ? String(r.headline) : "Mentor Karier Terverifikasi",
    organization: r.organization ? String(r.organization) : "",
    expertise: r.expertise ? String(r.expertise) : "",
    yearsExperience: Number(r.years_experience ?? 2),
    availabilityStatus: (r.availability_status ? String(r.availability_status) : "OPEN") as
      | "OPEN"
      | "LIMITED"
      | "CLOSED",
    maxMentees: Number(r.max_mentees ?? 10),
  };
}

export async function updateMyMentorProfile(
  mentorId: string,
  data: {
    mentorCategory: MentorCategory;
    headline: string;
    organization?: string;
    expertise: string;
    yearsExperience?: number;
    availabilityStatus: "OPEN" | "LIMITED" | "CLOSED";
    maxMentees?: number;
  }
): Promise<{ success: boolean }> {
  const db = getDb();
  await db.execute({
    sql: `INSERT OR REPLACE INTO mentor_profiles (id, mentor_category, headline, organization, expertise, years_experience, availability_status, max_mentees, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'));`,
    args: [
      mentorId,
      data.mentorCategory,
      data.headline.trim(),
      data.organization?.trim() || "",
      data.expertise.trim(),
      Math.max(0, Math.min(60, Number(data.yearsExperience ?? 1))),
      data.availabilityStatus,
      Math.max(1, Math.min(100, Number(data.maxMentees ?? 10))),
    ],
  });

  await logAudit(mentorId, "MENTOR_PROFILE_UPDATED", "mentor_profiles", mentorId);
  return { success: true };
}

export async function getMyAssignedMentors(menteeId: string): Promise<MentorDirectoryItem[]> {
  await ensureMentorProfilesSeeded();
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT u.id, u.full_name, u.avatar_url, mp.mentor_category, mp.headline, mp.organization, mp.expertise,
                 mp.years_experience, mp.availability_status, mp.max_mentees
          FROM mentor_assignments ma
          JOIN users u ON ma.mentor_id = u.id
          LEFT JOIN mentor_profiles mp ON u.id = mp.id
          WHERE ma.mentee_id = ? AND ma.status = 'ACTIVE'
          ORDER BY ma.assigned_at DESC;`,
    args: [menteeId],
  });

  return res.rows.map((r) => ({
    id: String(r.id),
    name: String(r.full_name),
    avatarUrl: r.avatar_url ? String(r.avatar_url) : null,
    mentorCategory: (r.mentor_category ? String(r.mentor_category) : "KONSELOR") as MentorCategory,
    headline: r.headline ? String(r.headline) : "Mentor Bimbingan Karier",
    organization: r.organization ? String(r.organization) : "Jaringan Mentor CareerPath",
    expertise: r.expertise ? String(r.expertise) : "Konseling karier & evaluasi IDP",
    yearsExperience: Number(r.years_experience ?? 2),
    availabilityStatus: (r.availability_status ? String(r.availability_status) : "OPEN") as
      | "OPEN"
      | "LIMITED"
      | "CLOSED",
    maxMentees: Number(r.max_mentees ?? 10),
    activeMenteesCount: 0,
    relationshipStatus: "ASSIGNED",
  }));
}

export async function getMentoringRequests(
  userId: string,
  userRole: string
): Promise<MentoringRequestItem[]> {
  const db = getDb();
  const isMentor = userRole === "MENTOR";

  const res = await db.execute({
    sql: `SELECT mr.*, s.full_name as mentee_name, sp.education_level as mentee_edu,
                 o.title as mentee_target_career,
                 m.full_name as mentor_name, mp.mentor_category
          FROM mentoring_requests mr
          JOIN users s ON mr.mentee_id = s.id
          LEFT JOIN profiles sp ON s.id = sp.id
          LEFT JOIN occupations o ON sp.target_career_id = o.id
          JOIN users m ON mr.mentor_id = m.id
          LEFT JOIN mentor_profiles mp ON m.id = mp.id
          WHERE ${isMentor ? "mr.mentor_id = ?" : "mr.mentee_id = ?"}
          ORDER BY CASE mr.status WHEN 'PENDING' THEN 1 ELSE 2 END, mr.created_at DESC;`,
    args: [userId],
  });

  return res.rows.map((r) => ({
    id: String(r.id),
    menteeId: String(r.mentee_id),
    menteeName: String(r.mentee_name),
    menteeEducationLevel: r.mentee_edu ? String(r.mentee_edu) : undefined,
    menteeTargetCareer: r.mentee_target_career ? String(r.mentee_target_career) : null,
    mentorId: String(r.mentor_id),
    mentorName: String(r.mentor_name),
    mentorCategory: r.mentor_category ? String(r.mentor_category) : undefined,
    topic: String(r.topic),
    message: String(r.message),
    preferredMode: String(r.preferred_mode),
    status: r.status as MentoringRequestItem["status"],
    mentorResponse: r.mentor_response ? String(r.mentor_response) : null,
    respondedAt: r.responded_at ? String(r.responded_at) : null,
    createdAt: String(r.created_at),
  }));
}

export async function createMentoringRequest(
  menteeId: string,
  data: {
    mentorId: string;
    topic: string;
    message: string;
    preferredMode?: "ASYNC_CHAT" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK" | "DISCUSSION";
  }
): Promise<{ success: boolean; requestId?: string; error?: string }> {
  const db = getDb();

  if (menteeId === data.mentorId) {
    return { success: false, error: "Tidak dapat mengajukan bimbingan ke akun sendiri." };
  }

  const mentorCheck = await db.execute({
    sql: `SELECT u.id, mp.availability_status
          FROM users u
          LEFT JOIN mentor_profiles mp ON u.id = mp.id
          WHERE u.id = ? AND u.role = 'MENTOR';`,
    args: [data.mentorId],
  });

  if (mentorCheck.rows.length === 0) {
    return { success: false, error: "Mentor tujuan tidak ditemukan." };
  }
  if (String(mentorCheck.rows[0].availability_status || "OPEN") === "CLOSED") {
    return { success: false, error: "Mentor sedang menutup kuota bimbingan baru saat ini." };
  }

  const [activeCheck, pendingCheck] = await Promise.all([
    db.execute({
      sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
      args: [data.mentorId, menteeId],
    }),
    db.execute({
      sql: `SELECT 1 FROM mentoring_requests WHERE mentor_id = ? AND mentee_id = ? AND status = 'PENDING';`,
      args: [data.mentorId, menteeId],
    }),
  ]);

  if (activeCheck.rows.length > 0) {
    return { success: false, error: "Anda sudah terhubung dalam bimbingan aktif dengan mentor ini." };
  }
  if (pendingCheck.rows.length > 0) {
    return { success: false, error: "Anda masih memiliki pengajuan yang menunggu respons mentor ini." };
  }

  const reqId = `mreq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const mode = data.preferredMode || "ASYNC_CHAT";

  await db.execute({
    sql: `INSERT INTO mentoring_requests (id, mentee_id, mentor_id, topic, message, preferred_mode, status)
          VALUES (?, ?, ?, ?, ?, ?, 'PENDING');`,
    args: [reqId, menteeId, data.mentorId, data.topic.trim(), data.message.trim(), mode],
  });

  await db.execute({
    sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url)
          VALUES (?, ?, 'SYSTEM', 'Permintaan Mentoring Baru', ?, '/mentoring');`,
    args: [
      `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      data.mentorId,
      `Ada pengajuan bimbingan baru untuk topik: '${data.topic.trim()}'.`,
    ],
  });

  await logAudit(menteeId, "MENTORING_REQUEST_CREATED", "mentoring_requests", reqId, {
    mentorId: data.mentorId,
  });

  return { success: true, requestId: reqId };
}

export async function respondToMentoringRequest(
  actorUserId: string,
  actorRole: string,
  requestId: string,
  decision: "APPROVED" | "REJECTED" | "WITHDRAWN",
  responseText?: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const reqRes = await db.execute({
    sql: `SELECT * FROM mentoring_requests WHERE id = ?;`,
    args: [requestId],
  });

  if (reqRes.rows.length === 0) {
    return { success: false, error: "Permintaan mentoring tidak ditemukan." };
  }
  const reqRow = reqRes.rows[0];
  const mentorId = String(reqRow.mentor_id);
  const menteeId = String(reqRow.mentee_id);

  if (decision === "WITHDRAWN") {
    if (menteeId !== actorUserId) {
      return { success: false, error: "Hanya pemohon yang dapat membatalkan permintaan ini." };
    }
  } else {
    if (mentorId !== actorUserId && actorRole !== "PLATFORM_ADMIN") {
      return { success: false, error: "Hanya mentor tujuan yang berwenang memproses pengajuan ini." };
    }
  }

  await db.execute({
    sql: `UPDATE mentoring_requests
          SET status = ?, mentor_response = ?, responded_at = datetime('now')
          WHERE id = ?;`,
    args: [decision, responseText?.trim() || null, requestId],
  });

  if (decision === "APPROVED") {
    const existingAssign = await db.execute({
      sql: `SELECT id FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ?;`,
      args: [mentorId, menteeId],
    });

    if (existingAssign.rows.length > 0) {
      await db.execute({
        sql: `UPDATE mentor_assignments SET status = 'ACTIVE', assigned_at = datetime('now') WHERE id = ?;`,
        args: [String(existingAssign.rows[0].id)],
      });
    } else {
      await db.execute({
        sql: `INSERT INTO mentor_assignments (id, mentor_id, mentee_id, status) VALUES (?, ?, ?, 'ACTIVE');`,
        args: [`assign-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`, mentorId, menteeId],
      });
    }

    // Create initial asynchronous welcome discussion thread
    const discId = `disc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    await db.execute({
      sql: `INSERT INTO mentoring_discussions (id, mentor_id, mentee_id, target_type, title) VALUES (?, ?, ?, 'GENERAL', ?);`,
      args: [discId, mentorId, menteeId, `Bimbingan: ${String(reqRow.topic)}`],
    });
    await db.execute({
      sql: `INSERT INTO mentoring_comments (id, discussion_id, user_id, message, interaction_type) VALUES (?, ?, ?, ?, ?);`,
      args: [
        `comm-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        discId,
        actorUserId,
        responseText?.trim() || `Pengajuan bimbingan untuk '${String(reqRow.topic)}' telah disetujui. Silakan bagikan pertanyaan atau progres terbaru Anda di sini.`,
        "CHAT",
      ],
    });

    await db.execute({
      sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url)
            VALUES (?, ?, 'SYSTEM', 'Permintaan Mentoring Disetujui', ?, '/mentoring');`,
      args: [
        `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        menteeId,
        `Mentor menyetujui pengajuan bimbingan untuk topik '${String(reqRow.topic)}'.`,
      ],
    });
  } else if (decision === "REJECTED") {
    await db.execute({
      sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url)
            VALUES (?, ?, 'SYSTEM', 'Pembaruan Pengajuan Mentoring', ?, '/mentoring');`,
      args: [
        `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        menteeId,
        `Pengajuan topik '${String(reqRow.topic)}' belum dapat dipenuhi saat ini.${
          responseText ? ` Catatan: ${responseText}` : ""
        }`,
      ],
    });
  }

  await logAudit(actorUserId, `MENTORING_REQUEST_${decision}`, "mentoring_requests", requestId, {
    menteeId,
    mentorId,
  });

  return { success: true };
}

export async function getAssignedMentees(mentorId: string): Promise<MenteeSummary[]> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT u.id, u.full_name, u.avatar_url, p.education_level, p.career_maturity, 
                 p.career_maturity_score, o.title as target_career_title,
                 dp.id as active_idp_id, dp.title as active_idp_title, dp.progress_percentage as idp_progress,
                 COUNT(ef.id) as pending_evidence_count
          FROM mentor_assignments ma
          JOIN users u ON ma.mentee_id = u.id
          JOIN profiles p ON u.id = p.id
          LEFT JOIN occupations o ON p.target_career_id = o.id
          LEFT JOIN development_plans dp ON u.id = dp.user_id AND dp.status = 'ACTIVE'
          LEFT JOIN evidence_files ef ON u.id = ef.user_id AND ef.validation_status = 'UNREVIEWED'
          WHERE ma.mentor_id = ? AND ma.status = 'ACTIVE'
          GROUP BY u.id, u.full_name, u.avatar_url, p.education_level, p.career_maturity, p.career_maturity_score, o.title, dp.id, dp.title, dp.progress_percentage
          ORDER BY u.full_name ASC;`,
    args: [mentorId],
  });

  return res.rows.map((r) => ({
    id: String(r.id),
    name: String(r.full_name),
    avatarUrl: r.avatar_url ? String(r.avatar_url) : null,
    educationLevel: String(r.education_level),
    careerMaturity: String(r.career_maturity),
    careerMaturityScore: Number(r.career_maturity_score || 0),
    targetCareerTitle: r.target_career_title ? String(r.target_career_title) : null,
    activeIdpId: r.active_idp_id ? String(r.active_idp_id) : null,
    activeIdpTitle: r.active_idp_title ? String(r.active_idp_title) : null,
    idpProgressPercentage: r.idp_progress !== null ? Number(r.idp_progress) : undefined,
    pendingEvidenceCount: Number(r.pending_evidence_count || 0),
  }));
}

export async function getAuthorizedMenteeDetail(
  mentorId: string,
  mentorRole: string,
  menteeId: string
): Promise<{ allowed: boolean; statusCode?: number; detail?: AuthorizedMenteeDetail; error?: string }> {
  const db = getDb();

  if (mentorRole !== "PLATFORM_ADMIN") {
    const [assignCheck, privacyCheck] = await Promise.all([
      db.execute({
        sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
        args: [mentorId, menteeId],
      }),
      db.execute({
        sql: `SELECT mentor_access_enabled FROM user_settings WHERE user_id = ? LIMIT 1;`,
        args: [menteeId],
      }),
    ]);
    if (assignCheck.rows.length === 0) {
      return {
        allowed: false,
        statusCode: 403,
        error: "Akses ditolak: Anda hanya dapat melihat profil mentee yang ditugaskan secara aktif.",
      };
    }
    if (
      privacyCheck.rows.length > 0 &&
      Number(privacyCheck.rows[0].mentor_access_enabled ?? 1) === 0
    ) {
      return {
        allowed: false,
        statusCode: 403,
        error: "Siswa menonaktifkan akses mentor terhadap detail profil dan portofolio pada pengaturan privasi akun.",
      };
    }
  }

  // Strictly select career development summaries only (never raw assessment_answers or secrets)
  const [profRes, assessRes, idpRes, evidRes, fbRes] = await Promise.all([
    db.execute({
      sql: `SELECT u.id, u.full_name, p.education_level, p.career_stage, p.career_maturity,
                   p.career_maturity_score, p.school_name, p.study_program, o.title as target_career_title
            FROM users u
            JOIN profiles p ON u.id = p.id
            LEFT JOIN occupations o ON p.target_career_id = o.id
            WHERE u.id = ?;`,
      args: [menteeId],
    }),
    db.execute({
      sql: `SELECT a.assessment_type, r.primary_dimension, r.secondary_dimension, r.summary
            FROM assessment_results r
            JOIN assessments a ON r.assessment_id = a.id
            WHERE r.user_id = ?
            ORDER BY r.created_at DESC
            LIMIT 3;`,
      args: [menteeId],
    }),
    db.execute({
      sql: `SELECT id, title, rationale, progress_percentage, target_end_date
            FROM development_plans
            WHERE user_id = ? AND status = 'ACTIVE'
            ORDER BY created_at DESC LIMIT 1;`,
      args: [menteeId],
    }),
    db.execute({
      sql: `SELECT ef.id, ef.title, ef.file_url, ef.storage_key, ef.evidence_category,
                   ef.validation_status, ef.review_feedback, pi.title as portfolio_title,
                   c.name as competency_name
            FROM evidence_files ef
            LEFT JOIN portfolio_items pi ON ef.portfolio_item_id = pi.id
            LEFT JOIN competency_evidence ce ON ce.evidence_file_id = ef.id
            LEFT JOIN competencies c ON ce.competency_id = c.id
            WHERE ef.user_id = ?
            ORDER BY CASE ef.validation_status WHEN 'UNREVIEWED' THEN 1 WHEN 'IN_REVIEW' THEN 2 ELSE 3 END, ef.created_at DESC;`,
      args: [menteeId],
    }),
    db.execute({
      sql: `SELECT id, feedback_text, rating, created_at
            FROM mentor_feedback
            WHERE mentor_id = ? AND mentee_id = ?
            ORDER BY created_at DESC LIMIT 10;`,
      args: [mentorId, menteeId],
    }),
  ]);

  if (profRes.rows.length === 0) {
    return { allowed: false, error: "Profil mentee tidak ditemukan." };
  }
  const p = profRes.rows[0];

  let activeIdp: AuthorizedMenteeDetail["activeIdp"] = null;
  if (idpRes.rows.length > 0) {
    const plan = idpRes.rows[0];
    const actRes = await db.execute({
      sql: `SELECT id, title, priority, status, target_date FROM development_activities WHERE plan_id = ? ORDER BY target_date ASC;`,
      args: [String(plan.id)],
    });
    activeIdp = {
      id: String(plan.id),
      title: String(plan.title),
      rationale: String(plan.rationale),
      progressPercentage: Number(plan.progress_percentage ?? 0),
      targetEndDate: String(plan.target_end_date),
      activities: actRes.rows.map((a) => ({
        id: String(a.id),
        title: String(a.title),
        priority: String(a.priority),
        status: String(a.status),
        targetDate: String(a.target_date),
      })),
    };
  }

  return {
    allowed: true,
    detail: {
      id: String(p.id),
      name: String(p.full_name),
      educationLevel: String(p.education_level),
      careerStage: String(p.career_stage || "EXPLORE"),
      careerMaturity: String(p.career_maturity || "EXPLORE"),
      careerMaturityScore: Number(p.career_maturity_score ?? 0),
      schoolName: p.school_name ? String(p.school_name) : null,
      studyProgram: p.study_program ? String(p.study_program) : null,
      targetCareerTitle: p.target_career_title ? String(p.target_career_title) : null,
      assessmentSummaries: assessRes.rows.map((a) => ({
        assessmentType: String(a.assessment_type),
        primaryDimension: String(a.primary_dimension),
        secondaryDimension: a.secondary_dimension ? String(a.secondary_dimension) : null,
        summary: String(a.summary),
      })),
      activeIdp,
      evidenceList: evidRes.rows.map((e) => {
        const eid = String(e.id);
        return {
          id: eid,
          title: String(e.title),
          fileUrl: e.storage_key ? `/api/portfolio/files/${eid}` : String(e.file_url),
          evidenceCategory: String(e.evidence_category || "PROJECT_ARTIFACT"),
          validationStatus: String(e.validation_status),
          reviewFeedback: e.review_feedback ? String(e.review_feedback) : null,
          portfolioTitle: e.portfolio_title ? String(e.portfolio_title) : null,
          competencyName: e.competency_name ? String(e.competency_name) : null,
        };
      }),
      feedbackHistory: fbRes.rows.map((f) => ({
        id: String(f.id),
        feedbackText: String(f.feedback_text),
        rating: f.rating !== null && f.rating !== undefined ? Number(f.rating) : null,
        createdAt: String(f.created_at),
      })),
    },
  };
}

export async function getMenteeFeedbackHistory(menteeId: string): Promise<FeedbackHistoryEntry[]> {
  const db = getDb();
  const [fbRes, evidRes] = await Promise.all([
    db.execute({
      sql: `SELECT mf.id, mf.feedback_text, mf.rating, mf.created_at, u.full_name as mentor_name,
                   dp.title as plan_title
            FROM mentor_feedback mf
            JOIN users u ON mf.mentor_id = u.id
            LEFT JOIN development_plans dp ON mf.target_type = 'IDP' AND mf.target_id = dp.id
            WHERE mf.mentee_id = ?
            ORDER BY mf.created_at DESC;`,
      args: [menteeId],
    }),
    db.execute({
      sql: `SELECT ef.id, ef.title, ef.validation_status, ef.review_feedback, ef.reviewed_at,
                   u.full_name as mentor_name
            FROM evidence_files ef
            JOIN users u ON ef.reviewed_by = u.id
            WHERE ef.user_id = ? AND ef.review_feedback IS NOT NULL
            ORDER BY ef.reviewed_at DESC;`,
      args: [menteeId],
    }),
  ]);

  const entries: FeedbackHistoryEntry[] = [
    ...fbRes.rows.map((r) => ({
      id: String(r.id),
      source: "IDP_FEEDBACK" as const,
      mentorName: String(r.mentor_name),
      targetTitle: r.plan_title ? String(r.plan_title) : "Individual Development Plan",
      feedbackText: String(r.feedback_text),
      rating: r.rating !== null && r.rating !== undefined ? Number(r.rating) : null,
      createdAt: String(r.created_at),
    })),
    ...evidRes.rows.map((e) => ({
      id: String(e.id),
      source: "EVIDENCE_REVIEW" as const,
      mentorName: String(e.mentor_name),
      targetTitle: String(e.title),
      feedbackText: String(e.review_feedback),
      rating: null,
      status: String(e.validation_status),
      createdAt: String(e.reviewed_at || ""),
    })),
  ];

  entries.sort((a, b) => Date.parse(b.createdAt || "0") - Date.parse(a.createdAt || "0"));
  return entries;
}

export async function createMentoringTask(
  mentorId: string,
  data: { menteeId: string; title: string; description: string; dueDate: string }
): Promise<{ success: boolean; taskId?: string; error?: string }> {
  const db = getDb();

  const assignCheck = await db.execute({
    sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
    args: [mentorId, data.menteeId],
  });
  if (assignCheck.rows.length === 0) {
    return { success: false, error: "Akses ditolak: Anda hanya dapat memberi tugas kepada mentee aktif Anda." };
  }

  const taskId = `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

  await db.execute({
    sql: `INSERT INTO mentoring_tasks (id, mentor_id, mentee_id, title, description, due_date, status) 
          VALUES (?, ?, ?, ?, ?, ?, 'PENDING');`,
    args: [taskId, mentorId, data.menteeId, data.title, data.description, data.dueDate],
  });

  await db.execute({
    sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url) 
          VALUES (?, ?, 'TASK_ASSIGNED', 'Tugas Mentoring Baru', ?, '/mentoring');`,
    args: [`notif-${Date.now()}`, data.menteeId, `Mentor menugaskan: '${data.title}'. Tenggat: ${data.dueDate}`],
  });

  await logAudit(mentorId, "TASK_ASSIGNED", "mentoring_tasks", taskId, { menteeId: data.menteeId });
  return { success: true, taskId };
}

export async function updateMentoringTaskStatus(
  userId: string,
  taskId: string,
  newStatus: "SUBMITTED" | "COMPLETED" | "REJECTED"
): Promise<{ success: boolean }> {
  const db = getDb();
  const taskRes = await db.execute({
    sql: `SELECT * FROM mentoring_tasks WHERE id = ?;`,
    args: [taskId],
  });
  if (taskRes.rows.length === 0) return { success: false };
  const task = taskRes.rows[0];

  if (newStatus === "SUBMITTED" && String(task.mentee_id) !== userId) {
    return { success: false };
  }
  if ((newStatus === "COMPLETED" || newStatus === "REJECTED") && String(task.mentor_id) !== userId) {
    return { success: false };
  }

  await db.execute({
    sql: `UPDATE mentoring_tasks 
          SET status = ?, completed_at = CASE WHEN ? = 'COMPLETED' THEN datetime('now') ELSE completed_at END 
          WHERE id = ?;`,
    args: [newStatus, newStatus, taskId],
  });

  return { success: true };
}

export async function getUserTasks(userId: string): Promise<MentoringTaskItem[]> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT t.*, m.full_name as mentor_name, s.full_name as mentee_name 
          FROM mentoring_tasks t 
          JOIN users m ON t.mentor_id = m.id 
          JOIN users s ON t.mentee_id = s.id 
          WHERE t.mentee_id = ? OR t.mentor_id = ? 
          ORDER BY 
            CASE t.status WHEN 'PENDING' THEN 1 WHEN 'SUBMITTED' THEN 2 ELSE 3 END, 
            t.due_date ASC;`,
    args: [userId, userId],
  });

  return res.rows.map((r) => ({
    id: String(r.id),
    mentorId: String(r.mentor_id),
    mentorName: String(r.mentor_name),
    menteeId: String(r.mentee_id),
    menteeName: String(r.mentee_name),
    title: String(r.title),
    description: String(r.description),
    dueDate: String(r.due_date),
    status: r.status as MentoringTaskItem["status"],
    completedAt: r.completed_at ? String(r.completed_at) : null,
    createdAt: String(r.created_at),
  }));
}

export async function getDiscussions(userId: string): Promise<DiscussionThread[]> {
  const db = getDb();
  const discRes = await db.execute({
    sql: `SELECT d.*, m.full_name as mentor_name, s.full_name as mentee_name
          FROM mentoring_discussions d
          JOIN users m ON d.mentor_id = m.id
          JOIN users s ON d.mentee_id = s.id
          WHERE d.mentee_id = ? OR d.mentor_id = ? 
          ORDER BY d.created_at DESC;`,
    args: [userId, userId],
  });

  const threads: DiscussionThread[] = [];
  for (const d of discRes.rows) {
    const dId = String(d.id);
    const commRes = await db.execute({
      sql: `SELECT c.*, u.full_name, u.role 
            FROM mentoring_comments c 
            JOIN users u ON c.user_id = u.id 
            WHERE c.discussion_id = ? 
            ORDER BY c.created_at ASC;`,
      args: [dId],
    });

    threads.push({
      id: dId,
      mentorId: String(d.mentor_id),
      menteeId: String(d.mentee_id),
      mentorName: String(d.mentor_name),
      menteeName: String(d.mentee_name),
      targetType: String(d.target_type),
      title: String(d.title),
      createdAt: String(d.created_at),
      comments: commRes.rows.map((c) => ({
        id: String(c.id),
        userId: String(c.user_id),
        userName: String(c.full_name),
        userRole: String(c.role),
        message: String(c.message),
        interactionType: String(c.interaction_type || "CHAT"),
        attachmentUrl: c.attachment_url ? String(c.attachment_url) : null,
        createdAt: String(c.created_at),
      })),
    });
  }

  return threads;
}

export async function createDiscussionThread(
  userId: string,
  userRole: string,
  data: {
    counterpartId: string;
    title: string;
    targetType: "IDP" | "PORTFOLIO_ITEM" | "EVIDENCE" | "GENERAL";
    initialMessage: string;
    interactionType?: InteractionType;
    attachmentUrl?: string;
  }
): Promise<{ success: boolean; discussionId?: string; error?: string }> {
  const db = getDb();
  const mentorId = userRole === "MENTOR" ? userId : data.counterpartId;
  const menteeId = userRole === "MENTOR" ? data.counterpartId : userId;

  const assignCheck = await db.execute({
    sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
    args: [mentorId, menteeId],
  });
  if (assignCheck.rows.length === 0) {
    return {
      success: false,
      error: "Anda hanya dapat memulai diskusi dengan mentor/mentee yang memiliki relasi bimbingan aktif.",
    };
  }

  if (data.attachmentUrl && !/^https?:\/\//i.test(data.attachmentUrl)) {
    return { success: false, error: "Tautan lampiran harus diawali http:// atau https://." };
  }

  const discId = `disc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO mentoring_discussions (id, mentor_id, mentee_id, target_type, title) VALUES (?, ?, ?, ?, ?);`,
    args: [discId, mentorId, menteeId, data.targetType, data.title.trim()],
  });

  await db.execute({
    sql: `INSERT INTO mentoring_comments (id, discussion_id, user_id, message, interaction_type, attachment_url) VALUES (?, ?, ?, ?, ?, ?);`,
    args: [
      `comm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      discId,
      userId,
      data.initialMessage.trim(),
      data.interactionType || "CHAT",
      data.attachmentUrl?.trim() || null,
    ],
  });

  const recipientId = userId === mentorId ? menteeId : mentorId;
  await db.execute({
    sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url) VALUES (?, ?, 'SYSTEM', 'Topik Diskusi Mentoring Baru', ?, '/mentoring');`,
    args: [`notif-${Date.now()}`, recipientId, `Diskusi baru: '${data.title.trim()}'.`],
  });

  return { success: true, discussionId: discId };
}

export async function addDiscussionComment(
  userId: string,
  discussionId: string,
  message: string,
  interactionType?: InteractionType,
  attachmentUrl?: string
): Promise<{ success: boolean; commentId?: string; error?: string }> {
  const db = getDb();
  const discRes = await db.execute({
    sql: `SELECT mentor_id, mentee_id, title FROM mentoring_discussions WHERE id = ?;`,
    args: [discussionId],
  });

  if (discRes.rows.length === 0) {
    return { success: false, error: "Utas diskusi tidak ditemukan." };
  }
  const disc = discRes.rows[0];
  const mentorId = String(disc.mentor_id);
  const menteeId = String(disc.mentee_id);

  if (userId !== mentorId && userId !== menteeId) {
    return { success: false, error: "Akses ditolak ke diskusi ini." };
  }

  if (attachmentUrl && !/^https?:\/\//i.test(attachmentUrl)) {
    return { success: false, error: "Tautan lampiran harus diawali http:// atau https://." };
  }

  const cId = `comm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO mentoring_comments (id, discussion_id, user_id, message, interaction_type, attachment_url) VALUES (?, ?, ?, ?, ?, ?);`,
    args: [
      cId,
      discussionId,
      userId,
      message.trim(),
      interactionType || "CHAT",
      attachmentUrl?.trim() || null,
    ],
  });

  const recipientId = userId === mentorId ? menteeId : mentorId;
  await db.execute({
    sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url) VALUES (?, ?, 'FEEDBACK_RECEIVED', 'Balasan Diskusi Mentoring', ?, '/mentoring');`,
    args: [
      `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      recipientId,
      `Pesan baru pada topik '${String(disc.title)}'.`,
    ],
  });

  return { success: true, commentId: cId };
}
