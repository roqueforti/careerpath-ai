import { getDb } from "@/lib/db/client";

export type EducationLevel =
  | "SMP"
  | "SMA"
  | "SMK"
  | "MA"
  | "MAHASISWA"
  | "MAHASISWA_AKHIR"
  | "UMUM";

export type CareerStage = "EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION";

export const DEFAULT_CAREER_STAGE_MAP: Record<EducationLevel, CareerStage> = {
  SMP: "EXPLORE",
  SMA: "PLAN",
  SMK: "PLAN",
  MA: "PLAN",
  MAHASISWA: "DEVELOP",
  MAHASISWA_AKHIR: "TRANSITION",
  UMUM: "TRANSITION",
};

export interface CareerStageRule {
  educationLevel: EducationLevel;
  defaultStage: CareerStage;
  description: string;
}

/**
 * Loads configurable career stage classification rules from the database,
 * falling back to standard Grand Design mappings if table rules are absent.
 */
export async function getCareerStageRules(): Promise<CareerStageRule[]> {
  try {
    const db = getDb();
    const res = await db.execute(
      `SELECT education_level, default_stage, description FROM career_stage_rules ORDER BY education_level ASC;`
    );
    if (res.rows.length > 0) {
      return res.rows.map((r) => ({
        educationLevel: String(r.education_level) as EducationLevel,
        defaultStage: String(r.default_stage) as CareerStage,
        description: String(r.description || ""),
      }));
    }
  } catch {
    // fallback safely to default mapping
  }

  return (Object.entries(DEFAULT_CAREER_STAGE_MAP) as Array<[EducationLevel, CareerStage]>).map(
    ([educationLevel, defaultStage]) => ({
      educationLevel,
      defaultStage,
      description: `${educationLevel} -> ${defaultStage}`,
    })
  );
}

/**
 * Deterministically classifies initial Career Stage from configurable education rules
 * (or explicit institutional/user-calibrated override), without relying on age.
 * Career Maturity remains evaluated separately via actual progress evidence.
 */
export async function classifyCareerStage(input: {
  educationLevel: EducationLevel;
  overrideStage?: CareerStage | null;
}): Promise<{ careerStage: CareerStage; source: "override" | "database_rule" | "default" }> {
  if (
    input.overrideStage &&
    (["EXPLORE", "PLAN", "DEVELOP", "TRANSITION"] as const).includes(input.overrideStage)
  ) {
    return { careerStage: input.overrideStage, source: "override" };
  }

  try {
    const db = getDb();
    const ruleRes = await db.execute({
      sql: `SELECT default_stage FROM career_stage_rules WHERE education_level = ? LIMIT 1;`,
      args: [input.educationLevel],
    });
    if (ruleRes.rows[0]?.default_stage) {
      return {
        careerStage: String(ruleRes.rows[0].default_stage) as CareerStage,
        source: "database_rule",
      };
    }
  } catch {
    // fallback
  }

  return {
    careerStage: DEFAULT_CAREER_STAGE_MAP[input.educationLevel] || "EXPLORE",
    source: "default",
  };
}

export interface ProfileCompletionInput {
  fullName?: string | null;
  phone?: string | null;
  location?: string | null;
  bio?: string | null;
  educationLevel?: string | null;
  schoolName?: string | null;
  studyProgram?: string | null;
  graduationYear?: number | string | null;
  interests?: string | null;
  preferredFields?: string | null;
  targetCareerId?: string | null;
  studyGoal?: string | null;
  careerAspiration?: string | null;
  shortTermGoal?: string | null;
  longTermGoal?: string | null;
  existingSkills?: string | null;
  projectsSummary?: string | null;
  experienceSummary?: string | null;
  certificationsSummary?: string | null;
  onboardingCompleted?: number | boolean | null;
}

/**
 * Computes deterministic profile completeness percentage (0..100) across all 6 onboarding steps.
 */
export function calculateProfileCompletion(data: ProfileCompletionInput): number {
  let score = 0;

  // Step 1: Personal Info (15%)
  if (data.fullName?.trim()) score += 5;
  if (data.phone?.trim() || data.location?.trim() || data.bio?.trim()) score += 10;

  // Step 2: Education Profile (20%)
  if (data.educationLevel?.trim()) score += 5;
  if (data.schoolName?.trim()) score += 5;
  if (data.studyProgram?.trim()) score += 5;
  if (data.graduationYear) score += 5;

  // Step 3: Career Interests (15%)
  if (data.interests?.trim()) score += 8;
  if (data.preferredFields?.trim() || data.targetCareerId?.trim()) score += 7;

  // Step 4: Career Goals (20%)
  if (data.careerAspiration?.trim()) score += 8;
  if (data.studyGoal?.trim()) score += 4;
  if (data.shortTermGoal?.trim()) score += 4;
  if (data.longTermGoal?.trim()) score += 4;

  // Step 5: Skills & Experience (20%)
  if (data.existingSkills?.trim()) score += 8;
  if (data.projectsSummary?.trim() || data.experienceSummary?.trim()) score += 8;
  if (data.certificationsSummary?.trim()) score += 4;

  // Step 6: Confirmed Onboarding (10%)
  if (data.onboardingCompleted === true || Number(data.onboardingCompleted) === 1) {
    score += 10;
  }

  return Math.min(100, Math.max(0, score));
}
