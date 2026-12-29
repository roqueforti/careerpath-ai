export const ADMIN_USER_ROLES = [
  "STUDENT",
  "MENTOR",
  "INSTITUTION_ADMIN",
  "PLATFORM_ADMIN",
] as const;

export type AdminUserRole = (typeof ADMIN_USER_ROLES)[number];

export const PROFILE_EDUCATION_LEVELS = [
  "SMP",
  "SMA",
  "SMK",
  "MA",
  "MAHASISWA",
  "MAHASISWA_AKHIR",
  "UMUM",
] as const;

export type ProfileEducationLevel = (typeof PROFILE_EDUCATION_LEVELS)[number];

export const INSTITUTION_TYPES = [
  "SEKOLAH",
  "UNIVERSITAS",
  "LEMBAGA_PELATIHAN",
] as const;

export type InstitutionType = (typeof INSTITUTION_TYPES)[number];

export const INSTITUTION_MEMBER_ROLES = ["STUDENT", "MENTOR", "ADMIN"] as const;
export type InstitutionMemberRole = (typeof INSTITUTION_MEMBER_ROLES)[number];

export const MENTOR_ASSIGNMENT_STATUSES = [
  "ACTIVE",
  "COMPLETED",
  "REVOKED",
] as const;

export type MentorAssignmentStatus = (typeof MENTOR_ASSIGNMENT_STATUSES)[number];

export const MENTOR_CATEGORIES = [
  "GURU_BK",
  "DOSEN",
  "ALUMNI",
  "PRAKTISI_INDUSTRI",
  "KONSELOR",
] as const;

export type MentorCategory = (typeof MENTOR_CATEGORIES)[number];

export const MENTOR_AVAILABILITIES = ["OPEN", "LIMITED", "CLOSED"] as const;
export type MentorAvailability = (typeof MENTOR_AVAILABILITIES)[number];

export const OCCUPATION_OUTLOOKS = [
  "VERY_HIGH",
  "HIGH",
  "MODERATE",
  "GROWING",
] as const;

export type OccupationOutlook = (typeof OCCUPATION_OUTLOOKS)[number];

export const COMPETENCY_CATEGORIES = [
  "TECHNICAL",
  "SOFT_SKILL",
  "METHODOLOGY",
] as const;

export type CompetencyCategory = (typeof COMPETENCY_CATEGORIES)[number];

export const EXPECTED_LEVELS = ["BASIC", "INTERMEDIATE", "ADVANCED"] as const;
export type ExpectedLevel = (typeof EXPECTED_LEVELS)[number];

export const IMPORTANCE_LEVELS = [
  "CRITICAL",
  "IMPORTANT",
  "NICE_TO_HAVE",
] as const;

export type ImportanceLevel = (typeof IMPORTANCE_LEVELS)[number];

export const OPPORTUNITY_TYPES = [
  "INTERNSHIP",
  "SCHOLARSHIP",
  "TRAINING",
  "JOB",
] as const;

export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];

export const OPPORTUNITY_WORK_TYPES = ["REMOTE", "HYBRID", "ON_SITE"] as const;
export type OpportunityWorkType = (typeof OPPORTUNITY_WORK_TYPES)[number];

export const OPPORTUNITY_EDUCATION_LEVELS = [
  "SMP",
  "SMA_SMK",
  "MAHASISWA",
  "SEMUA",
] as const;

export type OpportunityEducationLevel =
  (typeof OPPORTUNITY_EDUCATION_LEVELS)[number];

export const ADMIN_MAINTENANCE_ACTIONS = [
  "FLUSH_CACHE",
  "NORMALIZE_CATALOG",
  "PURGE_EXPIRED_AUTH",
] as const;

export type AdminMaintenanceAction = (typeof ADMIN_MAINTENANCE_ACTIONS)[number];

export function isOneOf<T extends readonly string[]>(
  value: unknown,
  allowed: T
): value is T[number] {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

/** Validates a 3-letter Holland RIASEC code composed strictly of R, I, A, S, E, C. */
export function validateHollandCode(raw: string): string | null {
  const normalized = raw.trim().toUpperCase();
  if (!/^[RIASEC]{3}$/.test(normalized)) {
    return null;
  }
  return normalized;
}

export function slugifyCatalogText(input: string): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return slug || `item-${Date.now()}`;
}

export function normalizeInstitutionCode(raw: string): string | null {
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, "-");
  if (!/^[A-Z0-9_-]{3,24}$/.test(normalized)) {
    return null;
  }
  return normalized;
}

export function normalizeCompetencyCode(raw: string): string | null {
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, "-");
  if (!/^[A-Z0-9._-]{3,32}$/.test(normalized)) {
    return null;
  }
  return normalized;
}

export function normalizeAdminRoleChange(params: {
  actorId: string;
  targetUserId: string;
  nextRole: string;
  currentRole: string;
}):
  | { ok: true; role: AdminUserRole; shouldRevokeSessions: boolean }
  | { ok: false; status: number; error: string } {
  const candidate = params.nextRole.trim().toUpperCase();
  if (!isOneOf(candidate, ADMIN_USER_ROLES)) {
    return {
      ok: false,
      status: 400,
      error: "Role pengguna tidak valid.",
    };
  }

  // Prevent locking out the active platform administrator via self-demotion.
  if (params.actorId === params.targetUserId && candidate !== "PLATFORM_ADMIN") {
    return {
      ok: false,
      status: 400,
      error: "Platform Admin tidak dapat menurunkan role akunnya sendiri.",
    };
  }

  return {
    ok: true,
    role: candidate,
    shouldRevokeSessions: candidate !== params.currentRole,
  };
}

export function clampAuditLimit(rawLimit: unknown): number {
  const parsed = Number(rawLimit);
  if (!Number.isFinite(parsed)) return 50;
  return Math.min(200, Math.max(1, Math.trunc(parsed)));
}

/** Escapes CSV values and prevents spreadsheet formula injection (CWE-1236). */
export function escapeCsvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function extractRequestIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstHop = forwarded.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "0.0.0.0";
}

export function normalizeSafeExternalUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
