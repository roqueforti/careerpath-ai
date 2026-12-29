import { getDb } from "../db/client";
import { cachedFetch } from "../cache/server-cache";
import { recalculateCareerMaturity } from "./analytics.service";
import { logAudit } from "./audit.service";

export interface OccupationSummary {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  hollandCode: string;
  educationPaths: string;
  salaryRange?: string | null;
  outlook: string;
  onetCode?: string | null;
  kbjiCode?: string | null;
  growthRate?: string | null;
  industrySector?: string | null;
}

export interface OccupationCompetencyReq {
  id: string;
  name: string;
  code: string;
  category: string;
  expectedLevel: string;
  importance: string;
}

export interface OccupationDetail extends OccupationSummary {
  explorationActivities: string;
  kbliCode?: string | null;
  competencies: OccupationCompetencyReq[];
}

export interface ScoreBreakdown {
  riasecSimilarity: number;
  skillCoverage: number;
  academicAlignment: number;
  experienceAlignment: number;
}

export interface MatchFactors {
  interest_fit: string;
  matched_skills: string[];
  gap_skills: string[];
  education_fit: string;
  holland_code: string;
  breakdown: ScoreBreakdown;
  weights: {
    riasec: number;
    skill: number;
    academic: number;
    experience: number;
  };
  recommendation_explanation: string;
  assessment_sources: {
    riasec: string | null;
    competency: string | null;
    work_values: string | null;
  };
}

export interface CareerRecommendationItem {
  id: string;
  occupationId: string;
  title: string;
  slug: string;
  category: string;
  hollandCode: string;
  educationPaths: string;
  outlook: string;
  salaryRange: string | null;
  onetCode: string | null;
  kbjiCode: string | null;
  growthRate: string | null;
  industrySector: string | null;
  description: string;
  matchScore: number;
  isSaved: boolean;
  isTarget: boolean;
  calculatedAt: string;
  factors: Partial<MatchFactors>;
}

export interface SavedCareerItem extends OccupationSummary {
  savedCareerId: string;
  occupationId: string;
  savedAt: string;
  matchScore: number | null;
  isTarget: boolean;
}

export interface CareerProfileSummary {
  userId: string;
  fullName: string;
  educationLevel: string;
  careerStage: string;
  careerMaturity: string;
  careerMaturityScore: number;
  schoolName: string | null;
  studyProgram: string | null;
  graduationYear: number | null;
  aspirations: {
    studyGoal: string | null;
    careerAspiration: string | null;
    shortTermGoal: string | null;
    longTermGoal: string | null;
    preferredFields: string;
    interests: string;
    initialCareerInterests: string;
  };
  potentialSummary: {
    existingSkills: string;
    experienceSummary: string | null;
    projectsSummary: string | null;
    certificationsSummary: string | null;
    portfolioItemsCount: number;
    validatedCompetenciesCount: number;
    provenSkills: Array<{ id: string; name: string; category: string; tier: string }>;
  };
  assessments: Awaited<ReturnType<typeof getAssessmentProfileForMap>> & {
    completedCount: number;
  };
  targetCareer: OccupationSummary | null;
  savedCareersCount: number;
  savedCareerIds: string[];
  activeIdp: {
    id: string;
    title: string;
    targetCareerId: string;
    progressPercentage: number;
  } | null;
}

const RIASEC_KEYS: Array<{ code: string; name: string }> = [
  { code: "R", name: "Realistic" },
  { code: "I", name: "Investigative" },
  { code: "A", name: "Artistic" },
  { code: "S", name: "Social" },
  { code: "E", name: "Enterprising" },
  { code: "C", name: "Conventional" },
];

const FIT_WEIGHTS = {
  riasec: 0.4,
  skill: 0.3,
  academic: 0.2,
  experience: 0.1,
} as const;

function mapOccupationRow(r: Record<string, unknown>): OccupationSummary {
  return {
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    category: String(r.category),
    description: String(r.description),
    hollandCode: String(r.holland_code),
    educationPaths: String(r.education_paths),
    salaryRange: r.salary_range ? String(r.salary_range) : null,
    outlook: String(r.outlook),
    onetCode: r.onet_code ? String(r.onet_code) : null,
    kbjiCode: r.kbji_code ? String(r.kbji_code) : null,
    growthRate: r.growth_rate ? String(r.growth_rate) : null,
    industrySector: r.industry_sector ? String(r.industry_sector) : null,
  };
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function tokenizeKeywords(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);
}

/**
 * Computes 6-dimensional RIASEC cosine similarity (0..100) between the user's
 * assessment score vector and the occupation's Holland Code weights [1.0, 0.7, 0.4].
 */
export function computeRiasecCosineSimilarity(
  userDimensions: Record<string, number>,
  hollandCode: string
): { score: number; primaryMatched: boolean } {
  const code = hollandCode.toUpperCase().replace(/[^RIASEC]/g, "");
  const codeWeights = [1.0, 0.7, 0.4];

  const userVec: number[] = [];
  const occVec: number[] = [];

  for (const dim of RIASEC_KEYS) {
    const rawVal = Number(
      userDimensions[dim.name] ??
        userDimensions[dim.code] ??
        userDimensions[dim.name.toLowerCase()] ??
        0
    );
    userVec.push(Math.max(0, Number.isFinite(rawVal) ? rawVal : 0));

    const idx = code.indexOf(dim.code);
    occVec.push(idx >= 0 && idx < codeWeights.length ? codeWeights[idx] : idx >= 0 ? 0.25 : 0);
  }

  let dot = 0;
  let normU = 0;
  let normV = 0;
  for (let i = 0; i < RIASEC_KEYS.length; i++) {
    dot += userVec[i] * occVec[i];
    normU += userVec[i] * userVec[i];
    normV += occVec[i] * occVec[i];
  }

  if (normU <= 0 || normV <= 0) {
    return { score: 50, primaryMatched: false };
  }

  const cosine = dot / (Math.sqrt(normU) * Math.sqrt(normV));
  const scaled = clampScore(cosine * 100);
  const topUserIndex = userVec.indexOf(Math.max(...userVec));
  const primaryMatched = code.startsWith(RIASEC_KEYS[topUserIndex]?.code ?? "");

  return { score: scaled, primaryMatched };
}

function computeSkillCoverageScore(
  requiredSkills: OccupationCompetencyReq[],
  userCompIds: Set<string>,
  existingSkillsText: string,
  competencyAssessmentDims: Record<string, number> | null
): { score: number; matchedSkills: string[]; gapSkills: string[] } {
  const matchedSkills: string[] = [];
  const gapSkills: string[] = [];
  const declaredLower = existingSkillsText.toLowerCase();

  let weightedEarned = 0;
  let weightedTotal = 0;

  for (const req of requiredSkills) {
    const importanceWeight =
      req.importance === "CRITICAL" ? 2 : req.importance === "IMPORTANT" ? 1.5 : 1;
    weightedTotal += importanceWeight;

    const hasEvidence = userCompIds.has(req.id);
    const hasDeclared =
      !hasEvidence &&
      declaredLower.length > 0 &&
      tokenizeKeywords(req.name).some((kw) => declaredLower.includes(kw));

    if (hasEvidence) {
      weightedEarned += importanceWeight;
      matchedSkills.push(req.name);
    } else if (hasDeclared) {
      weightedEarned += importanceWeight * 0.45;
      matchedSkills.push(`${req.name} (Self-declared)`);
    } else {
      gapSkills.push(req.name);
    }
  }

  let score = weightedTotal > 0 ? (weightedEarned / weightedTotal) * 100 : 50;

  if (competencyAssessmentDims) {
    const vals = Object.values(competencyAssessmentDims).filter((v) => Number.isFinite(v));
    if (vals.length > 0) {
      const avg = vals.reduce((acc, v) => acc + v, 0) / vals.length;
      const assessRatio = Math.min(72, Math.round((avg / 15) * 72));
      score = Math.max(score, assessRatio * 0.85 + score * 0.15);
    }
  }

  return {
    score: clampScore(score),
    matchedSkills,
    gapSkills,
  };
}

function computeAcademicAlignmentScore(
  profileRow: Record<string, unknown> | undefined,
  occ: OccupationSummary
): number {
  if (!profileRow) return 50;

  const userAcademicTokens = new Set([
    ...tokenizeKeywords(profileRow.study_program ? String(profileRow.study_program) : ""),
    ...tokenizeKeywords(profileRow.preferred_fields ? String(profileRow.preferred_fields) : ""),
    ...tokenizeKeywords(profileRow.study_goal ? String(profileRow.study_goal) : ""),
    ...tokenizeKeywords(profileRow.interests ? String(profileRow.interests) : ""),
    ...tokenizeKeywords(profileRow.initial_career_interests ? String(profileRow.initial_career_interests) : ""),
    ...tokenizeKeywords(profileRow.career_aspiration ? String(profileRow.career_aspiration) : ""),
  ]);

  const occTargetText = `${occ.educationPaths} ${occ.category} ${occ.title} ${occ.industrySector || ""}`.toLowerCase();
  const occTokens = Array.from(new Set(tokenizeKeywords(occTargetText)));

  let overlapCount = 0;
  for (const token of occTokens) {
    if (userAcademicTokens.has(token)) overlapCount++;
  }

  let score = 45 + Math.min(45, overlapCount * 15);
  const eduLevel = profileRow.education_level ? String(profileRow.education_level) : "";
  if (eduLevel === "MAHASISWA" || eduLevel === "MAHASISWA_AKHIR") {
    score += 6;
  } else if (eduLevel === "SMA" || eduLevel === "SMK" || eduLevel === "MA") {
    score += 4;
  }

  return clampScore(score);
}

function computeExperienceAlignmentScore(
  profileRow: Record<string, unknown> | undefined,
  portfolioItemsCount: number,
  validatedCompCount: number,
  workValuesPrimary: string | null,
  occ: OccupationSummary
): number {
  let score = 40;

  const expText = [
    profileRow?.experience_summary ? String(profileRow.experience_summary) : "",
    profileRow?.projects_summary ? String(profileRow.projects_summary) : "",
    profileRow?.certifications_summary ? String(profileRow.certifications_summary) : "",
  ]
    .join(" ")
    .trim();

  if (expText.length > 0) {
    score += 15;
    const occTokens = tokenizeKeywords(`${occ.title} ${occ.category} ${occ.description}`);
    const expLower = expText.toLowerCase();
    if (occTokens.some((t) => expLower.includes(t))) {
      score += 15;
    }
  }

  score += Math.min(20, portfolioItemsCount * 5 + validatedCompCount * 4);

  if (workValuesPrimary) {
    score += occ.outlook === "VERY_HIGH" || occ.outlook === "HIGH" ? 10 : 6;
  }

  return clampScore(score);
}

export async function getOccupations(options?: {
  search?: string;
  category?: string;
}): Promise<OccupationSummary[]> {
  const isUnfiltered = (!options?.category || options.category === "ALL") && !options?.search;
  if (isUnfiltered) {
    return cachedFetch(
      "catalog:occupations:all",
      120_000,
      async () => {
        const db = getDb();
        const res = await db.execute({ sql: `SELECT * FROM occupations ORDER BY title ASC;`, args: [] });
        return res.rows.map((r) => mapOccupationRow(r));
      },
      { staleTtlMs: 600_000 }
    );
  }

  const db = getDb();
  let sql = `SELECT * FROM occupations WHERE 1=1`;
  const args: (string | number)[] = [];

  if (options?.category && options.category !== "ALL") {
    sql += ` AND category = ?`;
    args.push(options.category);
  }

  if (options?.search) {
    sql += ` AND (title LIKE ? OR description LIKE ? OR category LIKE ? OR education_paths LIKE ?)`;
    const pattern = `%${options.search}%`;
    args.push(pattern, pattern, pattern, pattern);
  }

  sql += ` ORDER BY title ASC;`;
  const res = await db.execute({ sql, args });

  return res.rows.map((r) => mapOccupationRow(r));
}

export async function getOccupationByIdOrSlug(idOrSlug: string): Promise<OccupationDetail | null> {
  return cachedFetch(
    `catalog:occupation:${idOrSlug}`,
    120_000,
    async () => {
      const db = getDb();
      const res = await db.execute({
        sql: `SELECT * FROM occupations WHERE id = ? OR slug = ?;`,
        args: [idOrSlug, idOrSlug],
      });

      if (res.rows.length === 0) return null;
      const occ = res.rows[0];

      const compRes = await db.execute({
        sql: `SELECT c.id, c.name, c.code, c.category, oc.expected_level, oc.importance 
              FROM occupation_competencies oc 
              JOIN competencies c ON oc.competency_id = c.id 
              WHERE oc.occupation_id = ? 
              ORDER BY oc.importance DESC, c.name ASC;`,
        args: [String(occ.id)],
      });

      return {
        ...mapOccupationRow(occ),
        explorationActivities: String(occ.exploration_activities),
        kbliCode: occ.kbli_code ? String(occ.kbli_code) : null,
        competencies: compRes.rows.map((c) => ({
          id: String(c.id),
          name: String(c.name),
          code: String(c.code),
          category: String(c.category),
          expectedLevel: String(c.expected_level),
          importance: String(c.importance),
        })),
      };
    },
    { staleTtlMs: 600_000 }
  );
}

export async function getAssessmentProfileForMap(userId: string): Promise<{
  riasec: {
    attemptId: string;
    summary: string;
    primaryDimension: string;
    secondaryDimension: string | null;
    dimensions: Record<string, number>;
  } | null;
  competency: {
    attemptId: string;
    summary: string;
    primaryDimension: string;
    dimensions: Record<string, number>;
  } | null;
  workValues: {
    attemptId: string;
    summary: string;
    primaryDimension: string;
  } | null;
}> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT r.attempt_id, r.summary, r.primary_dimension, r.secondary_dimension, r.dimensions_json, a.assessment_type
          FROM assessment_results r
          JOIN assessments a ON r.assessment_id = a.id
          WHERE r.user_id = ?
          ORDER BY r.created_at DESC;`,
    args: [userId],
  });

  let riasec: {
    attemptId: string;
    summary: string;
    primaryDimension: string;
    secondaryDimension: string | null;
    dimensions: Record<string, number>;
  } | null = null;
  let competency: {
    attemptId: string;
    summary: string;
    primaryDimension: string;
    dimensions: Record<string, number>;
  } | null = null;
  let workValues: {
    attemptId: string;
    summary: string;
    primaryDimension: string;
  } | null = null;

  for (const row of res.rows) {
    const type = String(row.assessment_type);
    let dims: Record<string, number> = {};
    try {
      dims = JSON.parse(String(row.dimensions_json || "{}"));
    } catch {
      dims = {};
    }

    if (type === "INTEREST_RIASEC" && !riasec) {
      riasec = {
        attemptId: String(row.attempt_id),
        summary: String(row.summary),
        primaryDimension: String(row.primary_dimension),
        secondaryDimension: row.secondary_dimension ? String(row.secondary_dimension) : null,
        dimensions: dims,
      };
    } else if (type === "COMPETENCY_GENERAL" && !competency) {
      competency = {
        attemptId: String(row.attempt_id),
        summary: String(row.summary),
        primaryDimension: String(row.primary_dimension),
        dimensions: dims,
      };
    } else if (type === "WORK_VALUES" && !workValues) {
      workValues = {
        attemptId: String(row.attempt_id),
        summary: String(row.summary),
        primaryDimension: String(row.primary_dimension),
      };
    }
  }

  return { riasec, competency, workValues };
}

export async function getCareerProfileSummary(userId: string): Promise<CareerProfileSummary | null> {
  const db = getDb();
  const [userProfRes, assessProfile, userCompRes, portfolioRes, savedRes, idpRes] = await Promise.all([
    db.execute({
      sql: `SELECT u.id, u.full_name, p.*
            FROM users u
            JOIN profiles p ON u.id = p.id
            WHERE u.id = ?;`,
      args: [userId],
    }),
    getAssessmentProfileForMap(userId),
    db.execute({
      sql: `SELECT ce.competency_id, ce.tier, c.name, c.category
            FROM competency_evidence ce
            JOIN competencies c ON ce.competency_id = c.id
            WHERE ce.user_id = ?
            ORDER BY ce.tier DESC, c.name ASC;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM portfolio_items WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT occupation_id FROM saved_careers WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT id, title, target_career_id, progress_percentage
            FROM development_plans
            WHERE user_id = ? AND status = 'ACTIVE'
            ORDER BY updated_at DESC LIMIT 1;`,
      args: [userId],
    }),
  ]);

  if (userProfRes.rows.length === 0) return null;
  const row = userProfRes.rows[0];

  let targetCareer: OccupationSummary | null = null;
  if (row.target_career_id) {
    const tRes = await db.execute({
      sql: `SELECT * FROM occupations WHERE id = ?;`,
      args: [String(row.target_career_id)],
    });
    if (tRes.rows.length > 0) {
      targetCareer = mapOccupationRow(tRes.rows[0]);
    }
  }

  const provenSkillMap = new Map<string, { id: string; name: string; category: string; tier: string }>();
  for (const r of userCompRes.rows) {
    const cid = String(r.competency_id);
    if (!provenSkillMap.has(cid)) {
      provenSkillMap.set(cid, {
        id: cid,
        name: String(r.name),
        category: String(r.category),
        tier: String(r.tier),
      });
    }
  }

  const provenSkills = Array.from(provenSkillMap.values());
  const validatedCompetenciesCount = provenSkills.filter(
    (s) => s.tier === "EVIDENCE_BACKED" || s.tier === "MENTOR_VALIDATED"
  ).length;

  const completedAssessments =
    (assessProfile.riasec ? 1 : 0) +
    (assessProfile.competency ? 1 : 0) +
    (assessProfile.workValues ? 1 : 0);

  const idpRow = idpRes.rows[0];

  return {
    userId,
    fullName: String(row.full_name),
    educationLevel: String(row.education_level || "MAHASISWA"),
    careerStage: String(row.career_stage || "EXPLORE"),
    careerMaturity: String(row.career_maturity || "EXPLORE"),
    careerMaturityScore: Number(row.career_maturity_score ?? 0),
    schoolName: row.school_name ? String(row.school_name) : null,
    studyProgram: row.study_program ? String(row.study_program) : null,
    graduationYear: row.graduation_year ? Number(row.graduation_year) : null,
    aspirations: {
      studyGoal: row.study_goal ? String(row.study_goal) : null,
      careerAspiration: row.career_aspiration ? String(row.career_aspiration) : null,
      shortTermGoal: row.short_term_goal ? String(row.short_term_goal) : null,
      longTermGoal: row.long_term_goal ? String(row.long_term_goal) : null,
      preferredFields: String(row.preferred_fields || ""),
      interests: String(row.interests || ""),
      initialCareerInterests: String(row.initial_career_interests || ""),
    },
    potentialSummary: {
      existingSkills: String(row.existing_skills || ""),
      experienceSummary: row.experience_summary ? String(row.experience_summary) : null,
      projectsSummary: row.projects_summary ? String(row.projects_summary) : null,
      certificationsSummary: row.certifications_summary ? String(row.certifications_summary) : null,
      portfolioItemsCount: Number(portfolioRes.rows[0]?.count ?? 0),
      validatedCompetenciesCount,
      provenSkills,
    },
    assessments: {
      ...assessProfile,
      completedCount: completedAssessments,
    },
    targetCareer,
    savedCareersCount: savedRes.rows.length,
    savedCareerIds: savedRes.rows.map((s) => String(s.occupation_id)),
    activeIdp: idpRow
      ? {
          id: String(idpRow.id),
          title: String(idpRow.title),
          targetCareerId: String(idpRow.target_career_id),
          progressPercentage: Number(idpRow.progress_percentage ?? 0),
        }
      : null,
  };
}

/**
 * Computes and persists personalized career recommendations using deterministic
 * weighted scoring:
 * S_fit = 0.40 * Sim_RIASEC + 0.30 * Coverage_Skill + 0.20 * Academic + 0.10 * Experience
 */
export async function generateCareerRecommendations(userId: string): Promise<void> {
  const db = getDb();

  const [assessProfile, resUserComp, resProf, resPortfolio, allOccs, resAllOccComp] = await Promise.all([
    getAssessmentProfileForMap(userId),
    db.execute({
      sql: `SELECT competency_id, tier FROM competency_evidence WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT * FROM profiles WHERE id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM portfolio_items WHERE user_id = ?;`,
      args: [userId],
    }),
    getOccupations(),
    db.execute({
      sql: `SELECT oc.occupation_id, c.id, c.name, c.code, c.category, oc.expected_level, oc.importance
            FROM occupation_competencies oc
            JOIN competencies c ON oc.competency_id = c.id
            ORDER BY oc.importance DESC, c.name ASC;`,
      args: [],
    }),
  ]);

  const occCompetenciesMap = new Map<string, OccupationCompetencyReq[]>();
  for (const row of resAllOccComp.rows) {
    const occId = String(row.occupation_id);
    const list = occCompetenciesMap.get(occId) ?? [];
    list.push({
      id: String(row.id),
      name: String(row.name),
      code: String(row.code),
      category: String(row.category),
      expectedLevel: String(row.expected_level),
      importance: String(row.importance),
    });
    occCompetenciesMap.set(occId, list);
  }

  const userCompIds = new Set(resUserComp.rows.map((r) => String(r.competency_id)));
  const validatedCompCount = resUserComp.rows.filter(
    (r) => String(r.tier) === "EVIDENCE_BACKED" || String(r.tier) === "MENTOR_VALIDATED"
  ).length;
  const portfolioItemsCount = Number(resPortfolio.rows[0]?.count ?? 0);
  const userProf = resProf.rows[0];
  const existingSkillsText = userProf?.existing_skills ? String(userProf.existing_skills) : "";

  for (const occ of allOccs) {
    const requiredSkills = occCompetenciesMap.get(occ.id) ?? [];

    let riasecSimilarity = 50;
    let interestFitReason =
      "Profil minat RIASEC belum lengkap; skor awal menggunakan estimasi netral hingga asesmen minat diselesaikan.";

    if (assessProfile.riasec) {
      const cos = computeRiasecCosineSimilarity(assessProfile.riasec.dimensions, occ.hollandCode);
      riasecSimilarity = cos.score;
      interestFitReason = cos.primaryMatched
        ? `Keselarasan vektor RIASEC ${cos.score}%: tipe utamamu (${assessProfile.riasec.primaryDimension}) cocok langsung dengan kode Holland ${occ.hollandCode}.`
        : `Keselarasan vektor RIASEC ${cos.score}% terhadap kode profesi ${occ.hollandCode} (profil dominanmu: ${assessProfile.riasec.primaryDimension}).`;
    }

    const skillEval = computeSkillCoverageScore(
      requiredSkills,
      userCompIds,
      existingSkillsText,
      assessProfile.competency?.dimensions ?? null
    );
    const academicAlignment = computeAcademicAlignmentScore(userProf, occ);
    const experienceAlignment = computeExperienceAlignmentScore(
      userProf,
      portfolioItemsCount,
      validatedCompCount,
      assessProfile.workValues?.primaryDimension ?? null,
      occ
    );

    const matchScore = clampScore(
      riasecSimilarity * FIT_WEIGHTS.riasec +
        skillEval.score * FIT_WEIGHTS.skill +
        academicAlignment * FIT_WEIGHTS.academic +
        experienceAlignment * FIT_WEIGHTS.experience
    );

    const explanationParts = [
      assessProfile.riasec
        ? `Kecocokan RIASEC ${riasecSimilarity}% (${occ.hollandCode})`
        : "Menunggu asesmen RIASEC",
      `kesiapan kompetensi ${skillEval.score}% (${skillEval.matchedSkills.length}/${requiredSkills.length} prasyarat)`,
      `keselarasan akademik ${academicAlignment}%`,
    ];

    const matchFactors: MatchFactors = {
      interest_fit: interestFitReason,
      matched_skills: skillEval.matchedSkills,
      gap_skills: skillEval.gapSkills,
      education_fit: occ.educationPaths,
      holland_code: occ.hollandCode,
      breakdown: {
        riasecSimilarity,
        skillCoverage: skillEval.score,
        academicAlignment,
        experienceAlignment,
      },
      weights: { ...FIT_WEIGHTS },
      recommendation_explanation: `${explanationParts.join(", ")}.`,
      assessment_sources: {
        riasec: assessProfile.riasec?.summary || null,
        competency: assessProfile.competency?.summary || null,
        work_values: assessProfile.workValues?.summary || null,
      },
    };

    const recId = `rec-${userId}-${occ.id}`;
    await db.execute({
      sql: `INSERT OR REPLACE INTO career_recommendations (id, user_id, occupation_id, match_score, match_factors_json, calculated_at) 
            VALUES (?, ?, ?, ?, ?, datetime('now'));`,
      args: [recId, userId, occ.id, matchScore, JSON.stringify(matchFactors)],
    });
  }
}

export async function getUserCareerRecommendations(userId: string): Promise<CareerRecommendationItem[]> {
  const db = getDb();

  const existing = await db.execute({
    sql: `SELECT match_factors_json FROM career_recommendations WHERE user_id = ? LIMIT 1;`,
    args: [userId],
  });

  let needsRegenerate = existing.rows.length === 0;
  if (!needsRegenerate && existing.rows[0]?.match_factors_json) {
    try {
      const parsed = JSON.parse(String(existing.rows[0].match_factors_json));
      if (!parsed.breakdown) {
        needsRegenerate = true;
      }
    } catch {
      needsRegenerate = true;
    }
  }

  if (needsRegenerate) {
    await generateCareerRecommendations(userId);
  }

  const [res, savedRes, profRes] = await Promise.all([
    db.execute({
      sql: `SELECT r.*, o.title, o.slug, o.category, o.holland_code, o.education_paths, o.outlook,
                   o.salary_range, o.onet_code, o.kbji_code, o.growth_rate, o.industry_sector, o.description
            FROM career_recommendations r 
            JOIN occupations o ON r.occupation_id = o.id 
            WHERE r.user_id = ? 
            ORDER BY r.match_score DESC, o.title ASC
            LIMIT 12;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT occupation_id FROM saved_careers WHERE user_id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT target_career_id FROM profiles WHERE id = ?;`,
      args: [userId],
    }),
  ]);

  const savedSet = new Set(savedRes.rows.map((s) => String(s.occupation_id)));
  const targetCareerId = profRes.rows[0]?.target_career_id ? String(profRes.rows[0].target_career_id) : null;

  return res.rows.map((row) => {
    let factors: Partial<MatchFactors> = {};
    try {
      factors = JSON.parse(String(row.match_factors_json));
    } catch {
      factors = {};
    }

    const occId = String(row.occupation_id);
    return {
      id: String(row.id),
      occupationId: occId,
      title: String(row.title),
      slug: String(row.slug),
      category: String(row.category),
      hollandCode: String(row.holland_code),
      educationPaths: String(row.education_paths),
      outlook: String(row.outlook),
      salaryRange: row.salary_range ? String(row.salary_range) : null,
      onetCode: row.onet_code ? String(row.onet_code) : null,
      kbjiCode: row.kbji_code ? String(row.kbji_code) : null,
      growthRate: row.growth_rate ? String(row.growth_rate) : null,
      industrySector: row.industry_sector ? String(row.industry_sector) : null,
      description: String(row.description),
      matchScore: Number(row.match_score),
      isSaved: savedSet.has(occId),
      isTarget: targetCareerId === occId,
      calculatedAt: String(row.calculated_at),
      factors,
    };
  });
}

export async function getTargetCareer(userId: string): Promise<OccupationSummary | null> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT o.*
          FROM profiles p
          JOIN occupations o ON p.target_career_id = o.id
          WHERE p.id = ?;`,
    args: [userId],
  });
  if (res.rows.length === 0) return null;
  return mapOccupationRow(res.rows[0]);
}

export async function setTargetCareer(
  userId: string,
  occupationId: string | null
): Promise<{
  success: boolean;
  targetCareerId: string | null;
  targetCareerTitle: string | null;
  error?: string;
}> {
  const db = getDb();

  if (occupationId === null) {
    await db.execute({
      sql: `UPDATE profiles SET target_career_id = NULL, updated_at = datetime('now') WHERE id = ?;`,
      args: [userId],
    });
    await logAudit(userId, "TARGET_CAREER_CLEARED", "profiles", userId);
    await recalculateCareerMaturity(userId);
    return { success: true, targetCareerId: null, targetCareerTitle: null };
  }

  const occCheck = await db.execute({
    sql: `SELECT id, title FROM occupations WHERE id = ? OR slug = ?;`,
    args: [occupationId, occupationId],
  });
  if (occCheck.rows.length === 0) {
    return {
      success: false,
      targetCareerId: null,
      targetCareerTitle: null,
      error: "Profesi target tidak ditemukan dalam katalog.",
    };
  }

  const resolvedId = String(occCheck.rows[0].id);
  const resolvedTitle = String(occCheck.rows[0].title);

  await db.execute({
    sql: `UPDATE profiles SET target_career_id = ?, updated_at = datetime('now') WHERE id = ?;`,
    args: [resolvedId, userId],
  });

  await logAudit(userId, "TARGET_CAREER_UPDATED", "profiles", userId, {
    occupationId: resolvedId,
    title: resolvedTitle,
  });
  await recalculateCareerMaturity(userId);

  return {
    success: true,
    targetCareerId: resolvedId,
    targetCareerTitle: resolvedTitle,
  };
}

export async function getSavedCareers(userId: string): Promise<SavedCareerItem[]> {
  const db = getDb();
  const [res, profRes] = await Promise.all([
    db.execute({
      sql: `SELECT sc.id as saved_career_id, sc.saved_at, o.*, r.match_score
            FROM saved_careers sc
            JOIN occupations o ON sc.occupation_id = o.id
            LEFT JOIN career_recommendations r ON r.user_id = sc.user_id AND r.occupation_id = o.id
            WHERE sc.user_id = ?
            ORDER BY sc.saved_at DESC, o.title ASC;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT target_career_id FROM profiles WHERE id = ?;`,
      args: [userId],
    }),
  ]);

  const targetCareerId = profRes.rows[0]?.target_career_id ? String(profRes.rows[0].target_career_id) : null;

  return res.rows.map((r) => ({
    ...mapOccupationRow(r),
    savedCareerId: String(r.saved_career_id),
    occupationId: String(r.id),
    savedAt: String(r.saved_at),
    matchScore: r.match_score !== null && r.match_score !== undefined ? Number(r.match_score) : null,
    isTarget: targetCareerId === String(r.id),
  }));
}

export async function setSavedCareer(
  userId: string,
  occupationId: string,
  saved: boolean
): Promise<{ success: boolean; saved: boolean; error?: string }> {
  const db = getDb();

  const occCheck = await db.execute({
    sql: `SELECT id, title FROM occupations WHERE id = ? OR slug = ?;`,
    args: [occupationId, occupationId],
  });
  if (occCheck.rows.length === 0) {
    return { success: false, saved: false, error: "Profesi tidak ditemukan." };
  }
  const resolvedId = String(occCheck.rows[0].id);

  if (saved) {
    await db.execute({
      sql: `INSERT OR REPLACE INTO saved_careers (id, user_id, occupation_id, saved_at) VALUES (?, ?, ?, datetime('now'));`,
      args: [`save-${userId}-${resolvedId}`, userId, resolvedId],
    });
    await logAudit(userId, "CAREER_PATHWAY_SAVED", "saved_careers", resolvedId);
    return { success: true, saved: true };
  } else {
    await db.execute({
      sql: `DELETE FROM saved_careers WHERE user_id = ? AND occupation_id = ?;`,
      args: [userId, resolvedId],
    });
    await logAudit(userId, "CAREER_PATHWAY_REMOVED", "saved_careers", resolvedId);
    return { success: true, saved: false };
  }
}

export async function toggleSaveCareer(userId: string, occupationId: string): Promise<boolean> {
  const db = getDb();
  const occCheck = await db.execute({
    sql: `SELECT id FROM occupations WHERE id = ? OR slug = ?;`,
    args: [occupationId, occupationId],
  });
  if (occCheck.rows.length === 0) return false;
  const resolvedId = String(occCheck.rows[0].id);

  const existing = await db.execute({
    sql: `SELECT id FROM saved_careers WHERE user_id = ? AND occupation_id = ?;`,
    args: [userId, resolvedId],
  });

  const nextSaved = existing.rows.length === 0;
  const result = await setSavedCareer(userId, resolvedId, nextSaved);
  return result.saved;
}

export async function getSkillGapAnalysis(
  userId: string,
  targetOccupationId?: string
): Promise<{
  targetCareerTitle: string;
  acquiredSkills: Array<{ name: string; tier: string }>;
  gapSkills: Array<{ name: string; expectedLevel: string; importance: string }>;
  completionPercentage: number;
}> {
  const db = getDb();

  let occupationId = targetOccupationId;
  if (!occupationId) {
    const pRes = await db.execute({
      sql: `SELECT target_career_id FROM profiles WHERE id = ?;`,
      args: [userId],
    });
    occupationId = pRes.rows[0]?.target_career_id ? String(pRes.rows[0].target_career_id) : undefined;
  }

  if (!occupationId) {
    return {
      targetCareerTitle: "Belum Memilih Target Karier",
      acquiredSkills: [],
      gapSkills: [],
      completionPercentage: 0,
    };
  }

  const occ = await getOccupationByIdOrSlug(occupationId);
  if (!occ) {
    return {
      targetCareerTitle: "Karier Tidak Ditemukan",
      acquiredSkills: [],
      gapSkills: [],
      completionPercentage: 0,
    };
  }

  const userCompRes = await db.execute({
    sql: `SELECT ce.competency_id, ce.tier, c.name 
          FROM competency_evidence ce 
          JOIN competencies c ON ce.competency_id = c.id 
          WHERE ce.user_id = ?;`,
    args: [userId],
  });

  const userCompMap = new Map<string, { name: string; tier: string }>();
  for (const row of userCompRes.rows) {
    userCompMap.set(String(row.competency_id), {
      name: String(row.name),
      tier: String(row.tier),
    });
  }

  const acquiredSkills: Array<{ name: string; tier: string }> = [];
  const gapSkills: Array<{ name: string; expectedLevel: string; importance: string }> = [];

  for (const req of occ.competencies) {
    const existing = userCompMap.get(req.id);
    if (existing) {
      acquiredSkills.push(existing);
    } else {
      gapSkills.push({
        name: req.name,
        expectedLevel: req.expectedLevel,
        importance: req.importance,
      });
    }
  }

  const total = occ.competencies.length;
  const completionPercentage = total > 0 ? Math.round((acquiredSkills.length / total) * 100) : 0;

  return {
    targetCareerTitle: occ.title,
    acquiredSkills,
    gapSkills,
    completionPercentage,
  };
}
