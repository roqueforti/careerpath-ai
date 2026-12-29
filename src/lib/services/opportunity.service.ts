import { getDb } from "../db/client";
import { invalidateCache } from "../cache/server-cache";
import { logAudit } from "./audit.service";

export const MATCH_METHODOLOGY = {
  formula:
    "S_match = 0.45 * CompetencyEvidence + 0.25 * EducationFit + 0.20 * CareerGoalAlignment + 0.10 * PortfolioReadiness",
  weights: {
    competencyEvidence: 0.45,
    educationFit: 0.25,
    careerGoalAlignment: 0.2,
    portfolioReadiness: 0.1,
  },
  tierCredits: {
    MENTOR_VALIDATED: 1.0,
    EVIDENCE_BACKED: 0.85,
    CLAIMED: 0.35,
    NONE: 0.0,
  },
  eligibilityThresholds: {
    ELIGIBLE:
      "Skor >= 75%, jenjang pendidikan sesuai, dan tidak ada gap kompetensi wajib yang kosong.",
    POTENTIAL_MATCH:
      "Skor >= 45% dan jenjang pendidikan sesuai; masih perlu bukti atau validasi kompetensi tambahan.",
    NOT_ELIGIBLE:
      "Skor < 45% atau prasyarat jenjang pendidikan/kompetensi wajib belum terpenuhi.",
  },
} as const;

export interface OpportunityRequiredCompetency {
  id: string;
  name: string;
  code: string;
  category: string;
  isMandatory: boolean;
}

export interface OpportunityItem {
  id: string;
  title: string;
  type: "INTERNSHIP" | "SCHOLARSHIP" | "TRAINING" | "JOB";
  organization: string;
  location: string;
  workType: "REMOTE" | "HYBRID" | "ON_SITE";
  educationLevel: string;
  description: string;
  requirements: string[];
  deadline?: string | null;
  availabilityStatus: "OPEN" | "CLOSING_SOON" | "EXPIRED";
  url: string;
  isActive: boolean;
  verifiedAt?: string | null;
  isSaved?: boolean;
  requiredCompetencies?: OpportunityRequiredCompetency[];
  proveMatchScore?: number | null;
  matchStatus?: "ELIGIBLE" | "POTENTIAL_MATCH" | "NOT_ELIGIBLE" | null;
  compatibilityExplanation?: string | null;
  matchedCompetencies?: string[];
  missingCompetencies?: string[];
}

export interface MatchBreakdown {
  competencyEvidence: number;
  educationFit: number;
  careerGoalAlignment: number;
  portfolioReadiness: number;
}

export interface EligibilityDiagnosis {
  status: "ELIGIBLE" | "POTENTIAL_MATCH" | "NOT_ELIGIBLE";
  matchPercentage: number;
  breakdown: MatchBreakdown;
  compatibilityExplanation: string;
  fulfilledRequirements: string[];
  unfulfilledRequirements: string[];
  recommendedActions: Array<{
    title: string;
    reason: string;
    href: string;
  }>;
  actionableRecommendations: string;
}

export interface OpportunityDetail extends OpportunityItem {
  requiredCompetencies: OpportunityRequiredCompetency[];
  diagnosis?: EligibilityDiagnosis | null;
}

interface UserMatchContext {
  educationLevel: string;
  studyProgram: string;
  preferredFields: string;
  interests: string;
  careerAspiration: string;
  existingSkills: string;
  careerStage: string;
  targetCareerTitle: string;
  targetCareerCategory: string;
  userCompMap: Map<string, { name: string; tier: string }>;
  portfolioItemsCount: number;
  evidenceFilesCount: number;
  validatedEvidenceCount: number;
}

function clampPct(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function tokenize(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
}

function computeDeadlineStatus(deadline: string | null | undefined): "OPEN" | "CLOSING_SOON" | "EXPIRED" {
  if (!deadline) return "OPEN";
  const parsed = Date.parse(deadline);
  if (Number.isNaN(parsed)) return "OPEN";
  const diffDays = (parsed - Date.now()) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return "EXPIRED";
  if (diffDays <= 14) return "CLOSING_SOON";
  return "OPEN";
}

function matchesEducationLevel(oppEdu: string, userEdu: string): boolean {
  if (oppEdu === "SEMUA") return true;
  if (oppEdu === "MAHASISWA") return userEdu === "MAHASISWA" || userEdu === "MAHASISWA_AKHIR" || userEdu === "UMUM";
  if (oppEdu === "SMA_SMK") return userEdu === "SMA" || userEdu === "SMK" || userEdu === "MA";
  if (oppEdu === "SMP") return userEdu === "SMP";
  return false;
}

async function loadUserMatchContext(userId: string): Promise<UserMatchContext> {
  const db = getDb();
  const [profRes, compRes, portRes, evidRes] = await Promise.all([
    db.execute({
      sql: `SELECT p.*, o.title as target_career_title, o.category as target_career_category
            FROM profiles p
            LEFT JOIN occupations o ON p.target_career_id = o.id
            WHERE p.id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT ce.competency_id, ce.tier, c.name
            FROM competency_evidence ce
            JOIN competencies c ON ce.competency_id = c.id
            WHERE ce.user_id = ?;`,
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
  ]);

  const prof = profRes.rows[0];
  const userCompMap = new Map<string, { name: string; tier: string }>();
  for (const c of compRes.rows) {
    userCompMap.set(String(c.competency_id), {
      name: String(c.name),
      tier: String(c.tier),
    });
  }

  const evidenceFilesCount = evidRes.rows.filter(
    (e) => String(e.validation_status) !== "REJECTED"
  ).length;
  const validatedEvidenceCount = evidRes.rows.filter(
    (e) => String(e.validation_status) === "VALIDATED"
  ).length;

  return {
    educationLevel: prof?.education_level ? String(prof.education_level) : "UMUM",
    studyProgram: prof?.study_program ? String(prof.study_program) : "",
    preferredFields: prof?.preferred_fields ? String(prof.preferred_fields) : "",
    interests: prof?.interests ? String(prof.interests) : "",
    careerAspiration: prof?.career_aspiration ? String(prof.career_aspiration) : "",
    existingSkills: prof?.existing_skills ? String(prof.existing_skills) : "",
    careerStage: prof?.career_stage ? String(prof.career_stage) : "EXPLORE",
    targetCareerTitle: prof?.target_career_title ? String(prof.target_career_title) : "",
    targetCareerCategory: prof?.target_career_category ? String(prof.target_career_category) : "",
    userCompMap,
    portfolioItemsCount: Number(portRes.rows[0]?.count ?? 0),
    evidenceFilesCount,
    validatedEvidenceCount,
  };
}

function evaluateMatchDeterministic(
  opp: {
    id: string;
    title: string;
    type: string;
    educationLevel: string;
    description: string;
    requirements: string[];
  },
  reqComps: OpportunityRequiredCompetency[],
  ctx: UserMatchContext
): EligibilityDiagnosis {
  const fulfilled: string[] = [];
  const unfulfilled: string[] = [];
  const matchedCompetencies: string[] = [];
  const missingCompetencies: string[] = [];
  const recommendedActions: EligibilityDiagnosis["recommendedActions"] = [];

  // 1. Competency & Skill Passport Alignment (45%)
  let compScore = 50;
  let missingMandatory = false;

  if (reqComps.length > 0) {
    let earnedWeight = 0;
    let totalWeight = 0;

    for (const rc of reqComps) {
      const w = rc.isMandatory ? 1.5 : 1.0;
      totalWeight += w;
      const entry = ctx.userCompMap.get(rc.id);

      if (entry?.tier === "MENTOR_VALIDATED") {
        earnedWeight += w * MATCH_METHODOLOGY.tierCredits.MENTOR_VALIDATED;
        fulfilled.push(`Kompetensi tervalidasi mentor: ${rc.name}`);
        matchedCompetencies.push(rc.name);
      } else if (entry?.tier === "EVIDENCE_BACKED") {
        earnedWeight += w * MATCH_METHODOLOGY.tierCredits.EVIDENCE_BACKED;
        fulfilled.push(`Kompetensi didukung bukti PROVE: ${rc.name}`);
        matchedCompetencies.push(rc.name);
      } else if (entry?.tier === "CLAIMED") {
        earnedWeight += w * MATCH_METHODOLOGY.tierCredits.CLAIMED;
        unfulfilled.push(
          `Kompetensi '${rc.name}' masih berstatus klaim (CLAIMED); unggah bukti karya di PROVE untuk kredit penuh.`
        );
        missingCompetencies.push(`${rc.name} (Need Evidence)`);
        recommendedActions.push({
          title: `Unggah Bukti Kompetensi ${rc.name}`,
          reason: "Meningkatkan bobot kompetensi dari klaim mandiri (35%) menjadi Evidence-Backed (85%).",
          href: "/portfolio",
        });
      } else {
        if (rc.isMandatory) missingMandatory = true;
        unfulfilled.push(`Belum memiliki kompetensi prasyarat: ${rc.name}`);
        missingCompetencies.push(rc.name);
        recommendedActions.push({
          title: `Pelajari & Tambahkan ${rc.name} ke IDP`,
          reason: "Kompetensi prasyarat ini belum tercatat pada Skill Passport Anda.",
          href: "/development-plans",
        });
      }
    }

    compScore = totalWeight > 0 ? clampPct((earnedWeight / totalWeight) * 100) : 50;
  } else {
    // Textual requirement alignment when opportunity has no explicit competency_id links
    const userSkillText = [
      ...Array.from(ctx.userCompMap.values()).map((v) => v.name),
      ctx.existingSkills,
      ctx.studyProgram,
    ]
      .join(" ")
      .toLowerCase();
    const reqTokens = Array.from(new Set(tokenize(`${opp.requirements.join(" ")} ${opp.description}`)));
    const matchedTokens = reqTokens.filter((t) => userSkillText.includes(t));
    const overlapRatio = reqTokens.length > 0 ? Math.min(1, matchedTokens.length / Math.min(6, reqTokens.length)) : 0.4;
    compScore = clampPct(30 + overlapRatio * 70);
    if (matchedTokens.length > 0) {
      fulfilled.push(`Keselarasan kualifikasi deskriptif terdeteksi (${matchedTokens.slice(0, 3).join(", ")})`);
    } else {
      unfulfilled.push("Tambahkan bukti karya atau kompetensi relevan di Skill Passport PROVE.");
      recommendedActions.push({
        title: "Lengkapi Bukti Karya di PROVE",
        reason: "Memperkuat kelayakan kualifikasi kualitatif untuk peluang ini.",
        href: "/portfolio",
      });
    }
  }

  // 2. Educational Background Fit (25%)
  const eduMatched = matchesEducationLevel(opp.educationLevel, ctx.educationLevel);
  let educationFit = eduMatched ? 80 : 15;
  const reqTextLower = `${opp.requirements.join(" ")} ${opp.description}`.toLowerCase();
  const studyTokens = tokenize(`${ctx.studyProgram} ${ctx.preferredFields}`);
  if (eduMatched) {
    const studyBonus = studyTokens.some((t) => reqTextLower.includes(t)) ? 20 : 10;
    educationFit = clampPct(80 + studyBonus);
    fulfilled.push(`Jenjang pendidikan (${ctx.educationLevel}) memenuhi syarat target (${opp.educationLevel})`);
  } else {
    unfulfilled.push(
      `Jenjang pendidikan disyaratkan: ${opp.educationLevel} (profil saat ini: ${ctx.educationLevel})`
    );
  }

  // 3. Career Goals & Profile Alignment (20%)
  const userGoalTokens = Array.from(
    new Set(tokenize(`${ctx.targetCareerTitle} ${ctx.targetCareerCategory} ${ctx.careerAspiration} ${ctx.interests}`))
  );
  const oppGoalText = `${opp.title} ${opp.type} ${opp.description}`.toLowerCase();
  const goalOverlap = userGoalTokens.filter((t) => oppGoalText.includes(t)).length;
  let careerGoalAlignment = 40 + Math.min(60, goalOverlap * 18);
  if (ctx.targetCareerTitle && oppGoalText.includes(ctx.targetCareerTitle.toLowerCase())) {
    careerGoalAlignment = 100;
  }
  careerGoalAlignment = clampPct(careerGoalAlignment);
  if (careerGoalAlignment >= 70 && ctx.targetCareerTitle) {
    fulfilled.push(`Selaras dengan sasaran karier aktif Anda (${ctx.targetCareerTitle})`);
  }

  // 4. Portfolio Evidence Readiness (10%)
  const portfolioReadiness = clampPct(
    ctx.portfolioItemsCount * 25 + ctx.evidenceFilesCount * 15 + ctx.validatedEvidenceCount * 20
  );
  if (ctx.portfolioItemsCount > 0) {
    fulfilled.push(
      `Portofolio PROVE aktif (${ctx.portfolioItemsCount} karya, ${ctx.validatedEvidenceCount} bukti tervalidasi mentor)`
    );
  } else {
    unfulfilled.push("Belum memiliki portofolio terpublikasi di modul PROVE.");
    recommendedActions.push({
      title: "Buat Portofolio Proyek di PROVE",
      reason: "Rekruter dan panitia seleksi mengevaluasi bukti karya nyata (10% bobot kesiapan).",
      href: "/portfolio",
    });
  }

  const matchPercentage = clampPct(
    compScore * MATCH_METHODOLOGY.weights.competencyEvidence +
      educationFit * MATCH_METHODOLOGY.weights.educationFit +
      careerGoalAlignment * MATCH_METHODOLOGY.weights.careerGoalAlignment +
      portfolioReadiness * MATCH_METHODOLOGY.weights.portfolioReadiness
  );

  let status: EligibilityDiagnosis["status"] = "NOT_ELIGIBLE";
  if (eduMatched && matchPercentage >= 75 && !missingMandatory) {
    status = "ELIGIBLE";
  } else if (eduMatched && matchPercentage >= 45) {
    status = "POTENTIAL_MATCH";
  }

  const compatibilityExplanation =
    `Skor kompatibilitas ${matchPercentage}% dihitung deterministik: ` +
    `Kompetensi (${compScore}% × 45%), Pendidikan (${educationFit}% × 25%), ` +
    `Tujuan Karier (${careerGoalAlignment}% × 20%), dan Kesiapan Portofolio (${portfolioReadiness}% × 10%).`;

  const actionableRecommendations =
    status === "ELIGIBLE"
      ? "Kualifikasi utama Anda sudah memenuhi syarat. Periksa kembali tenggat waktu dan unggah lamaran melalui tautan resmi."
      : status === "POTENTIAL_MATCH"
        ? "Anda berpotensi lolos. Tutup celah kompetensi pada modul DEVELOP dan unggah bukti terverifikasi di PROVE sebelum mendaftar."
        : "Terdapat persyaratan jenjang atau kompetensi utama yang belum terpenuhi. Gunakan peluang ini sebagai referensi pengembangan jangka menengah di IDP Anda.";

  // Deduplicate recommended actions by title
  const seenActionTitles = new Set<string>();
  const uniqueActions = recommendedActions.filter((a) => {
    if (seenActionTitles.has(a.title)) return false;
    seenActionTitles.add(a.title);
    return true;
  });

  return {
    status,
    matchPercentage,
    breakdown: {
      competencyEvidence: compScore,
      educationFit,
      careerGoalAlignment,
      portfolioReadiness,
    },
    compatibilityExplanation,
    fulfilledRequirements: fulfilled,
    unfulfilledRequirements: unfulfilled,
    recommendedActions: uniqueActions,
    actionableRecommendations,
  };
}

export async function getOpportunities(
  userId?: string,
  filters?: {
    type?: string;
    workType?: string;
    educationLevel?: string;
    search?: string;
    savedOnly?: boolean;
  }
): Promise<OpportunityItem[]> {
  const db = getDb();
  let sql = `SELECT o.* FROM opportunities o WHERE o.is_active = 1`;
  const args: (string | number)[] = [];

  if (filters?.type && filters.type !== "ALL") {
    sql += ` AND o.type = ?`;
    args.push(filters.type);
  }

  if (filters?.workType && filters.workType !== "ALL") {
    sql += ` AND o.work_type = ?`;
    args.push(filters.workType);
  }

  if (filters?.educationLevel && filters.educationLevel !== "SEMUA") {
    sql += ` AND (o.education_level = ? OR o.education_level = 'SEMUA')`;
    args.push(filters.educationLevel);
  }

  if (filters?.search) {
    sql += ` AND (o.title LIKE ? OR o.organization LIKE ? OR o.description LIKE ? OR o.location LIKE ?)`;
    const pattern = `%${filters.search}%`;
    args.push(pattern, pattern, pattern, pattern);
  }

  sql += ` ORDER BY o.deadline ASC;`;
  const [res, allOppCompsRes] = await Promise.all([
    db.execute({ sql, args }),
    db.execute({
      sql: `SELECT oc.opportunity_id, oc.is_mandatory, c.id, c.name, c.code, c.category
            FROM opportunity_competencies oc
            JOIN competencies c ON oc.competency_id = c.id;`,
      args: [],
    }),
  ]);

  const oppCompsMap = new Map<string, OpportunityRequiredCompetency[]>();
  for (const row of allOppCompsRes.rows) {
    const oppId = String(row.opportunity_id);
    const list = oppCompsMap.get(oppId) ?? [];
    list.push({
      id: String(row.id),
      name: String(row.name),
      code: String(row.code),
      category: String(row.category),
      isMandatory: Boolean(row.is_mandatory),
    });
    oppCompsMap.set(oppId, list);
  }

  let savedSet = new Set<string>();
  let userCtx: UserMatchContext | null = null;

  if (userId) {
    const [sRes, loadedCtx] = await Promise.all([
      db.execute({
        sql: `SELECT opportunity_id FROM saved_opportunities WHERE user_id = ?;`,
        args: [userId],
      }),
      loadUserMatchContext(userId),
    ]);
    savedSet = new Set(sRes.rows.map((r) => String(r.opportunity_id)));
    userCtx = loadedCtx;
  }

  const mapped = res.rows.map((r) => {
    let reqs: string[] = [];
    try {
      reqs = JSON.parse(String(r.requirements_json));
    } catch {
      reqs = [];
    }

    const oppId = String(r.id);
    const reqComps = oppCompsMap.get(oppId) ?? [];
    const deadline = r.deadline ? String(r.deadline) : null;

    const baseItem: OpportunityItem = {
      id: oppId,
      title: String(r.title),
      type: r.type as OpportunityItem["type"],
      organization: String(r.organization),
      location: String(r.location),
      workType: r.work_type as OpportunityItem["workType"],
      educationLevel: String(r.education_level),
      description: String(r.description),
      requirements: reqs,
      deadline,
      availabilityStatus: computeDeadlineStatus(deadline),
      url: String(r.url),
      isActive: Boolean(r.is_active),
      verifiedAt: r.verified_at ? String(r.verified_at) : null,
      isSaved: savedSet.has(oppId),
      requiredCompetencies: reqComps,
      proveMatchScore: null,
      matchStatus: null,
      compatibilityExplanation: null,
      matchedCompetencies: [],
      missingCompetencies: [],
    };

    if (userCtx) {
      const diag = evaluateMatchDeterministic(baseItem, reqComps, userCtx);
      baseItem.proveMatchScore = diag.matchPercentage;
      baseItem.matchStatus = diag.status;
      baseItem.compatibilityExplanation = diag.compatibilityExplanation;
      baseItem.matchedCompetencies = reqComps
        .filter((rc) => {
          const t = userCtx!.userCompMap.get(rc.id)?.tier;
          return t === "MENTOR_VALIDATED" || t === "EVIDENCE_BACKED";
        })
        .map((rc) => rc.name);
      baseItem.missingCompetencies = reqComps
        .filter((rc) => {
          const t = userCtx!.userCompMap.get(rc.id)?.tier;
          return t !== "MENTOR_VALIDATED" && t !== "EVIDENCE_BACKED";
        })
        .map((rc) => rc.name);
    }

    return baseItem;
  });

  if (filters?.savedOnly) {
    return mapped.filter((m) => m.isSaved);
  }
  return mapped;
}

export async function getOpportunityById(id: string): Promise<OpportunityDetail | null> {
  const db = getDb();
  const [res, compRes] = await Promise.all([
    db.execute({
      sql: `SELECT * FROM opportunities WHERE id = ?;`,
      args: [id],
    }),
    db.execute({
      sql: `SELECT oc.is_mandatory, c.id, c.name, c.code, c.category
            FROM opportunity_competencies oc
            JOIN competencies c ON oc.competency_id = c.id
            WHERE oc.opportunity_id = ?
            ORDER BY oc.is_mandatory DESC, c.name ASC;`,
      args: [id],
    }),
  ]);

  if (res.rows.length === 0) return null;
  const r = res.rows[0];

  let reqs: string[] = [];
  try {
    reqs = JSON.parse(String(r.requirements_json));
  } catch {
    reqs = [];
  }

  const deadline = r.deadline ? String(r.deadline) : null;
  return {
    id: String(r.id),
    title: String(r.title),
    type: r.type as OpportunityItem["type"],
    organization: String(r.organization),
    location: String(r.location),
    workType: r.work_type as OpportunityItem["workType"],
    educationLevel: String(r.education_level),
    description: String(r.description),
    requirements: reqs,
    deadline,
    availabilityStatus: computeDeadlineStatus(deadline),
    url: String(r.url),
    isActive: Boolean(r.is_active),
    verifiedAt: r.verified_at ? String(r.verified_at) : null,
    requiredCompetencies: compRes.rows.map((c) => ({
      id: String(c.id),
      name: String(c.name),
      code: String(c.code),
      category: String(c.category),
      isMandatory: Boolean(c.is_mandatory),
    })),
  };
}

export async function getOpportunityDetailForUser(
  id: string,
  userId?: string
): Promise<OpportunityDetail | null> {
  const opp = await getOpportunityById(id);
  if (!opp) return null;
  if (!userId) return opp;

  const db = getDb();
  const [saveRes, ctx] = await Promise.all([
    db.execute({
      sql: `SELECT 1 FROM saved_opportunities WHERE user_id = ? AND opportunity_id = ?;`,
      args: [userId, id],
    }),
    loadUserMatchContext(userId),
  ]);

  const diagnosis = evaluateMatchDeterministic(opp, opp.requiredCompetencies, ctx);
  return {
    ...opp,
    isSaved: saveRes.rows.length > 0,
    proveMatchScore: diagnosis.matchPercentage,
    matchStatus: diagnosis.status,
    compatibilityExplanation: diagnosis.compatibilityExplanation,
    diagnosis,
  };
}

export async function evaluateOpportunityEligibility(
  userId: string,
  opportunityId: string
): Promise<EligibilityDiagnosis> {
  const opp = await getOpportunityById(opportunityId);
  if (!opp) {
    return {
      status: "NOT_ELIGIBLE",
      matchPercentage: 0,
      breakdown: {
        competencyEvidence: 0,
        educationFit: 0,
        careerGoalAlignment: 0,
        portfolioReadiness: 0,
      },
      compatibilityExplanation: "Peluang tidak ditemukan.",
      fulfilledRequirements: [],
      unfulfilledRequirements: ["Peluang tidak ditemukan."],
      recommendedActions: [],
      actionableRecommendations: "Pilih peluang aktif lain.",
    };
  }

  const ctx = await loadUserMatchContext(userId);
  return evaluateMatchDeterministic(opp, opp.requiredCompetencies, ctx);
}

export async function toggleSaveOpportunity(userId: string, opportunityId: string): Promise<boolean> {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT id FROM saved_opportunities WHERE user_id = ? AND opportunity_id = ?;`,
    args: [userId, opportunityId],
  });

  if (existing.rows.length > 0) {
    await db.execute({
      sql: `DELETE FROM saved_opportunities WHERE user_id = ? AND opportunity_id = ?;`,
      args: [userId, opportunityId],
    });
    return false;
  } else {
    await db.execute({
      sql: `INSERT INTO saved_opportunities (id, user_id, opportunity_id) VALUES (?, ?, ?);`,
      args: [`save-opp-${userId}-${opportunityId}`, userId, opportunityId],
    });
    const oppRes = await db.execute({
      sql: `SELECT title, deadline FROM opportunities WHERE id = ? LIMIT 1;`,
      args: [opportunityId],
    });
    const oppRow = oppRes.rows[0];
    if (oppRow) {
      const { createPreferenceAwareNotification } = await import("./notification.service");
      await createPreferenceAwareNotification({
        userId,
        type: "SYSTEM",
        preferenceKey: "notifyOpportunity",
        title: `Peluang Disimpan: ${String(oppRow.title).slice(0, 55)}`,
        message: oppRow.deadline
          ? `Tersimpan di daftar peluang Anda. Batas akhir pendaftaran: ${String(oppRow.deadline).slice(0, 10)}.`
          : "Tersimpan di daftar peluang Anda. Pantau kesesuaian kompetensi di modul MATCH.",
        linkUrl: `/opportunities/${opportunityId}`,
      });
    }
    return true;
  }
}

export async function createOpportunity(
  actorUserId: string,
  data: {
    title: string;
    type: "INTERNSHIP" | "SCHOLARSHIP" | "TRAINING" | "JOB";
    organization: string;
    location: string;
    workType: "REMOTE" | "HYBRID" | "ON_SITE";
    educationLevel: "SMP" | "SMA_SMK" | "MAHASISWA" | "SEMUA";
    description: string;
    requirements: string[];
    deadline?: string | null;
    url: string;
    competencyIds?: string[];
  }
): Promise<{ success: boolean; opportunityId?: string; error?: string }> {
  const db = getDb();
  if (!/^https?:\/\//i.test(data.url)) {
    return { success: false, error: "URL pendaftaran harus diawali http:// atau https://." };
  }

  const oppId = `opp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO opportunities (id, title, type, organization, location, work_type, education_level, description, requirements_json, deadline, url, is_active)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1);`,
    args: [
      oppId,
      data.title.trim(),
      data.type,
      data.organization.trim(),
      data.location.trim(),
      data.workType,
      data.educationLevel,
      data.description.trim(),
      JSON.stringify(data.requirements),
      data.deadline || null,
      data.url.trim(),
    ],
  });

  if (Array.isArray(data.competencyIds)) {
    for (const cid of data.competencyIds) {
      const ocId = `oc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      await db.execute({
        sql: `INSERT OR IGNORE INTO opportunity_competencies (id, opportunity_id, competency_id, is_mandatory) VALUES (?, ?, ?, 1);`,
        args: [ocId, oppId, cid],
      });
    }
  }

  await logAudit(actorUserId, "OPPORTUNITY_CREATED", "opportunities", oppId, { title: data.title });
  invalidateCache("landing:");
  return { success: true, opportunityId: oppId };
}

export async function updateOpportunity(
  actorUserId: string,
  id: string,
  updates: Partial<{
    title: string;
    organization: string;
    location: string;
    deadline: string | null;
    url: string;
    isActive: boolean;
  }>
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const existing = await db.execute({ sql: `SELECT * FROM opportunities WHERE id = ?;`, args: [id] });
  if (existing.rows.length === 0) {
    return { success: false, error: "Peluang tidak ditemukan." };
  }
  const row = existing.rows[0];

  if (updates.url && !/^https?:\/\//i.test(updates.url)) {
    return { success: false, error: "URL tidak valid." };
  }

  await db.execute({
    sql: `UPDATE opportunities SET title = ?, organization = ?, location = ?, deadline = ?, url = ?, is_active = ? WHERE id = ?;`,
    args: [
      updates.title?.trim() || String(row.title),
      updates.organization?.trim() || String(row.organization),
      updates.location?.trim() || String(row.location),
      updates.deadline !== undefined ? updates.deadline : row.deadline ? String(row.deadline) : null,
      updates.url?.trim() || String(row.url),
      updates.isActive !== undefined ? (updates.isActive ? 1 : 0) : Number(row.is_active ?? 1),
      id,
    ],
  });

  await logAudit(actorUserId, "OPPORTUNITY_UPDATED", "opportunities", id);
  invalidateCache("landing:");
  return { success: true };
}
