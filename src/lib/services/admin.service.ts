import crypto from "crypto";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db/client";
import { ensureUniversalCatalogAndDeadlinesHealthy } from "@/lib/db/seed";
import { revokeAllUserSessions } from "@/lib/auth/session";
import { getCacheStats, invalidateCache } from "@/lib/cache/server-cache";
import { logAudit, maskEmail } from "@/lib/services/audit.service";
import {
  isValidEmail,
  validatePasswordStrength,
} from "@/lib/services/auth.service";
import {
  ADMIN_MAINTENANCE_ACTIONS,
  ADMIN_USER_ROLES,
  COMPETENCY_CATEGORIES,
  EXPECTED_LEVELS,
  IMPORTANCE_LEVELS,
  INSTITUTION_MEMBER_ROLES,
  INSTITUTION_TYPES,
  MENTOR_ASSIGNMENT_STATUSES,
  MENTOR_AVAILABILITIES,
  MENTOR_CATEGORIES,
  OCCUPATION_OUTLOOKS,
  OPPORTUNITY_EDUCATION_LEVELS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_WORK_TYPES,
  PROFILE_EDUCATION_LEVELS,
  isOneOf,
  normalizeAdminRoleChange,
  normalizeCompetencyCode,
  normalizeInstitutionCode,
  normalizeSafeExternalUrl,
  slugifyCatalogText,
  validateHollandCode,
  type AdminMaintenanceAction,
  type AdminUserRole,
} from "@/lib/admin/validators";

export interface AdminStatsSummary {
  totalUsers: number;
  totalStudents: number;
  totalMentors: number;
  totalInstitutions: number;
  totalOccupations: number;
  totalCompetencies: number;
  totalAssessments: number;
  totalOpportunities: number;
  totalIdps: number;
  totalEvidences: number;
  totalAiMessages: number;
}

export interface AdminExtendedStats {
  totalInstitutionAdmins: number;
  totalPlatformAdmins: number;
  verifiedUsers: number;
  unverifiedUsers: number;
  activeSessions: number;
  totalAttempts: number;
  evaluatedAttempts: number;
  activeOpportunities: number;
  inactiveOpportunities: number;
  pendingEvidences: number;
  validatedEvidences: number;
  totalAiConversations: number;
  activeAssignments: number;
  maturityDistribution: {
    EXPLORE: number;
    PLAN: number;
    DEVELOP: number;
    READY: number;
  };
  educationDistribution: Array<{ level: string; count: number }>;
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  emailMasked: string;
  role: AdminUserRole;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  educationLevel: string | null;
  careerMaturity: string | null;
  profileCompletion: number;
  onboardingCompleted: boolean;
  activeSessions: number;
  mentorCategory: string | null;
  mentorAvailability: string | null;
  mentorMaxMentees: number | null;
  institutions: Array<{
    institutionId: string;
    institutionName: string;
    institutionCode: string;
    memberRole: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export async function getAdminOverviewStats(): Promise<{
  stats: AdminStatsSummary;
  extended: AdminExtendedStats;
}> {
  const db = getDb();
  const nowIso = new Date().toISOString();

  const [
    userBreakdownRes,
    institutionsCount,
    occupationsCount,
    competenciesCount,
    assessmentsCount,
    attemptsBreakdownRes,
    opportunitiesBreakdownRes,
    idpsCount,
    evidencesBreakdownRes,
    aiMessagesCount,
    aiConversationsCount,
    activeSessionsCount,
    activeAssignmentsCount,
    maturityRes,
    educationRes,
  ] = await Promise.all([
    db.execute(`SELECT
                  COUNT(*) as total_users,
                  SUM(CASE WHEN role = 'STUDENT' THEN 1 ELSE 0 END) as total_students,
                  SUM(CASE WHEN role = 'MENTOR' THEN 1 ELSE 0 END) as total_mentors,
                  SUM(CASE WHEN role = 'INSTITUTION_ADMIN' THEN 1 ELSE 0 END) as total_inst_admins,
                  SUM(CASE WHEN role = 'PLATFORM_ADMIN' THEN 1 ELSE 0 END) as total_platform_admins,
                  SUM(CASE WHEN COALESCE(email_verified, 0) = 1 THEN 1 ELSE 0 END) as verified_users
                FROM users;`),
    db.execute(`SELECT COUNT(*) as count FROM institutions;`),
    db.execute(`SELECT COUNT(*) as count FROM occupations;`),
    db.execute(`SELECT COUNT(*) as count FROM competencies;`),
    db.execute(`SELECT COUNT(*) as count FROM assessments WHERE is_active = 1;`),
    db.execute(`SELECT
                  COUNT(*) as total_attempts,
                  SUM(CASE WHEN status = 'EVALUATED' THEN 1 ELSE 0 END) as evaluated_attempts
                FROM assessment_attempts;`),
    db.execute(`SELECT
                  COUNT(*) as total_opps,
                  SUM(CASE WHEN COALESCE(is_active, 1) = 1 THEN 1 ELSE 0 END) as active_opps
                FROM opportunities;`),
    db.execute(`SELECT COUNT(*) as count FROM development_plans;`),
    db.execute(`SELECT
                  COUNT(*) as total_evidences,
                  SUM(CASE WHEN validation_status IN ('UNREVIEWED', 'IN_REVIEW') THEN 1 ELSE 0 END) as pending_evidences,
                  SUM(CASE WHEN validation_status = 'VALIDATED' THEN 1 ELSE 0 END) as validated_evidences
                FROM evidence_files;`),
    db.execute(`SELECT COUNT(*) as count FROM ai_messages;`),
    db.execute(`SELECT COUNT(*) as count FROM ai_conversations;`),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM auth_sessions WHERE revoked_at IS NULL AND expires_at > ?;`,
      args: [nowIso],
    }),
    db.execute(`SELECT COUNT(*) as count FROM mentor_assignments WHERE status = 'ACTIVE';`),
    db.execute(`SELECT
                  COALESCE(career_maturity, 'EXPLORE') as stage,
                  COUNT(*) as count
                FROM profiles
                GROUP BY COALESCE(career_maturity, 'EXPLORE');`),
    db.execute(`SELECT
                  COALESCE(education_level, 'UMUM') as level,
                  COUNT(*) as count
                FROM profiles
                GROUP BY COALESCE(education_level, 'UMUM')
                ORDER BY COUNT(*) DESC;`),
  ]);

  const uRow = userBreakdownRes.rows[0] ?? {};
  const totalUsers = Number(uRow.total_users ?? 0);
  const verifiedUsers = Number(uRow.verified_users ?? 0);
  const totalOpps = Number(opportunitiesBreakdownRes.rows[0]?.total_opps ?? 0);
  const activeOpportunities = Number(opportunitiesBreakdownRes.rows[0]?.active_opps ?? 0);

  const maturityDistribution = {
    EXPLORE: 0,
    PLAN: 0,
    DEVELOP: 0,
    READY: 0,
  };
  for (const row of maturityRes.rows) {
    const stage = String(row.stage || "EXPLORE").toUpperCase();
    const count = Number(row.count ?? 0);
    if (stage === "EXPLORE" || stage === "PLAN" || stage === "DEVELOP" || stage === "READY") {
      maturityDistribution[stage] = count;
    }
  }

  return {
    stats: {
      totalUsers,
      totalStudents: Number(uRow.total_students ?? 0),
      totalMentors: Number(uRow.total_mentors ?? 0),
      totalInstitutions: Number(institutionsCount.rows[0]?.count ?? 0),
      totalOccupations: Number(occupationsCount.rows[0]?.count ?? 0),
      totalCompetencies: Number(competenciesCount.rows[0]?.count ?? 0),
      totalAssessments: Number(assessmentsCount.rows[0]?.count ?? 0),
      totalOpportunities: totalOpps,
      totalIdps: Number(idpsCount.rows[0]?.count ?? 0),
      totalEvidences: Number(evidencesBreakdownRes.rows[0]?.total_evidences ?? 0),
      totalAiMessages: Number(aiMessagesCount.rows[0]?.count ?? 0),
    },
    extended: {
      totalInstitutionAdmins: Number(uRow.total_inst_admins ?? 0),
      totalPlatformAdmins: Number(uRow.total_platform_admins ?? 0),
      verifiedUsers,
      unverifiedUsers: Math.max(0, totalUsers - verifiedUsers),
      activeSessions: Number(activeSessionsCount.rows[0]?.count ?? 0),
      totalAttempts: Number(attemptsBreakdownRes.rows[0]?.total_attempts ?? 0),
      evaluatedAttempts: Number(attemptsBreakdownRes.rows[0]?.evaluated_attempts ?? 0),
      activeOpportunities,
      inactiveOpportunities: Math.max(0, totalOpps - activeOpportunities),
      pendingEvidences: Number(evidencesBreakdownRes.rows[0]?.pending_evidences ?? 0),
      validatedEvidences: Number(evidencesBreakdownRes.rows[0]?.validated_evidences ?? 0),
      totalAiConversations: Number(aiConversationsCount.rows[0]?.count ?? 0),
      activeAssignments: Number(activeAssignmentsCount.rows[0]?.count ?? 0),
      maturityDistribution,
      educationDistribution: educationRes.rows.map((r) => ({
        level: String(r.level || "UMUM"),
        count: Number(r.count ?? 0),
      })),
    },
  };
}

export async function listAdminUsers(options: {
  search?: string;
  role?: string;
  verified?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  users: AdminUserRecord[];
  totalFiltered: number;
  roleCounts: Record<AdminUserRole | "ALL", number>;
}> {
  const db = getDb();
  const limit = Math.min(100, Math.max(1, Number(options.limit ?? 40)));
  const offset = Math.max(0, Number(options.offset ?? 0));
  const whereClauses: string[] = [];
  const args: Array<string | number> = [];

  const roleFilter = options.role?.trim().toUpperCase();
  if (roleFilter && roleFilter !== "ALL" && isOneOf(roleFilter, ADMIN_USER_ROLES)) {
    whereClauses.push("u.role = ?");
    args.push(roleFilter);
  }

  const verifiedFilter = options.verified?.trim().toUpperCase();
  if (verifiedFilter === "VERIFIED") {
    whereClauses.push("COALESCE(u.email_verified, 0) = 1");
  } else if (verifiedFilter === "UNVERIFIED") {
    whereClauses.push("COALESCE(u.email_verified, 0) = 0");
  }

  const q = options.search?.trim().toLowerCase();
  if (q) {
    whereClauses.push("(LOWER(u.full_name) LIKE ? OR LOWER(u.email) LIKE ? OR LOWER(u.id) LIKE ?)");
    const wildcard = `%${q}%`;
    args.push(wildcard, wildcard, wildcard);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";
  const nowIso = new Date().toISOString();

  const [usersRes, countRes, roleSummaryRes, sessionsRes, membershipsRes] = await Promise.all([
    db.execute({
      sql: `SELECT
              u.id,
              u.email,
              u.full_name,
              u.role,
              u.email_verified,
              u.email_verified_at,
              u.created_at,
              u.updated_at,
              p.education_level,
              p.career_maturity,
              p.profile_completion,
              p.onboarding_completed,
              mp.mentor_category,
              mp.availability_status as mentor_availability,
              mp.max_mentees as mentor_max_mentees
            FROM users u
            LEFT JOIN profiles p ON p.user_id = u.id
            LEFT JOIN mentor_profiles mp ON mp.id = u.id
            ${whereSql}
            ORDER BY u.created_at DESC
            LIMIT ? OFFSET ?;`,
      args: [...args, limit, offset],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM users u ${whereSql};`,
      args: [...args],
    }),
    db.execute(`SELECT role, COUNT(*) as count FROM users GROUP BY role;`),
    db.execute({
      sql: `SELECT user_id, COUNT(*) as count
            FROM auth_sessions
            WHERE revoked_at IS NULL AND expires_at > ?
            GROUP BY user_id;`,
      args: [nowIso],
    }),
    db.execute(`SELECT
                  im.user_id,
                  im.institution_id,
                  im.member_role,
                  i.name as institution_name,
                  i.code as institution_code
                FROM institution_memberships im
                INNER JOIN institutions i ON i.id = im.institution_id;`),
  ]);

  const sessionMap = new Map<string, number>();
  for (const row of sessionsRes.rows) {
    sessionMap.set(String(row.user_id), Number(row.count ?? 0));
  }

  const institutionMap = new Map<
    string,
    Array<{
      institutionId: string;
      institutionName: string;
      institutionCode: string;
      memberRole: string;
    }>
  >();
  for (const row of membershipsRes.rows) {
    const uid = String(row.user_id);
    const list = institutionMap.get(uid) ?? [];
    list.push({
      institutionId: String(row.institution_id),
      institutionName: String(row.institution_name),
      institutionCode: String(row.institution_code),
      memberRole: String(row.member_role),
    });
    institutionMap.set(uid, list);
  }

  const roleCounts: Record<AdminUserRole | "ALL", number> = {
    ALL: 0,
    STUDENT: 0,
    MENTOR: 0,
    INSTITUTION_ADMIN: 0,
    PLATFORM_ADMIN: 0,
  };
  for (const row of roleSummaryRes.rows) {
    const r = String(row.role);
    const c = Number(row.count ?? 0);
    roleCounts.ALL += c;
    if (isOneOf(r, ADMIN_USER_ROLES)) {
      roleCounts[r] = c;
    }
  }

  const users: AdminUserRecord[] = usersRes.rows.map((row) => {
    const uid = String(row.id);
    return {
      id: uid,
      fullName: String(row.full_name || "Pengguna"),
      emailMasked: maskEmail(String(row.email || "")),
      role: (isOneOf(String(row.role), ADMIN_USER_ROLES) ? row.role : "STUDENT") as AdminUserRole,
      emailVerified: Boolean(Number(row.email_verified ?? 0)),
      emailVerifiedAt: row.email_verified_at ? String(row.email_verified_at) : null,
      educationLevel: row.education_level ? String(row.education_level) : null,
      careerMaturity: row.career_maturity ? String(row.career_maturity) : null,
      profileCompletion: Number(row.profile_completion ?? 0),
      onboardingCompleted: Boolean(Number(row.onboarding_completed ?? 0)),
      activeSessions: sessionMap.get(uid) ?? 0,
      mentorCategory: row.mentor_category ? String(row.mentor_category) : null,
      mentorAvailability: row.mentor_availability ? String(row.mentor_availability) : null,
      mentorMaxMentees:
        row.mentor_max_mentees !== null && row.mentor_max_mentees !== undefined
          ? Number(row.mentor_max_mentees)
          : null,
      institutions: institutionMap.get(uid) ?? [],
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  });

  return {
    users,
    totalFiltered: Number(countRes.rows[0]?.count ?? 0),
    roleCounts,
  };
}

export async function createAdminUser(
  actorId: string,
  input: {
    fullName: string;
    email: string;
    passwordPlain: string;
    role: string;
    educationLevel?: string;
    institutionId?: string;
    emailVerified?: boolean;
    mentorCategory?: string;
    mentorHeadline?: string;
    mentorOrganization?: string;
  },
  ipAddress?: string
): Promise<{ success: boolean; status?: number; user?: AdminUserRecord; error?: string }> {
  const fullName = input.fullName?.trim();
  const normalizedEmail = input.email?.toLowerCase().trim();
  const roleCandidate = input.role?.trim().toUpperCase();

  if (!fullName || fullName.length < 2 || fullName.length > 120) {
    return { success: false, status: 400, error: "Nama lengkap harus antara 2 hingga 120 karakter." };
  }
  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    return { success: false, status: 400, error: "Format alamat email tidak valid." };
  }
  const passwordIssue = validatePasswordStrength(input.passwordPlain || "");
  if (passwordIssue) {
    return { success: false, status: 400, error: passwordIssue };
  }
  if (!isOneOf(roleCandidate, ADMIN_USER_ROLES)) {
    return { success: false, status: 400, error: "Role pengguna tidak valid." };
  }

  const educationLevel =
    input.educationLevel && isOneOf(input.educationLevel.trim().toUpperCase(), PROFILE_EDUCATION_LEVELS)
      ? input.educationLevel.trim().toUpperCase()
      : "MAHASISWA";

  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1;`,
    args: [normalizedEmail],
  });
  if (existing.rows.length > 0) {
    return { success: false, status: 409, error: "Alamat email sudah terdaftar di sistem." };
  }

  let validatedInstitution: { id: string; name: string; code: string } | null = null;
  if (input.institutionId?.trim()) {
    const instRes = await db.execute({
      sql: `SELECT id, name, code FROM institutions WHERE id = ? LIMIT 1;`,
      args: [input.institutionId.trim()],
    });
    if (instRes.rows.length === 0) {
      return { success: false, status: 404, error: "Institusi target tidak ditemukan." };
    }
    validatedInstitution = {
      id: String(instRes.rows[0].id),
      name: String(instRes.rows[0].name),
      code: String(instRes.rows[0].code),
    };
  }

  const userId = `usr-${crypto.randomUUID()}`;
  const passwordHash = await bcrypt.hash(input.passwordPlain, 10);
  const nowIso = new Date().toISOString();
  const emailVerified = input.emailVerified !== false;
  const careerMaturity = roleCandidate === "STUDENT" ? "EXPLORE" : "READY";

  await db.execute({
    sql: `INSERT INTO users (id, email, password_hash, full_name, role, email_verified, email_verified_at, token_version, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?);`,
    args: [
      userId,
      normalizedEmail,
      passwordHash,
      fullName,
      roleCandidate,
      emailVerified ? 1 : 0,
      emailVerified ? nowIso : null,
      nowIso,
      nowIso,
    ],
  });

  await db.execute({
    sql: `INSERT INTO profiles (id, user_id, education_level, career_maturity, onboarding_completed, onboarding_step, profile_completion, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    args: [
      userId,
      userId,
      educationLevel,
      careerMaturity,
      roleCandidate === "STUDENT" ? 0 : 1,
      roleCandidate === "STUDENT" ? 1 : 4,
      roleCandidate === "STUDENT" ? 20 : 100,
      nowIso,
    ],
  });

  await db.execute({
    sql: `INSERT INTO portfolios (id, user_id, title, summary, is_public, created_at)
          VALUES (?, ?, ?, ?, 0, ?);`,
    args: [
      `port-${crypto.randomUUID()}`,
      userId,
      `Portofolio ${fullName}`,
      "Portofolio karier dan bukti kompetensi digital KUTUB.",
      nowIso,
    ],
  });

  await db.execute({
    sql: `INSERT INTO user_settings (user_id, preferred_language, updated_at)
          VALUES (?, 'id', ?);`,
    args: [userId, nowIso],
  });

  if (roleCandidate === "MENTOR") {
    const mentorCategory =
      input.mentorCategory && isOneOf(input.mentorCategory.trim().toUpperCase(), MENTOR_CATEGORIES)
        ? input.mentorCategory.trim().toUpperCase()
        : "PRAKTISI_INDUSTRI";
    await db.execute({
      sql: `INSERT INTO mentor_profiles (id, mentor_category, headline, organization, expertise, years_experience, availability_status, max_mentees, updated_at)
            VALUES (?, ?, ?, ?, ?, 3, 'OPEN', 10, ?);`,
      args: [
        userId,
        mentorCategory,
        input.mentorHeadline?.trim() || "Pembimbing Karier Terdaftar",
        input.mentorOrganization?.trim() || validatedInstitution?.name || "Mitra Ekosistem KUTUB",
        "Bimbingan Karier, Validasi Skill Passport, Review IDP",
        nowIso,
      ],
    });
  }

  let assignedInstitutions: AdminUserRecord["institutions"] = [];
  if (validatedInstitution) {
    const memberRole =
      roleCandidate === "MENTOR"
        ? "MENTOR"
        : roleCandidate === "INSTITUTION_ADMIN" || roleCandidate === "PLATFORM_ADMIN"
          ? "ADMIN"
          : "STUDENT";
    await db.execute({
      sql: `INSERT INTO institution_memberships (id, user_id, institution_id, member_role, joined_at)
            VALUES (?, ?, ?, ?, ?);`,
      args: [`mem-${crypto.randomUUID()}`, userId, validatedInstitution.id, memberRole, nowIso],
    });
    assignedInstitutions = [
      {
        institutionId: validatedInstitution.id,
        institutionName: validatedInstitution.name,
        institutionCode: validatedInstitution.code,
        memberRole,
      },
    ];
  }

  await logAudit(
    actorId,
    "ADMIN_USER_CREATED",
    "users",
    userId,
    {
      role: roleCandidate,
      emailVerified,
      educationLevel,
      institutionId: validatedInstitution?.id ?? null,
    },
    ipAddress
  );
  invalidateCache("institution:");

  return {
    success: true,
    status: 201,
    user: {
      id: userId,
      fullName,
      emailMasked: maskEmail(normalizedEmail),
      role: roleCandidate,
      emailVerified,
      emailVerifiedAt: emailVerified ? nowIso : null,
      educationLevel,
      careerMaturity,
      profileCompletion: roleCandidate === "STUDENT" ? 20 : 100,
      onboardingCompleted: roleCandidate !== "STUDENT",
      activeSessions: 0,
      mentorCategory: roleCandidate === "MENTOR" ? (input.mentorCategory || "PRAKTISI_INDUSTRI") : null,
      mentorAvailability: roleCandidate === "MENTOR" ? "OPEN" : null,
      mentorMaxMentees: roleCandidate === "MENTOR" ? 10 : null,
      institutions: assignedInstitutions,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  };
}

export async function updateAdminUser(
  actorId: string,
  targetUserId: string,
  patch: {
    fullName?: string;
    role?: string;
    emailVerified?: boolean;
    educationLevel?: string;
    revokeSessions?: boolean;
    mentorAvailability?: string;
    mentorMaxMentees?: number;
  },
  ipAddress?: string
): Promise<{ success: boolean; status?: number; sessionsRevoked?: boolean; error?: string }> {
  const db = getDb();
  const existingRes = await db.execute({
    sql: `SELECT id, full_name, role, email_verified FROM users WHERE id = ? LIMIT 1;`,
    args: [targetUserId],
  });
  const current = existingRes.rows[0];
  if (!current) {
    return { success: false, status: 404, error: "Akun pengguna tidak ditemukan." };
  }

  const currentRole = String(current.role);
  let nextRole = currentRole;
  let roleChanged = false;

  if (patch.role !== undefined) {
    const roleCheck = normalizeAdminRoleChange({
      actorId,
      targetUserId,
      nextRole: patch.role,
      currentRole,
    });
    if (!roleCheck.ok) {
      return { success: false, status: roleCheck.status, error: roleCheck.error };
    }
    nextRole = roleCheck.role;
    roleChanged = roleCheck.shouldRevokeSessions;
  }

  const nextFullName =
    patch.fullName !== undefined ? patch.fullName.trim() : String(current.full_name);
  if (nextFullName.length < 2 || nextFullName.length > 120) {
    return { success: false, status: 400, error: "Nama lengkap harus 2 hingga 120 karakter." };
  }

  const currentVerified = Boolean(Number(current.email_verified ?? 0));
  const nextVerified =
    patch.emailVerified !== undefined ? Boolean(patch.emailVerified) : currentVerified;
  const nowIso = new Date().toISOString();

  await db.execute({
    sql: `UPDATE users
          SET full_name = ?,
              role = ?,
              email_verified = ?,
              email_verified_at = CASE WHEN ? = 1 THEN COALESCE(email_verified_at, ?) ELSE NULL END,
              updated_at = ?
          WHERE id = ?;`,
    args: [nextFullName, nextRole, nextVerified ? 1 : 0, nextVerified ? 1 : 0, nowIso, nowIso, targetUserId],
  });

  if (patch.educationLevel !== undefined) {
    const edu = patch.educationLevel.trim().toUpperCase();
    if (!isOneOf(edu, PROFILE_EDUCATION_LEVELS)) {
      return { success: false, status: 400, error: "Jenjang pendidikan tidak valid." };
    }
    await db.execute({
      sql: `UPDATE profiles SET education_level = ?, updated_at = ? WHERE user_id = ?;`,
      args: [edu, nowIso, targetUserId],
    });
  }

  if (
    nextRole === "MENTOR" ||
    patch.mentorAvailability !== undefined ||
    patch.mentorMaxMentees !== undefined
  ) {
    const mentorRowRes = await db.execute({
      sql: `SELECT id FROM mentor_profiles WHERE id = ? LIMIT 1;`,
      args: [targetUserId],
    });
    const availability =
      patch.mentorAvailability && isOneOf(patch.mentorAvailability.toUpperCase(), MENTOR_AVAILABILITIES)
        ? patch.mentorAvailability.toUpperCase()
        : "OPEN";
    const maxMentees =
      patch.mentorMaxMentees !== undefined
        ? Math.min(100, Math.max(1, Math.trunc(Number(patch.mentorMaxMentees))))
        : 10;

    if (mentorRowRes.rows.length === 0 && nextRole === "MENTOR") {
      await db.execute({
        sql: `INSERT INTO mentor_profiles (id, mentor_category, headline, organization, expertise, years_experience, availability_status, max_mentees, updated_at)
              VALUES (?, 'PRAKTISI_INDUSTRI', 'Mentor Karier KUTUB', 'Ekosistem Mentor KUTUB', 'Bimbingan Karier & Portofolio', 3, ?, ?, ?);`,
        args: [targetUserId, availability, maxMentees, nowIso],
      });
    } else if (mentorRowRes.rows.length > 0) {
      await db.execute({
        sql: `UPDATE mentor_profiles
              SET availability_status = COALESCE(?, availability_status),
                  max_mentees = COALESCE(?, max_mentees),
                  updated_at = ?
              WHERE id = ?;`,
        args: [
          patch.mentorAvailability ? availability : null,
          patch.mentorMaxMentees !== undefined ? maxMentees : null,
          nowIso,
          targetUserId,
        ],
      });
    }
  }

  const shouldRevokeSessions =
    Boolean(patch.revokeSessions) ||
    roleChanged ||
    (patch.emailVerified === false && actorId !== targetUserId);
  if (shouldRevokeSessions) {
    await revokeAllUserSessions(targetUserId);
  }

  await logAudit(
    actorId,
    shouldRevokeSessions && !roleChanged && patch.revokeSessions
      ? "ADMIN_SESSIONS_REVOKED"
      : "ADMIN_USER_UPDATED",
    "users",
    targetUserId,
    {
      roleChanged,
      previousRole: currentRole,
      nextRole,
      emailVerified: nextVerified,
      sessionsRevoked: shouldRevokeSessions,
    },
    ipAddress
  );

  return { success: true, sessionsRevoked: shouldRevokeSessions };
}

export async function listAdminInstitutionsAndAssignments() {
  const db = getDb();

  const [
    institutionsRes,
    membershipStatsRes,
    assignmentStatsRes,
    assignmentsRes,
    mentorsRes,
    studentsRes,
    membershipsListRes,
  ] = await Promise.all([
    db.execute(`SELECT id, name, type, code, address, created_at FROM institutions ORDER BY created_at DESC;`),
    db.execute(`SELECT
                  institution_id,
                  SUM(CASE WHEN member_role = 'STUDENT' THEN 1 ELSE 0 END) as student_count,
                  SUM(CASE WHEN member_role = 'MENTOR' THEN 1 ELSE 0 END) as mentor_count,
                  SUM(CASE WHEN member_role = 'ADMIN' THEN 1 ELSE 0 END) as admin_count
                FROM institution_memberships
                GROUP BY institution_id;`),
    db.execute(`SELECT institution_id, COUNT(*) as active_assignments
                FROM mentor_assignments
                WHERE status = 'ACTIVE' AND institution_id IS NOT NULL
                GROUP BY institution_id;`),
    db.execute(`SELECT
                  ma.id,
                  ma.mentor_id,
                  ma.mentee_id,
                  ma.institution_id,
                  ma.status,
                  ma.assigned_at,
                  m.full_name as mentor_name,
                  m.email as mentor_email,
                  s.full_name as mentee_name,
                  s.email as mentee_email,
                  i.name as institution_name,
                  i.code as institution_code
                FROM mentor_assignments ma
                INNER JOIN users m ON m.id = ma.mentor_id
                INNER JOIN users s ON s.id = ma.mentee_id
                LEFT JOIN institutions i ON i.id = ma.institution_id
                ORDER BY ma.assigned_at DESC
                LIMIT 100;`),
    db.execute(`SELECT
                  u.id,
                  u.full_name,
                  u.email,
                  mp.mentor_category,
                  mp.headline,
                  mp.availability_status,
                  mp.max_mentees
                FROM users u
                LEFT JOIN mentor_profiles mp ON mp.id = u.id
                WHERE u.role = 'MENTOR'
                ORDER BY u.full_name ASC;`),
    db.execute(`SELECT
                  u.id,
                  u.full_name,
                  u.email,
                  p.education_level,
                  p.career_maturity
                FROM users u
                LEFT JOIN profiles p ON p.user_id = u.id
                WHERE u.role = 'STUDENT'
                ORDER BY u.created_at DESC
                LIMIT 150;`),
    db.execute(`SELECT
                  im.id,
                  im.user_id,
                  im.institution_id,
                  im.member_role,
                  im.student_id_number,
                  im.joined_at,
                  u.full_name as user_name,
                  u.email as user_email,
                  u.role as platform_role,
                  i.name as institution_name,
                  i.code as institution_code
                FROM institution_memberships im
                INNER JOIN users u ON u.id = im.user_id
                INNER JOIN institutions i ON i.id = im.institution_id
                ORDER BY im.joined_at DESC
                LIMIT 100;`),
  ]);

  const memStatsMap = new Map<
    string,
    { studentCount: number; mentorCount: number; adminCount: number }
  >();
  for (const row of membershipStatsRes.rows) {
    memStatsMap.set(String(row.institution_id), {
      studentCount: Number(row.student_count ?? 0),
      mentorCount: Number(row.mentor_count ?? 0),
      adminCount: Number(row.admin_count ?? 0),
    });
  }

  const assignStatsMap = new Map<string, number>();
  for (const row of assignmentStatsRes.rows) {
    assignStatsMap.set(String(row.institution_id), Number(row.active_assignments ?? 0));
  }

  const activeByMentor = new Map<string, number>();
  for (const row of assignmentsRes.rows) {
    if (String(row.status) === "ACTIVE") {
      const mId = String(row.mentor_id);
      activeByMentor.set(mId, (activeByMentor.get(mId) ?? 0) + 1);
    }
  }

  return {
    institutions: institutionsRes.rows.map((row) => {
      const id = String(row.id);
      const stats = memStatsMap.get(id) ?? { studentCount: 0, mentorCount: 0, adminCount: 0 };
      return {
        id,
        name: String(row.name),
        type: String(row.type),
        code: String(row.code),
        address: row.address ? String(row.address) : null,
        createdAt: String(row.created_at),
        studentCount: stats.studentCount,
        mentorCount: stats.mentorCount,
        adminCount: stats.adminCount,
        activeAssignments: assignStatsMap.get(id) ?? 0,
      };
    }),
    assignments: assignmentsRes.rows.map((row) => ({
      id: String(row.id),
      mentorId: String(row.mentor_id),
      mentorName: String(row.mentor_name),
      mentorEmailMasked: maskEmail(String(row.mentor_email || "")),
      menteeId: String(row.mentee_id),
      menteeName: String(row.mentee_name),
      menteeEmailMasked: maskEmail(String(row.mentee_email || "")),
      institutionId: row.institution_id ? String(row.institution_id) : null,
      institutionName: row.institution_name ? String(row.institution_name) : null,
      institutionCode: row.institution_code ? String(row.institution_code) : null,
      status: String(row.status),
      assignedAt: String(row.assigned_at),
    })),
    memberships: membershipsListRes.rows.map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      userName: String(row.user_name),
      userEmailMasked: maskEmail(String(row.user_email || "")),
      platformRole: String(row.platform_role),
      institutionId: String(row.institution_id),
      institutionName: String(row.institution_name),
      institutionCode: String(row.institution_code),
      memberRole: String(row.member_role),
      studentIdNumber: row.student_id_number ? String(row.student_id_number) : null,
      joinedAt: String(row.joined_at),
    })),
    mentors: mentorsRes.rows.map((row) => {
      const id = String(row.id);
      return {
        id,
        fullName: String(row.full_name),
        emailMasked: maskEmail(String(row.email || "")),
        mentorCategory: row.mentor_category ? String(row.mentor_category) : "PRAKTISI_INDUSTRI",
        headline: row.headline ? String(row.headline) : "Pembimbing Karier",
        availabilityStatus: row.availability_status ? String(row.availability_status) : "OPEN",
        maxMentees: Number(row.max_mentees ?? 10),
        activeMentees: activeByMentor.get(id) ?? 0,
      };
    }),
    students: studentsRes.rows.map((row) => ({
      id: String(row.id),
      fullName: String(row.full_name),
      emailMasked: maskEmail(String(row.email || "")),
      educationLevel: row.education_level ? String(row.education_level) : "MAHASISWA",
      careerMaturity: row.career_maturity ? String(row.career_maturity) : "EXPLORE",
    })),
  };
}

export async function createAdminInstitution(
  actorId: string,
  input: { name: string; type: string; code: string; address?: string },
  ipAddress?: string
) {
  const name = input.name?.trim();
  const type = input.type?.trim().toUpperCase();
  const code = normalizeInstitutionCode(input.code || "");

  if (!name || name.length < 3 || name.length > 140) {
    return { success: false, status: 400, error: "Nama institusi harus 3 hingga 140 karakter." };
  }
  if (!isOneOf(type, INSTITUTION_TYPES)) {
    return { success: false, status: 400, error: "Jenis institusi harus SEKOLAH, UNIVERSITAS, atau LEMBAGA_PELATIHAN." };
  }
  if (!code) {
    return { success: false, status: 400, error: "Kode institusi harus 3-24 karakter (huruf, angka, - atau _)." };
  }

  const db = getDb();
  const dup = await db.execute({
    sql: `SELECT id FROM institutions WHERE UPPER(code) = ? LIMIT 1;`,
    args: [code],
  });
  if (dup.rows.length > 0) {
    return { success: false, status: 409, error: `Kode institusi ${code} sudah digunakan.` };
  }

  const id = `inst-${crypto.randomUUID()}`;
  const nowIso = new Date().toISOString();
  const address = input.address?.trim() || null;

  await db.execute({
    sql: `INSERT INTO institutions (id, name, type, code, address, created_at) VALUES (?, ?, ?, ?, ?, ?);`,
    args: [id, name, type, code, address, nowIso],
  });

  await logAudit(actorId, "ADMIN_INSTITUTION_CREATED", "institutions", id, { name, type, code }, ipAddress);
  invalidateCache("institution:");

  return {
    success: true,
    status: 201,
    institution: { id, name, type, code, address, createdAt: nowIso },
  };
}

export async function updateAdminInstitution(
  actorId: string,
  institutionId: string,
  patch: { name?: string; type?: string; code?: string; address?: string | null },
  ipAddress?: string
) {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT id, name, type, code, address FROM institutions WHERE id = ? LIMIT 1;`,
    args: [institutionId],
  });
  const current = existing.rows[0];
  if (!current) {
    return { success: false, status: 404, error: "Institusi tidak ditemukan." };
  }

  const nextName = patch.name !== undefined ? patch.name.trim() : String(current.name);
  if (nextName.length < 3 || nextName.length > 140) {
    return { success: false, status: 400, error: "Nama institusi harus 3 hingga 140 karakter." };
  }

  const nextType = patch.type !== undefined ? patch.type.trim().toUpperCase() : String(current.type);
  if (!isOneOf(nextType, INSTITUTION_TYPES)) {
    return { success: false, status: 400, error: "Jenis institusi tidak valid." };
  }

  const nextCode =
    patch.code !== undefined ? normalizeInstitutionCode(patch.code) : String(current.code);
  if (!nextCode) {
    return { success: false, status: 400, error: "Kode institusi tidak valid." };
  }

  if (nextCode !== String(current.code)) {
    const dup = await db.execute({
      sql: `SELECT id FROM institutions WHERE UPPER(code) = ? AND id <> ? LIMIT 1;`,
      args: [nextCode, institutionId],
    });
    if (dup.rows.length > 0) {
      return { success: false, status: 409, error: `Kode institusi ${nextCode} sudah digunakan.` };
    }
  }

  const nextAddress =
    patch.address !== undefined
      ? patch.address === null
        ? null
        : patch.address.trim() || null
      : current.address
        ? String(current.address)
        : null;

  await db.execute({
    sql: `UPDATE institutions SET name = ?, type = ?, code = ?, address = ? WHERE id = ?;`,
    args: [nextName, nextType, nextCode, nextAddress, institutionId],
  });

  await logAudit(
    actorId,
    "ADMIN_INSTITUTION_UPDATED",
    "institutions",
    institutionId,
    { name: nextName, type: nextType, code: nextCode },
    ipAddress
  );
  invalidateCache("institution:");

  return { success: true };
}

export async function manageAdminAssignment(
  actorId: string,
  input: {
    mode: "MENTOR_ASSIGNMENT" | "INSTITUTION_MEMBERSHIP";
    assignmentId?: string;
    mentorId?: string;
    menteeId?: string;
    userId?: string;
    institutionId?: string | null;
    status?: string;
    memberRole?: string;
    studentIdNumber?: string;
  },
  ipAddress?: string
): Promise<{ success: boolean; status?: number; id?: string; error?: string }> {
  const db = getDb();
  const nowIso = new Date().toISOString();

  if (input.mode === "INSTITUTION_MEMBERSHIP") {
    const userId = input.userId?.trim();
    const institutionId = input.institutionId?.trim();
    const memberRole = input.memberRole?.trim().toUpperCase();

    if (!userId || !institutionId || !isOneOf(memberRole, INSTITUTION_MEMBER_ROLES)) {
      return {
        success: false,
        status: 400,
        error: "userId, institutionId, dan memberRole (STUDENT/MENTOR/ADMIN) wajib valid.",
      };
    }

    const [userRes, instRes] = await Promise.all([
      db.execute({ sql: `SELECT id FROM users WHERE id = ? LIMIT 1;`, args: [userId] }),
      db.execute({ sql: `SELECT id FROM institutions WHERE id = ? LIMIT 1;`, args: [institutionId] }),
    ]);
    if (userRes.rows.length === 0 || instRes.rows.length === 0) {
      return { success: false, status: 404, error: "Pengguna atau institusi tidak ditemukan." };
    }

    const existingMem = await db.execute({
      sql: `SELECT id FROM institution_memberships WHERE user_id = ? AND institution_id = ? LIMIT 1;`,
      args: [userId, institutionId],
    });

    const studentIdNumber = input.studentIdNumber?.trim() || null;
    let memId: string;
    if (existingMem.rows.length > 0) {
      memId = String(existingMem.rows[0].id);
      await db.execute({
        sql: `UPDATE institution_memberships SET member_role = ?, student_id_number = ? WHERE id = ?;`,
        args: [memberRole, studentIdNumber, memId],
      });
    } else {
      memId = `mem-${crypto.randomUUID()}`;
      await db.execute({
        sql: `INSERT INTO institution_memberships (id, user_id, institution_id, member_role, student_id_number, joined_at)
              VALUES (?, ?, ?, ?, ?, ?);`,
        args: [memId, userId, institutionId, memberRole, studentIdNumber, nowIso],
      });
    }

    await logAudit(
      actorId,
      "ADMIN_MEMBERSHIP_UPDATED",
      "institution_memberships",
      memId,
      { userId, institutionId, memberRole },
      ipAddress
    );
    invalidateCache("institution:");
    return { success: true, id: memId };
  }

  // mode === "MENTOR_ASSIGNMENT"
  if (input.assignmentId?.trim()) {
    const status = input.status?.trim().toUpperCase();
    if (!isOneOf(status, MENTOR_ASSIGNMENT_STATUSES)) {
      return { success: false, status: 400, error: "Status assignment harus ACTIVE, COMPLETED, atau REVOKED." };
    }
    const existing = await db.execute({
      sql: `SELECT id FROM mentor_assignments WHERE id = ? LIMIT 1;`,
      args: [input.assignmentId.trim()],
    });
    if (existing.rows.length === 0) {
      return { success: false, status: 404, error: "Penugasan mentor tidak ditemukan." };
    }
    await db.execute({
      sql: `UPDATE mentor_assignments SET status = ? WHERE id = ?;`,
      args: [status, input.assignmentId.trim()],
    });
    await logAudit(
      actorId,
      "ADMIN_MENTOR_ASSIGNMENT_STATUS",
      "mentor_assignments",
      input.assignmentId.trim(),
      { status },
      ipAddress
    );
    return { success: true, id: input.assignmentId.trim() };
  }

  const mentorId = input.mentorId?.trim();
  const menteeId = input.menteeId?.trim();
  const nextStatus =
    input.status && isOneOf(input.status.trim().toUpperCase(), MENTOR_ASSIGNMENT_STATUSES)
      ? input.status.trim().toUpperCase()
      : "ACTIVE";

  if (!mentorId || !menteeId || mentorId === menteeId) {
    return { success: false, status: 400, error: "Pilih pasangan mentor dan peserta didik yang berbeda dan valid." };
  }

  const [mentorRes, menteeRes] = await Promise.all([
    db.execute({ sql: `SELECT id, role FROM users WHERE id = ? LIMIT 1;`, args: [mentorId] }),
    db.execute({ sql: `SELECT id, role FROM users WHERE id = ? LIMIT 1;`, args: [menteeId] }),
  ]);

  if (mentorRes.rows.length === 0 || menteeRes.rows.length === 0) {
    return { success: false, status: 404, error: "Mentor atau peserta didik tidak ditemukan." };
  }
  if (String(mentorRes.rows[0].role) !== "MENTOR") {
    return { success: false, status: 400, error: "Pengguna pembimbing harus memiliki role MENTOR." };
  }

  let validInstId: string | null = null;
  if (input.institutionId?.trim()) {
    const instCheck = await db.execute({
      sql: `SELECT id FROM institutions WHERE id = ? LIMIT 1;`,
      args: [input.institutionId.trim()],
    });
    if (instCheck.rows.length === 0) {
      return { success: false, status: 404, error: "Institusi tidak ditemukan." };
    }
    validInstId = String(instCheck.rows[0].id);
  }

  const existingPair = await db.execute({
    sql: `SELECT id FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? LIMIT 1;`,
    args: [mentorId, menteeId],
  });

  let assignmentId: string;
  if (existingPair.rows.length > 0) {
    assignmentId = String(existingPair.rows[0].id);
    await db.execute({
      sql: `UPDATE mentor_assignments SET institution_id = ?, status = ?, assigned_at = ? WHERE id = ?;`,
      args: [validInstId, nextStatus, nowIso, assignmentId],
    });
  } else {
    assignmentId = `assign-${crypto.randomUUID()}`;
    await db.execute({
      sql: `INSERT INTO mentor_assignments (id, mentor_id, mentee_id, institution_id, status, assigned_at)
            VALUES (?, ?, ?, ?, ?, ?);`,
      args: [assignmentId, mentorId, menteeId, validInstId, nextStatus, nowIso],
    });
  }

  await logAudit(
    actorId,
    "ADMIN_MENTOR_ASSIGNED",
    "mentor_assignments",
    assignmentId,
    { mentorId, menteeId, institutionId: validInstId, status: nextStatus },
    ipAddress
  );

  return { success: true, status: 201, id: assignmentId };
}

export async function getAdminCatalogData() {
  const db = getDb();
  const [occupationsRes, competenciesRes, occCompRes, opportunitiesRes, savedOppCountsRes] =
    await Promise.all([
      db.execute(`SELECT * FROM occupations ORDER BY title ASC;`),
      db.execute(`SELECT * FROM competencies ORDER BY code ASC;`),
      db.execute(`SELECT oc.*, c.name as competency_name, c.code as competency_code
                  FROM occupation_competencies oc
                  INNER JOIN competencies c ON c.id = oc.competency_id
                  ORDER BY oc.importance ASC, c.name ASC;`),
      db.execute(`SELECT * FROM opportunities ORDER BY created_at DESC;`),
      db.execute(`SELECT opportunity_id, COUNT(*) as saved_count FROM saved_opportunities GROUP BY opportunity_id;`),
    ]);

  const occSkillsMap = new Map<
    string,
    Array<{
      competencyId: string;
      competencyName: string;
      competencyCode: string;
      expectedLevel: string;
      importance: string;
    }>
  >();
  const compUsageCount = new Map<string, number>();

  for (const row of occCompRes.rows) {
    const occId = String(row.occupation_id);
    const compId = String(row.competency_id);
    compUsageCount.set(compId, (compUsageCount.get(compId) ?? 0) + 1);
    const arr = occSkillsMap.get(occId) ?? [];
    arr.push({
      competencyId: compId,
      competencyName: String(row.competency_name),
      competencyCode: String(row.competency_code),
      expectedLevel: String(row.expected_level),
      importance: String(row.importance),
    });
    occSkillsMap.set(occId, arr);
  }

  const savedMap = new Map<string, number>();
  for (const row of savedOppCountsRes.rows) {
    savedMap.set(String(row.opportunity_id), Number(row.saved_count ?? 0));
  }

  return {
    occupations: occupationsRes.rows.map((row) => {
      const id = String(row.id);
      return {
        id,
        title: String(row.title),
        slug: String(row.slug),
        category: String(row.category),
        description: String(row.description),
        hollandCode: String(row.holland_code),
        educationPaths: String(row.education_paths),
        explorationActivities: String(row.exploration_activities),
        salaryRange: row.salary_range ? String(row.salary_range) : null,
        outlook: String(row.outlook),
        onetCode: row.onet_code ? String(row.onet_code) : null,
        kbjiCode: row.kbji_code ? String(row.kbji_code) : null,
        kbliCode: row.kbli_code ? String(row.kbli_code) : null,
        growthRate: row.growth_rate ? String(row.growth_rate) : null,
        industrySector: row.industry_sector ? String(row.industry_sector) : null,
        competencies: occSkillsMap.get(id) ?? [],
      };
    }),
    competencies: competenciesRes.rows.map((row) => {
      const id = String(row.id);
      return {
        id,
        name: String(row.name),
        code: String(row.code),
        category: String(row.category),
        description: String(row.description),
        standardRef: row.standard_ref ? String(row.standard_ref) : null,
        proficiencyLevel: row.proficiency_level ? String(row.proficiency_level) : null,
        occupationCount: compUsageCount.get(id) ?? 0,
      };
    }),
    opportunities: opportunitiesRes.rows.map((row) => {
      let requirements: string[] = [];
      try {
        const parsed = JSON.parse(String(row.requirements_json || "[]"));
        if (Array.isArray(parsed)) requirements = parsed.map(String);
      } catch {
        requirements = [];
      }
      const id = String(row.id);
      return {
        id,
        title: String(row.title),
        type: String(row.type),
        organization: String(row.organization),
        location: String(row.location),
        workType: String(row.work_type),
        educationLevel: String(row.education_level),
        description: String(row.description),
        requirements,
        deadline: row.deadline ? String(row.deadline) : null,
        url: String(row.url),
        isActive: Boolean(Number(row.is_active ?? 1)),
        savedCount: savedMap.get(id) ?? 0,
        createdAt: String(row.created_at),
      };
    }),
  };
}

export interface OccupationCompetencyMappingInput {
  competencyId: string;
  expectedLevel?: string;
  importance?: string;
}

export async function createAdminOccupation(
  actorId: string,
  input: {
    title: string;
    category: string;
    description: string;
    hollandCode: string;
    educationPaths: string;
    explorationActivities: string;
    salaryRange?: string;
    outlook: string;
    onetCode?: string;
    kbjiCode?: string;
    kbliCode?: string;
    growthRate?: string;
    industrySector?: string;
    competencies?: OccupationCompetencyMappingInput[];
  },
  ipAddress?: string
) {
  const title = input.title?.trim();
  const category = input.category?.trim();
  const description = input.description?.trim();
  const hollandCode = validateHollandCode(input.hollandCode || "");
  const outlook = input.outlook?.trim().toUpperCase();
  const educationPaths = input.educationPaths?.trim();
  const explorationActivities = input.explorationActivities?.trim();

  if (!title || title.length < 3 || !category || !description || !educationPaths || !explorationActivities) {
    return { success: false, status: 400, error: "Judul, kategori, deskripsi, jalur studi, dan aktivitas eksplorasi wajib diisi." };
  }
  if (!hollandCode) {
    return { success: false, status: 400, error: "Kode Holland RIASEC harus terdiri dari 3 huruf valid (R/I/A/S/E/C)." };
  }
  if (!isOneOf(outlook, OCCUPATION_OUTLOOKS)) {
    return { success: false, status: 400, error: "Prospek (outlook) okupasi tidak valid." };
  }

  const db = getDb();
  const baseSlug = slugifyCatalogText(title);
  const existingSlug = await db.execute({
    sql: `SELECT id FROM occupations WHERE slug = ? LIMIT 1;`,
    args: [baseSlug],
  });
  const slug = existingSlug.rows.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  const id = `occ-${crypto.randomUUID()}`;
  const nowIso = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO occupations (
            id, title, slug, category, description, holland_code,
            education_paths, exploration_activities, salary_range, outlook,
            onet_code, kbji_code, kbli_code, growth_rate, industry_sector, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    args: [
      id,
      title,
      slug,
      category,
      description,
      hollandCode,
      educationPaths,
      explorationActivities,
      input.salaryRange?.trim() || null,
      outlook,
      input.onetCode?.trim() || null,
      input.kbjiCode?.trim() || null,
      input.kbliCode?.trim() || null,
      input.growthRate?.trim() || null,
      input.industrySector?.trim() || null,
      nowIso,
    ],
  });

  if (Array.isArray(input.competencies)) {
    for (const item of input.competencies) {
      if (!item.competencyId?.trim()) continue;
      const expected = isOneOf(item.expectedLevel?.toUpperCase(), EXPECTED_LEVELS)
        ? item.expectedLevel.toUpperCase()
        : "INTERMEDIATE";
      const importance = isOneOf(item.importance?.toUpperCase(), IMPORTANCE_LEVELS)
        ? item.importance.toUpperCase()
        : "IMPORTANT";
      await db.execute({
        sql: `INSERT INTO occupation_competencies (id, occupation_id, competency_id, expected_level, importance)
              VALUES (?, ?, ?, ?, ?);`,
        args: [`oc-${crypto.randomUUID()}`, id, item.competencyId.trim(), expected, importance],
      });
    }
  }

  await logAudit(actorId, "ADMIN_OCCUPATION_CREATED", "occupations", id, { title, hollandCode, outlook }, ipAddress);
  invalidateCache("landing:");

  return { success: true, status: 201, id, slug };
}

export async function updateAdminOccupation(
  actorId: string,
  occupationId: string,
  patch: {
    title?: string;
    category?: string;
    description?: string;
    hollandCode?: string;
    educationPaths?: string;
    explorationActivities?: string;
    salaryRange?: string | null;
    outlook?: string;
    onetCode?: string | null;
    kbjiCode?: string | null;
    kbliCode?: string | null;
    growthRate?: string | null;
    industrySector?: string | null;
    competencies?: OccupationCompetencyMappingInput[];
  },
  ipAddress?: string
) {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT * FROM occupations WHERE id = ? LIMIT 1;`,
    args: [occupationId],
  });
  const cur = existing.rows[0];
  if (!cur) {
    return { success: false, status: 404, error: "Okupasi tidak ditemukan." };
  }

  const nextTitle = patch.title !== undefined ? patch.title.trim() : String(cur.title);
  const nextCategory = patch.category !== undefined ? patch.category.trim() : String(cur.category);
  const nextDesc = patch.description !== undefined ? patch.description.trim() : String(cur.description);
  const nextHolland =
    patch.hollandCode !== undefined ? validateHollandCode(patch.hollandCode) : String(cur.holland_code);
  const nextOutlook =
    patch.outlook !== undefined ? patch.outlook.trim().toUpperCase() : String(cur.outlook);
  const nextEdu =
    patch.educationPaths !== undefined ? patch.educationPaths.trim() : String(cur.education_paths);
  const nextExp =
    patch.explorationActivities !== undefined
      ? patch.explorationActivities.trim()
      : String(cur.exploration_activities);

  if (!nextTitle || !nextCategory || !nextDesc || !nextEdu || !nextExp) {
    return { success: false, status: 400, error: "Field wajib okupasi tidak boleh kosong." };
  }
  if (!nextHolland) {
    return { success: false, status: 400, error: "Kode Holland RIASEC harus 3 huruf valid (R/I/A/S/E/C)." };
  }
  if (!isOneOf(nextOutlook, OCCUPATION_OUTLOOKS)) {
    return { success: false, status: 400, error: "Outlook okupasi tidak valid." };
  }

  await db.execute({
    sql: `UPDATE occupations
          SET title = ?,
              category = ?,
              description = ?,
              holland_code = ?,
              education_paths = ?,
              exploration_activities = ?,
              salary_range = ?,
              outlook = ?,
              onet_code = ?,
              kbji_code = ?,
              kbli_code = ?,
              growth_rate = ?,
              industry_sector = ?
          WHERE id = ?;`,
    args: [
      nextTitle,
      nextCategory,
      nextDesc,
      nextHolland,
      nextEdu,
      nextExp,
      patch.salaryRange !== undefined ? patch.salaryRange : cur.salary_range ? String(cur.salary_range) : null,
      nextOutlook,
      patch.onetCode !== undefined ? patch.onetCode : cur.onet_code ? String(cur.onet_code) : null,
      patch.kbjiCode !== undefined ? patch.kbjiCode : cur.kbji_code ? String(cur.kbji_code) : null,
      patch.kbliCode !== undefined ? patch.kbliCode : cur.kbli_code ? String(cur.kbli_code) : null,
      patch.growthRate !== undefined ? patch.growthRate : cur.growth_rate ? String(cur.growth_rate) : null,
      patch.industrySector !== undefined
        ? patch.industrySector
        : cur.industry_sector
          ? String(cur.industry_sector)
          : null,
      occupationId,
    ],
  });

  if (Array.isArray(patch.competencies)) {
    await db.execute({
      sql: `DELETE FROM occupation_competencies WHERE occupation_id = ?;`,
      args: [occupationId],
    });
    const seenCompIds = new Set<string>();
    for (const item of patch.competencies) {
      const compId = item.competencyId?.trim();
      if (!compId || seenCompIds.has(compId)) continue;
      seenCompIds.add(compId);
      const expected = isOneOf(item.expectedLevel?.toUpperCase(), EXPECTED_LEVELS)
        ? item.expectedLevel.toUpperCase()
        : "INTERMEDIATE";
      const importance = isOneOf(item.importance?.toUpperCase(), IMPORTANCE_LEVELS)
        ? item.importance.toUpperCase()
        : "IMPORTANT";
      await db.execute({
        sql: `INSERT INTO occupation_competencies (id, occupation_id, competency_id, expected_level, importance)
              VALUES (?, ?, ?, ?, ?);`,
        args: [`oc-${crypto.randomUUID()}`, occupationId, compId, expected, importance],
      });
    }
  }

  await logAudit(
    actorId,
    "ADMIN_OCCUPATION_UPDATED",
    "occupations",
    occupationId,
    { title: nextTitle, hollandCode: nextHolland },
    ipAddress
  );
  invalidateCache("landing:");

  return { success: true };
}

export async function createAdminCompetency(
  actorId: string,
  input: {
    name: string;
    code: string;
    category: string;
    description: string;
    standardRef?: string;
    proficiencyLevel?: string;
  },
  ipAddress?: string
) {
  const name = input.name?.trim();
  const code = normalizeCompetencyCode(input.code || "");
  const category = input.category?.trim().toUpperCase();
  const description = input.description?.trim();

  if (!name || name.length < 2 || !description) {
    return { success: false, status: 400, error: "Nama dan deskripsi kompetensi wajib diisi." };
  }
  if (!code) {
    return { success: false, status: 400, error: "Kode kompetensi harus 3-32 karakter (A-Z, 0-9, ., -, _)." };
  }
  if (!isOneOf(category, COMPETENCY_CATEGORIES)) {
    return { success: false, status: 400, error: "Kategori kompetensi harus TECHNICAL, SOFT_SKILL, atau METHODOLOGY." };
  }

  const db = getDb();
  const dup = await db.execute({
    sql: `SELECT id FROM competencies WHERE UPPER(code) = ? LIMIT 1;`,
    args: [code],
  });
  if (dup.rows.length > 0) {
    return { success: false, status: 409, error: `Kode kompetensi ${code} sudah ada.` };
  }

  const id = `comp-${crypto.randomUUID()}`;
  await db.execute({
    sql: `INSERT INTO competencies (id, name, code, category, description, standard_ref, proficiency_level)
          VALUES (?, ?, ?, ?, ?, ?, ?);`,
    args: [
      id,
      name,
      code,
      category,
      description,
      input.standardRef?.trim() || null,
      input.proficiencyLevel?.trim() || "INTERMEDIATE",
    ],
  });

  await logAudit(actorId, "ADMIN_COMPETENCY_CREATED", "competencies", id, { name, code, category }, ipAddress);
  invalidateCache("landing:");

  return { success: true, status: 201, id };
}

export async function updateAdminCompetency(
  actorId: string,
  competencyId: string,
  patch: {
    name?: string;
    code?: string;
    category?: string;
    description?: string;
    standardRef?: string | null;
    proficiencyLevel?: string | null;
  },
  ipAddress?: string
) {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT * FROM competencies WHERE id = ? LIMIT 1;`,
    args: [competencyId],
  });
  const cur = existing.rows[0];
  if (!cur) {
    return { success: false, status: 404, error: "Kompetensi tidak ditemukan." };
  }

  const nextName = patch.name !== undefined ? patch.name.trim() : String(cur.name);
  const nextCode =
    patch.code !== undefined ? normalizeCompetencyCode(patch.code) : String(cur.code);
  const nextCategory =
    patch.category !== undefined ? patch.category.trim().toUpperCase() : String(cur.category);
  const nextDesc = patch.description !== undefined ? patch.description.trim() : String(cur.description);

  if (!nextName || !nextDesc || !nextCode) {
    return { success: false, status: 400, error: "Nama, kode, dan deskripsi kompetensi harus valid." };
  }
  if (!isOneOf(nextCategory, COMPETENCY_CATEGORIES)) {
    return { success: false, status: 400, error: "Kategori kompetensi tidak valid." };
  }

  if (nextCode !== String(cur.code)) {
    const dup = await db.execute({
      sql: `SELECT id FROM competencies WHERE UPPER(code) = ? AND id <> ? LIMIT 1;`,
      args: [nextCode, competencyId],
    });
    if (dup.rows.length > 0) {
      return { success: false, status: 409, error: `Kode kompetensi ${nextCode} sudah digunakan.` };
    }
  }

  await db.execute({
    sql: `UPDATE competencies
          SET name = ?, code = ?, category = ?, description = ?, standard_ref = ?, proficiency_level = ?
          WHERE id = ?;`,
    args: [
      nextName,
      nextCode,
      nextCategory,
      nextDesc,
      patch.standardRef !== undefined ? patch.standardRef : cur.standard_ref ? String(cur.standard_ref) : null,
      patch.proficiencyLevel !== undefined
        ? patch.proficiencyLevel
        : cur.proficiency_level
          ? String(cur.proficiency_level)
          : null,
      competencyId,
    ],
  });

  await logAudit(actorId, "ADMIN_COMPETENCY_UPDATED", "competencies", competencyId, { name: nextName, code: nextCode }, ipAddress);
  invalidateCache("landing:");

  return { success: true };
}

export async function updateAdminOpportunity(
  actorId: string,
  opportunityId: string,
  patch: {
    title?: string;
    type?: string;
    organization?: string;
    location?: string;
    workType?: string;
    educationLevel?: string;
    description?: string;
    requirements?: string[];
    deadline?: string | null;
    url?: string;
    isActive?: boolean;
  },
  ipAddress?: string
) {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT * FROM opportunities WHERE id = ? LIMIT 1;`,
    args: [opportunityId],
  });
  const cur = existing.rows[0];
  if (!cur) {
    return { success: false, status: 404, error: "Peluang tidak ditemukan." };
  }

  const nextTitle = patch.title !== undefined ? patch.title.trim() : String(cur.title);
  const nextType = patch.type !== undefined ? patch.type.trim().toUpperCase() : String(cur.type);
  const nextOrg = patch.organization !== undefined ? patch.organization.trim() : String(cur.organization);
  const nextLoc = patch.location !== undefined ? patch.location.trim() : String(cur.location);
  const nextWorkType =
    patch.workType !== undefined ? patch.workType.trim().toUpperCase() : String(cur.work_type);
  const nextEduLevel =
    patch.educationLevel !== undefined
      ? patch.educationLevel.trim().toUpperCase()
      : String(cur.education_level);
  const nextDesc = patch.description !== undefined ? patch.description.trim() : String(cur.description);
  const nextUrl =
    patch.url !== undefined ? normalizeSafeExternalUrl(patch.url) : String(cur.url);
  const nextIsActive =
    patch.isActive !== undefined ? (patch.isActive ? 1 : 0) : Number(cur.is_active ?? 1);
  const nextReqsJson =
    patch.requirements !== undefined
      ? JSON.stringify(patch.requirements.map((s) => s.trim()).filter(Boolean))
      : String(cur.requirements_json || "[]");
  const nextDeadline =
    patch.deadline !== undefined
      ? patch.deadline === null
        ? null
        : patch.deadline.trim() || null
      : cur.deadline
        ? String(cur.deadline)
        : null;

  if (!nextTitle || !nextOrg || !nextLoc || !nextDesc) {
    return { success: false, status: 400, error: "Judul, penyelenggara, lokasi, dan deskripsi wajib diisi." };
  }
  if (!isOneOf(nextType, OPPORTUNITY_TYPES)) {
    return { success: false, status: 400, error: "Jenis peluang tidak valid." };
  }
  if (!isOneOf(nextWorkType, OPPORTUNITY_WORK_TYPES)) {
    return { success: false, status: 400, error: "Mode kerja peluang tidak valid." };
  }
  if (!isOneOf(nextEduLevel, OPPORTUNITY_EDUCATION_LEVELS)) {
    return { success: false, status: 400, error: "Jenjang target peluang tidak valid." };
  }
  if (!nextUrl) {
    return { success: false, status: 400, error: "URL peluang harus menggunakan protokol http/https yang valid." };
  }

  await db.execute({
    sql: `UPDATE opportunities
          SET title = ?, type = ?, organization = ?, location = ?, work_type = ?, education_level = ?,
              description = ?, requirements_json = ?, deadline = ?, url = ?, is_active = ?
          WHERE id = ?;`,
    args: [
      nextTitle,
      nextType,
      nextOrg,
      nextLoc,
      nextWorkType,
      nextEduLevel,
      nextDesc,
      nextReqsJson,
      nextDeadline,
      nextUrl,
      nextIsActive,
      opportunityId,
    ],
  });

  await logAudit(
    actorId,
    "ADMIN_OPPORTUNITY_UPDATED",
    "opportunities",
    opportunityId,
    { title: nextTitle, isActive: Boolean(nextIsActive) },
    ipAddress
  );
  invalidateCache("landing:");

  return { success: true };
}

export async function runAdminMaintenanceAction(
  actorId: string,
  action: string,
  ipAddress?: string
): Promise<{
  success: boolean;
  status?: number;
  action?: AdminMaintenanceAction;
  details?: Record<string, unknown>;
  error?: string;
}> {
  const normalized = action.trim().toUpperCase();
  if (!isOneOf(normalized, ADMIN_MAINTENANCE_ACTIONS)) {
    return {
      success: false,
      status: 400,
      error: "Aksi pemeliharaan tidak valid (FLUSH_CACHE | NORMALIZE_CATALOG | PURGE_EXPIRED_AUTH).",
    };
  }

  const db = getDb();

  if (normalized === "FLUSH_CACHE") {
    const before = getCacheStats();
    const clearedEntries = invalidateCache();
    const after = getCacheStats();
    const details = {
      clearedEntries,
      previousEntryCount: before.entryCount,
      currentEntryCount: after.entryCount,
    };
    await logAudit(actorId, "ADMIN_MAINTENANCE_FLUSH_CACHE", "system", "cache", details, ipAddress);
    return { success: true, action: normalized, details };
  }

  if (normalized === "NORMALIZE_CATALOG") {
    await ensureUniversalCatalogAndDeadlinesHealthy(true);
    const clearedEntries = invalidateCache("landing:");
    const details = { normalizedCatalog: true, clearedLandingCacheEntries: clearedEntries };
    await logAudit(actorId, "ADMIN_MAINTENANCE_NORMALIZE_CATALOG", "system", "catalog", details, ipAddress);
    return { success: true, action: normalized, details };
  }

  // normalized === "PURGE_EXPIRED_AUTH"
  const nowIso = new Date().toISOString();
  const staleRateLimitIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [sessCountRes, tokCountRes, rlCountRes] = await Promise.all([
    db.execute({
      sql: `SELECT COUNT(*) as count FROM auth_sessions WHERE revoked_at IS NOT NULL OR expires_at < ?;`,
      args: [nowIso],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM auth_tokens WHERE used_at IS NOT NULL OR expires_at < ?;`,
      args: [nowIso],
    }),
    db.execute({
      sql: `SELECT COUNT(*) as count FROM auth_rate_limits
            WHERE (blocked_until IS NULL OR blocked_until < ?)
              AND window_started_at < ?;`,
      args: [nowIso, staleRateLimitIso],
    }),
  ]);

  await Promise.all([
    db.execute({
      sql: `DELETE FROM auth_sessions WHERE revoked_at IS NOT NULL OR expires_at < ?;`,
      args: [nowIso],
    }),
    db.execute({
      sql: `DELETE FROM auth_tokens WHERE used_at IS NOT NULL OR expires_at < ?;`,
      args: [nowIso],
    }),
    db.execute({
      sql: `DELETE FROM auth_rate_limits
            WHERE (blocked_until IS NULL OR blocked_until < ?)
              AND window_started_at < ?;`,
      args: [nowIso, staleRateLimitIso],
    }),
  ]);

  const details = {
    purgedSessions: Number(sessCountRes.rows[0]?.count ?? 0),
    purgedTokens: Number(tokCountRes.rows[0]?.count ?? 0),
    purgedRateLimits: Number(rlCountRes.rows[0]?.count ?? 0),
  };
  await logAudit(actorId, "ADMIN_MAINTENANCE_PURGE_EXPIRED_AUTH", "auth_sessions", "cleanup", details, ipAddress);
  return { success: true, action: normalized, details };
}
