import { getDb } from "../db/client";
import { syncApproachingDeadlineNotifications } from "./notification.service";

export interface MaturityBreakdown {
  assessmentPoints: number; // 0 or 20
  targetCareerPoints: number; // 0 or 20
  idpPoints: number; // 0..30
  evidencePoints: number; // 0, 10, 20, or 30
  totalScore: number; // 0..100
}

export interface RecommendedActivityItem {
  id: string;
  pillar: "ASSESS" | "MAP" | "DEVELOP" | "PROVE" | "MATCH" | "AI_MENTOR" | "PROFILE";
  title: string;
  description: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  href: string;
  ctaLabel: string;
  reason: string;
}

export interface StudentDashboardData {
  userId: string;
  studentName: string;
  avatarUrl: string | null;
  educationLevel: string;
  careerStage: "EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION";
  careerMaturity: "EXPLORE" | "PLAN" | "DEVELOP" | "READY";
  careerMaturityScore: number;
  maturityBreakdown: MaturityBreakdown;
  profileCompletion: number;
  onboardingCompleted: boolean;
  schoolName: string | null;
  studyProgram: string | null;
  graduationYear: number | null;
  careerAspiration: string | null;
  shortTermGoal: string | null;
  assessmentCompleted: boolean;
  assessmentCount: number;
  hollandSummary: string | null;
  targetCareerId: string | null;
  targetCareerTitle: string | null;
  targetCareerCategory: string | null;
  skillGapCount: number;
  topSkillGaps: string[];
  activeIdp: {
    id: string;
    title: string;
    progressPercentage: number;
    activityCount: number;
    completedCount: number;
  } | null;
  portfolioItemsCount: number;
  evidenceFilesCount: number;
  validatedEvidenceCount: number;
  pendingTasksCount: number;
  skillPassportCounts: {
    claimed: number;
    evidenceBacked: number;
    mentorValidated: number;
  };
  recommendedActivities: RecommendedActivityItem[];
  recentNotifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    linkUrl: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
}

export interface InstitutionAnalyticsData {
  totalStudents: number;
  totalMentors: number;
  maturityDistribution: {
    EXPLORE: number;
    PLAN: number;
    DEVELOP: number;
    READY: number;
  };
  averageIdpCompletion: number;
  topCareerTargets: Array<{ title: string; count: number }>;
  commonSkillGaps: Array<{ name: string; count: number }>;
  privacySuppressed: boolean;
  privacyMinCohort: number;
}

/**
 * Computes and persists evidence-based Career Maturity (L1–L4) and score breakdown (0..100).
 * Strictly derived from personal progress evidence, never from age or education level alone.
 */
export async function recalculateCareerMaturity(userId: string): Promise<{
  careerMaturity: "EXPLORE" | "PLAN" | "DEVELOP" | "READY";
  careerMaturityScore: number;
  breakdown: MaturityBreakdown;
}> {
  const db = getDb();

  const [attRes, profRes, idpRes, evidRes] = await Promise.all([
    db.execute({
      sql: `SELECT COUNT(*) as count FROM assessment_results WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT target_career_id FROM profiles WHERE id = ? LIMIT 1;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT progress_percentage FROM development_plans WHERE user_id = ? AND status = 'ACTIVE' ORDER BY updated_at DESC LIMIT 1;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT validation_status FROM evidence_files WHERE user_id = ?;`,
      args: [userId],
    }),
  ]);

  const hasAssessment = Number(attRes.rows[0]?.count ?? 0) > 0 ? 1 : 0;
  const hasTargetCareer = profRes.rows[0]?.target_career_id ? 1 : 0;
  const idpProgress = idpRes.rows[0]?.progress_percentage
    ? Number(idpRes.rows[0].progress_percentage)
    : 0;

  const totalEvidence = evidRes.rows.length;
  const validatedEvidence = evidRes.rows.filter(
    (r) => String(r.validation_status) === "VALIDATED"
  ).length;

  let evidencePoints = 0;
  if (validatedEvidence >= 2) {
    evidencePoints = 30;
  } else if (validatedEvidence === 1) {
    evidencePoints = 20;
  } else if (totalEvidence > 0) {
    evidencePoints = 10;
  }

  const assessmentPoints = hasAssessment * 20;
  const targetCareerPoints = hasTargetCareer * 20;
  const idpPoints = Math.round(idpProgress * 0.3);
  const score = Math.min(
    100,
    Math.max(0, assessmentPoints + targetCareerPoints + idpPoints + evidencePoints)
  );

  let stage: "EXPLORE" | "PLAN" | "DEVELOP" | "READY" = "EXPLORE";
  if (score >= 85) {
    stage = "READY";
  } else if (score >= 60) {
    stage = "DEVELOP";
  } else if (score >= 30) {
    stage = "PLAN";
  }

  await db.execute({
    sql: `UPDATE profiles SET career_maturity = ?, career_maturity_score = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [stage, score, userId],
  });

  return {
    careerMaturity: stage,
    careerMaturityScore: score,
    breakdown: {
      assessmentPoints,
      targetCareerPoints,
      idpPoints,
      evidencePoints,
      totalScore: score,
    },
  };
}

function buildRecommendedActivities(params: {
  careerStage: StudentDashboardData["careerStage"];
  profileCompletion: number;
  onboardingCompleted: boolean;
  assessmentCompleted: boolean;
  hollandSummary: string | null;
  targetCareerId: string | null;
  targetCareerTitle: string | null;
  shortTermGoal: string | null;
  topSkillGaps: string[];
  activeIdp: StudentDashboardData["activeIdp"];
  evidenceFilesCount: number;
  validatedEvidenceCount: number;
  pendingTasksCount: number;
}): RecommendedActivityItem[] {
  const recs: RecommendedActivityItem[] = [];

  if (!params.onboardingCompleted || params.profileCompletion < 60) {
    recs.push({
      id: "rec-profile",
      pillar: "PROFILE",
      title: !params.onboardingCompleted
        ? "Selesaikan Onboarding Profil Karier"
        : "Lengkapi Profil Pendidikan & Tujuan Karier",
      description: `Kelengkapan profil Anda saat ini ${params.profileCompletion}%. Lengkapi latar belakang studi, minat, dan target karier agar rekomendasi sistem lebih presisi.`,
      priority: "HIGH",
      href: !params.onboardingCompleted ? "/onboarding" : "/profile",
      ctaLabel: !params.onboardingCompleted ? "Lanjutkan Onboarding" : "Perbarui Profil",
      reason: "Kelengkapan profil dasar meningkatkan akurasi pemetaan tahap karier.",
    });
  }

  if (!params.assessmentCompleted) {
    recs.push({
      id: "rec-assess",
      pillar: "ASSESS",
      title: "Ikuti Asesmen Minat Holland RIASEC",
      description:
        "Anda belum memiliki hasil asesmen psikometri. Selesaikan tes minat untuk memetakan kecenderungan karier Anda secara deterministik.",
      priority: "HIGH",
      href: "/assessments",
      ctaLabel: "Mulai Asesmen",
      reason: "Diperlukan untuk mengaktifkan skor kecocokan profesi & menaikkan Maturity +20 poin.",
    });
  }

  if (!params.targetCareerId) {
    recs.push({
      id: "rec-map",
      pillar: "MAP",
      title: "Tetapkan Target Okupasi Karier (MAP)",
      description: params.hollandSummary
        ? `Berdasarkan ${params.hollandSummary}, jelajahi katalog okupasi O*NET & KBJI untuk mengunci target karier utama.`
        : "Pilih target profesi atau jalur studi dari katalog O*NET & KBJI untuk membuka analisis skill gap.",
      priority: "HIGH",
      href: "/career-map",
      ctaLabel: "Pilih Target Karier",
      reason: `Tahap ${params.careerStage} membutuhkan arah target agar rencana pengembangan dapat disusun.`,
    });
  }

  if (params.topSkillGaps.length > 0 && !params.activeIdp) {
    recs.push({
      id: "rec-idp-create",
      pillar: "DEVELOP",
      title: `Buat IDP untuk Mengatasi ${params.topSkillGaps.length} Skill Gap`,
      description: `Prioritas keahlian yang belum terbukti untuk ${params.targetCareerTitle || "target Anda"}: ${params.topSkillGaps.slice(0, 3).join(", ")}.`,
      priority: "HIGH",
      href: "/development-plans",
      ctaLabel: "Susun Rencana IDP",
      reason: "Menjembatani kesenjangan kompetensi antara profil Anda dan target karier.",
    });
  } else if (params.activeIdp && params.activeIdp.progressPercentage < 100) {
    recs.push({
      id: "rec-idp-progress",
      pillar: "DEVELOP",
      title: `Lanjutkan Aktivitas IDP (${params.activeIdp.completedCount}/${params.activeIdp.activityCount} Selesai)`,
      description: params.topSkillGaps.length > 0
        ? `Fokus penutupan skill gap berikutnya: ${params.topSkillGaps.slice(0, 2).join(", ")}.`
        : `Pertahankan progres pada "${params.activeIdp.title}" (${params.activeIdp.progressPercentage}%).`,
      priority: "MEDIUM",
      href: "/development-plans",
      ctaLabel: "Kelola IDP",
      reason: params.shortTermGoal
        ? `Mendukung target jangka pendek: "${params.shortTermGoal}".`
        : "Progres IDP menyumbang hingga +30 poin ke Career Maturity.",
    });
  }

  if (params.evidenceFilesCount === 0 || params.validatedEvidenceCount === 0) {
    recs.push({
      id: "rec-prove",
      pillar: "PROVE",
      title:
        params.evidenceFilesCount === 0
          ? "Dokumentasikan Karya Pertama di Skill Passport"
          : "Ajukan Validasi Mentor untuk Bukti Karya Anda",
      description:
        params.evidenceFilesCount === 0
          ? "Unggah proyek, sertifikat, atau pengalaman relevan untuk meningkatkan kredibilitas kompetensi."
          : `Anda memiliki ${params.evidenceFilesCount} bukti karya. Lanjutkan pengajuan review untuk memperoleh status Mentor Validated.`,
      priority: params.careerStage === "DEVELOP" || params.careerStage === "TRANSITION" ? "HIGH" : "MEDIUM",
      href: "/portfolio",
      ctaLabel: "Buka Skill Passport",
      reason: "Bukti portofolio tervalidasi menyumbang hingga +30 poin ke kesiapan karier L4.",
    });
  }

  if (params.pendingTasksCount > 0 || params.careerStage === "TRANSITION" || recs.length < 3) {
    recs.push({
      id: "rec-match-ai",
      pillar: params.careerStage === "TRANSITION" || params.careerStage === "DEVELOP" ? "MATCH" : "AI_MENTOR",
      title:
        params.careerStage === "TRANSITION" || params.careerStage === "DEVELOP"
          ? "Cek Kelayakan Magang, Beasiswa & Karier (MATCH)"
          : "Diskusikan Arah Belajar dengan AI Career Mentor",
      description:
        params.careerStage === "TRANSITION" || params.careerStage === "DEVELOP"
          ? "Evaluasi kesesuaian kompetensi tervalidasi Anda terhadap peluang magang, beasiswa, dan rekrutmen aktif."
          : "Gunakan AI Career Mentor untuk membedah pilihan studi dan langkah eksplorasi sesuai tahap Anda.",
      priority: "MEDIUM",
      href: params.careerStage === "TRANSITION" || params.careerStage === "DEVELOP" ? "/opportunities" : "/ai-mentor",
      ctaLabel:
        params.careerStage === "TRANSITION" || params.careerStage === "DEVELOP"
          ? "Buka Modul MATCH"
          : "Tanya AI Mentor",
      reason: `Diselaraskan dengan Career Stage ${params.careerStage}.`,
    });
  }

  return recs.slice(0, 4);
}

export async function getStudentDashboard(userId: string): Promise<StudentDashboardData> {
  const db = getDb();

  await syncApproachingDeadlineNotifications(userId).catch((err) => {
    console.error("Dashboard deadline notification sync warning:", err);
  });

  // Re-evaluate maturity first so profile score and stage are guaranteed current
  const maturityRes = await recalculateCareerMaturity(userId);

  const [uRes, aRes, idpRes, tRes, spRes, pItemRes, evidRes, nRes] = await Promise.all([
    db.execute({
      sql: `SELECT u.full_name, u.avatar_url, p.*, o.title as target_title, o.category as target_category
            FROM users u
            JOIN profiles p ON u.id = p.id
            LEFT JOIN occupations o ON p.target_career_id = o.id
            WHERE u.id = ?
            LIMIT 1;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT summary FROM assessment_results WHERE user_id = ? ORDER BY created_at DESC;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT dp.id, dp.title, dp.progress_percentage,
                   COUNT(da.id) as act_count,
                   SUM(CASE WHEN da.status = 'COMPLETED' THEN 1 ELSE 0 END) as comp_count
            FROM development_plans dp
            LEFT JOIN development_activities da ON dp.id = da.plan_id
            WHERE dp.user_id = ? AND dp.status = 'ACTIVE'
            GROUP BY dp.id, dp.title, dp.progress_percentage
            LIMIT 1;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM mentoring_tasks WHERE mentee_id = ? AND status = 'PENDING';`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT tier, COUNT(*) as count FROM competency_evidence WHERE user_id = ? GROUP BY tier;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM portfolio_items WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT validation_status FROM evidence_files WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT id, type, title, message, link_url, is_read, created_at
            FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 6;`,
      args: [userId],
    }),
  ]);

  const user = uRes.rows[0];
  const targetCareerId = user?.target_career_id ? String(user.target_career_id) : null;

  // Query real skill gaps against target occupation if a target occupation is selected
  let topSkillGaps: string[] = [];
  if (targetCareerId) {
    const gapRes = await db.execute({
      sql: `SELECT c.name
            FROM occupation_competencies oc
            JOIN competencies c ON oc.competency_id = c.id
            WHERE oc.occupation_id = ?
              AND oc.competency_id NOT IN (
                SELECT competency_id FROM competency_evidence WHERE user_id = ?
              )
            ORDER BY CASE oc.importance WHEN 'CRITICAL' THEN 1 WHEN 'IMPORTANT' THEN 2 ELSE 3 END
            LIMIT 5;`,
      args: [targetCareerId, userId],
    });
    topSkillGaps = gapRes.rows.map((r) => String(r.name));
  }

  const spCounts = { claimed: 0, evidenceBacked: 0, mentorValidated: 0 };
  for (const row of spRes.rows) {
    if (row.tier === "MENTOR_VALIDATED") spCounts.mentorValidated = Number(row.count);
    else if (row.tier === "EVIDENCE_BACKED") spCounts.evidenceBacked = Number(row.count);
    else spCounts.claimed = Number(row.count);
  }

  const activeIdp =
    idpRes.rows.length > 0
      ? {
          id: String(idpRes.rows[0].id),
          title: String(idpRes.rows[0].title),
          progressPercentage: Number(idpRes.rows[0].progress_percentage),
          activityCount: Number(idpRes.rows[0].act_count || 0),
          completedCount: Number(idpRes.rows[0].comp_count || 0),
        }
      : null;

  const careerStage =
    (user?.career_stage as StudentDashboardData["careerStage"]) || "EXPLORE";
  const profileCompletion = user ? Number(user.profile_completion || 0) : 0;
  const onboardingCompleted = Boolean(Number(user?.onboarding_completed ?? 0));
  const assessmentCompleted = aRes.rows.length > 0;
  const hollandSummary = aRes.rows[0]?.summary ? String(aRes.rows[0].summary) : null;
  const targetCareerTitle = user?.target_title ? String(user.target_title) : null;
  const shortTermGoal = user?.short_term_goal ? String(user.short_term_goal) : null;
  const evidenceFilesCount = evidRes.rows.length;
  const validatedEvidenceCount = evidRes.rows.filter(
    (r) => String(r.validation_status) === "VALIDATED"
  ).length;
  const pendingTasksCount = Number(tRes.rows[0]?.count ?? 0);

  const recommendedActivities = buildRecommendedActivities({
    careerStage,
    profileCompletion,
    onboardingCompleted,
    assessmentCompleted,
    hollandSummary,
    targetCareerId,
    targetCareerTitle,
    shortTermGoal,
    topSkillGaps,
    activeIdp,
    evidenceFilesCount,
    validatedEvidenceCount,
    pendingTasksCount,
  });

  return {
    userId,
    studentName: user ? String(user.full_name) : "Pengguna",
    avatarUrl: user?.avatar_url ? String(user.avatar_url) : null,
    educationLevel: user ? String(user.education_level) : "UMUM",
    careerStage,
    careerMaturity: maturityRes.careerMaturity,
    careerMaturityScore: maturityRes.careerMaturityScore,
    maturityBreakdown: maturityRes.breakdown,
    profileCompletion,
    onboardingCompleted,
    schoolName: user?.school_name ? String(user.school_name) : null,
    studyProgram: user?.study_program ? String(user.study_program) : null,
    graduationYear:
      user?.graduation_year !== null && user?.graduation_year !== undefined
        ? Number(user.graduation_year)
        : null,
    careerAspiration: user?.career_aspiration ? String(user.career_aspiration) : null,
    shortTermGoal,
    assessmentCompleted,
    assessmentCount: aRes.rows.length,
    hollandSummary,
    targetCareerId,
    targetCareerTitle,
    targetCareerCategory: user?.target_category ? String(user.target_category) : null,
    skillGapCount: topSkillGaps.length,
    topSkillGaps,
    activeIdp,
    portfolioItemsCount: Number(pItemRes.rows[0]?.count ?? 0),
    evidenceFilesCount,
    validatedEvidenceCount,
    pendingTasksCount,
    skillPassportCounts: spCounts,
    recommendedActivities,
    recentNotifications: nRes.rows.map((n) => ({
      id: String(n.id),
      type: String(n.type),
      title: String(n.title),
      message: String(n.message),
      linkUrl: n.link_url ? String(n.link_url) : null,
      isRead: Boolean(Number(n.is_read ?? 0)),
      createdAt: String(n.created_at),
    })),
  };
}

const K_ANONYMITY_MIN_COHORT = 5;

export async function getInstitutionAnalytics(institutionId?: string): Promise<InstitutionAnalyticsData> {
  const db = getDb();

  const [sRes, mRes, matRes, idpRes, topOccRes, gapRes] = await Promise.all([
    db.execute({
      sql: `SELECT COUNT(*) as count FROM institution_memberships WHERE member_role = 'STUDENT' ${
        institutionId ? "AND institution_id = ?" : ""
      };`,
      args: institutionId ? [institutionId] : [],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM institution_memberships WHERE member_role = 'MENTOR' ${
        institutionId ? "AND institution_id = ?" : ""
      };`,
      args: institutionId ? [institutionId] : [],
    }),
    db.execute({
      sql: `SELECT p.career_maturity, COUNT(*) as count
            FROM profiles p
            JOIN institution_memberships im ON p.id = im.user_id
            WHERE im.member_role = 'STUDENT' ${institutionId ? "AND im.institution_id = ?" : ""}
            GROUP BY p.career_maturity;`,
      args: institutionId ? [institutionId] : [],
    }),
    db.execute({
      sql: `SELECT AVG(dp.progress_percentage) as avg_prog
            FROM development_plans dp
            JOIN institution_memberships im ON dp.user_id = im.user_id
            WHERE im.member_role = 'STUDENT' AND dp.status = 'ACTIVE' ${institutionId ? "AND im.institution_id = ?" : ""};`,
      args: institutionId ? [institutionId] : [],
    }),
    db.execute({
      sql: `SELECT o.title, COUNT(*) as count
            FROM profiles p
            JOIN occupations o ON p.target_career_id = o.id
            JOIN institution_memberships im ON p.id = im.user_id
            WHERE im.member_role = 'STUDENT' ${institutionId ? "AND im.institution_id = ?" : ""}
            GROUP BY o.id, o.title
            ORDER BY count DESC
            LIMIT 5;`,
      args: institutionId ? [institutionId] : [],
    }),
    db.execute(`
      SELECT c.name, COUNT(*) as count
      FROM occupation_competencies oc
      JOIN competencies c ON oc.competency_id = c.id
      GROUP BY c.id, c.name
      ORDER BY count DESC
      LIMIT 5;
    `),
  ]);

  const totalStudents = Number(sRes.rows[0]?.count ?? 0);
  const totalMentors = Number(mRes.rows[0]?.count ?? 0);
  const privacySuppressed = totalStudents < K_ANONYMITY_MIN_COHORT;

  if (privacySuppressed) {
    return {
      totalStudents,
      totalMentors,
      maturityDistribution: { EXPLORE: 0, PLAN: 0, DEVELOP: 0, READY: 0 },
      averageIdpCompletion: 0,
      topCareerTargets: [],
      commonSkillGaps: [],
      privacySuppressed: true,
      privacyMinCohort: K_ANONYMITY_MIN_COHORT,
    };
  }

  const dist = { EXPLORE: 0, PLAN: 0, DEVELOP: 0, READY: 0 };
  for (const r of matRes.rows) {
    const k = String(r.career_maturity) as keyof typeof dist;
    if (dist[k] !== undefined) {
      dist[k] = Number(r.count);
    }
  }

  return {
    totalStudents,
    totalMentors,
    maturityDistribution: dist,
    averageIdpCompletion: Math.round(Number(idpRes.rows[0]?.avg_prog || 0)),
    topCareerTargets: topOccRes.rows.map((r) => ({ title: String(r.title), count: Number(r.count) })),
    commonSkillGaps: gapRes.rows.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    privacySuppressed: false,
    privacyMinCohort: K_ANONYMITY_MIN_COHORT,
  };
}
