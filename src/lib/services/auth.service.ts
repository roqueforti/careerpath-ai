import crypto from "crypto";
import bcrypt from "bcryptjs";
import { getDb } from "../db/client";
import {
  setSessionCookie,
  clearSessionCookie,
  revokeAllUserSessions,
  signSessionToken,
  SessionUser,
} from "../auth/session";
import { logAudit } from "./audit.service";
import {
  buildPasswordResetUrl,
  buildVerificationUrl,
  isEmailDeliveryConfigured,
  sendTransactionalEmail,
} from "./email.service";
import {
  calculateProfileCompletion,
  CareerStage,
  classifyCareerStage,
  EducationLevel,
} from "./career-stage.service";
import { recalculateCareerMaturity } from "./analytics.service";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validatePasswordStrength(password: string): string | null {
  if (!password || password.length < 8) {
    return "Kata sandi minimal harus terdiri dari 8 karakter.";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Kata sandi harus mengombinasikan huruf dan angka.";
  }
  return null;
}

export function getPostAuthRedirect(user: Pick<SessionUser, "role" | "onboardingCompleted">): string {
  if (user.onboardingCompleted === false) {
    return "/onboarding";
  }
  if (user.role === "PLATFORM_ADMIN") return "/admin";
  if (user.role === "INSTITUTION_ADMIN") return "/institution";
  if (user.role === "MENTOR") return "/mentoring";
  return "/dashboard";
}

function hashOneTimeToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function createAndStoreAuthToken(
  userId: string,
  tokenType: "EMAIL_VERIFICATION" | "PASSWORD_RESET",
  ttlMinutes: number
): Promise<string> {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashOneTimeToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

  await db.execute({
    sql: `UPDATE auth_tokens SET used_at = CURRENT_TIMESTAMP
          WHERE user_id = ? AND token_type = ? AND used_at IS NULL;`,
    args: [userId, tokenType],
  });

  await db.execute({
    sql: `INSERT INTO auth_tokens (id, user_id, token_type, token_hash, expires_at)
          VALUES (?, ?, ?, ?, ?);`,
    args: [`tok-${crypto.randomUUID()}`, userId, tokenType, tokenHash, expiresAt],
  });

  return rawToken;
}

export async function loginUser(
  email: string,
  passwordPlain: string
): Promise<{
  success: boolean;
  user?: SessionUser;
  token?: string;
  redirectTo?: string;
  error?: string;
}> {
  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const res = await db.execute({
    sql: `SELECT u.id, u.email, u.password_hash, u.full_name, u.role, u.avatar_url,
                 u.email_verified, u.token_version,
                 p.education_level, p.career_maturity, p.onboarding_completed
          FROM users u
          LEFT JOIN profiles p ON u.id = p.id
          WHERE u.email = ?
          LIMIT 1;`,
    args: [normalizedEmail],
  });

  const row = res.rows[0];
  if (!row) {
    return { success: false, error: "Email atau kata sandi tidak valid." };
  }

  const isMatch = await bcrypt.compare(passwordPlain, String(row.password_hash));
  if (!isMatch) {
    return { success: false, error: "Email atau kata sandi tidak valid." };
  }

  const baseUser: SessionUser = {
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    role: row.role as SessionUser["role"],
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    educationLevel: row.education_level ? String(row.education_level) : undefined,
    careerMaturity: row.career_maturity ? String(row.career_maturity) : undefined,
    emailVerified: Boolean(Number(row.email_verified ?? 0)),
    onboardingCompleted: Boolean(Number(row.onboarding_completed ?? 0)),
    tokenVersion: Number(row.token_version ?? 0),
  };

  const activeUser = await setSessionCookie(baseUser);
  await logAudit(activeUser.id, "USER_LOGIN", "users", activeUser.id, {
    email: activeUser.email,
  });

  return {
    success: true,
    user: activeUser,
    token: signSessionToken(activeUser),
    redirectTo: getPostAuthRedirect(activeUser),
  };
}

export interface RegisterUserData {
  email: string;
  passwordPlain: string;
  fullName: string;
  educationLevel?: "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM";
  institutionCode?: string;
  phone?: string;
  bio?: string;
}

export async function registerUser(
  data: RegisterUserData
): Promise<{
  success: boolean;
  duplicateEmail?: boolean;
  user?: SessionUser;
  token?: string;
  redirectTo?: string;
  emailVerificationSent?: boolean;
  emailDeliveryConfigured?: boolean;
  devVerificationUrl?: string;
  error?: string;
}> {
  const db = getDb();
  const normalizedEmail = data.email.toLowerCase().trim();

  if (!isValidEmail(normalizedEmail)) {
    return { success: false, error: "Format alamat email tidak valid." };
  }

  const passwordIssue = validatePasswordStrength(data.passwordPlain);
  if (passwordIssue) {
    return { success: false, error: passwordIssue };
  }

  const existing = await db.execute({
    sql: `SELECT id FROM users WHERE email = ? LIMIT 1;`,
    args: [normalizedEmail],
  });

  if (existing.rows.length > 0) {
    return {
      success: false,
      duplicateEmail: true,
      error: "Alamat email ini sudah terdaftar. Silakan masuk atau gunakan email lain.",
    };
  }

  // Public self-registration strictly provisions STUDENT accounts to prevent privilege escalation
  const role: SessionUser["role"] = "STUDENT";
  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(data.passwordPlain, salt);
  const userId = `usr-${crypto.randomUUID()}`;
  const eduLevel = data.educationLevel || "SMA";

  // Career Stage follows configurable educational classification;
  // Career Maturity remains evidence-driven starting at EXPLORE (0).
  const stageResult = await classifyCareerStage({ educationLevel: eduLevel });
  const initialMaturity = "EXPLORE";
  const initialMaturityScore = 0;

  await db.execute({
    sql: `INSERT INTO users (id, email, password_hash, full_name, role, email_verified, token_version)
          VALUES (?, ?, ?, ?, ?, 0, 0);`,
    args: [userId, normalizedEmail, passwordHash, data.fullName.trim(), role],
  });

  await db.execute({
    sql: `INSERT INTO profiles (id, education_level, career_stage, career_maturity, career_maturity_score, phone, bio, onboarding_completed, onboarding_step, profile_completion)
          VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1, 10);`,
    args: [
      userId,
      eduLevel,
      stageResult.careerStage,
      initialMaturity,
      initialMaturityScore,
      data.phone?.trim() || null,
      data.bio?.trim() || null,
    ],
  });

  if (data.institutionCode?.trim()) {
    const inst = await db.execute({
      sql: `SELECT id FROM institutions WHERE code = ? LIMIT 1;`,
      args: [data.institutionCode.trim()],
    });
    if (inst.rows.length > 0) {
      await db.execute({
        sql: `INSERT INTO institution_memberships (id, user_id, institution_id, member_role) VALUES (?, ?, ?, 'STUDENT');`,
        args: [`mem-${crypto.randomUUID()}`, userId, String(inst.rows[0].id)],
      });
    }
  }

  await db.execute({
    sql: `INSERT INTO user_consents (id, user_id, consent_type, is_granted) VALUES (?, ?, 'TERMS_OF_SERVICE', 1);`,
    args: [`consent-${crypto.randomUUID()}`, userId],
  });

  const verificationToken = await createAndStoreAuthToken(
    userId,
    "EMAIL_VERIFICATION",
    24 * 60
  );
  const verificationUrl = buildVerificationUrl(verificationToken);
  const emailConfigured = isEmailDeliveryConfigured();
  let emailSent = false;

  if (emailConfigured) {
    const dispatch = await sendTransactionalEmail({
      to: normalizedEmail,
      subject: "Verifikasi Email Akun CareerPath Anda",
      html: `<p>Halo ${data.fullName.trim()},</p><p>Silakan verifikasi alamat email Anda melalui tautan berikut:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p>`,
      text: `Halo ${data.fullName.trim()}, verifikasi alamat email Anda melalui tautan berikut: ${verificationUrl}`,
    });
    emailSent = dispatch.sent;
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`[DEV AUTH] Email verification URL for ${normalizedEmail}: ${verificationUrl}`);
  }

  const activeUser = await setSessionCookie({
    id: userId,
    email: normalizedEmail,
    fullName: data.fullName.trim(),
    role,
    educationLevel: eduLevel,
    careerMaturity: initialMaturity,
    emailVerified: false,
    onboardingCompleted: false,
    tokenVersion: 0,
  });

  await logAudit(userId, "USER_REGISTER", "users", userId, {
    email: normalizedEmail,
    role,
    emailSent,
  });

  return {
    success: true,
    user: activeUser,
    token: signSessionToken(activeUser),
    redirectTo: "/onboarding",
    emailVerificationSent: emailSent,
    emailDeliveryConfigured: emailConfigured,
    devVerificationUrl:
      !emailConfigured && process.env.NODE_ENV !== "production" ? verificationUrl : undefined,
  };
}

export async function issueEmailVerification(userId: string): Promise<{
  success: boolean;
  alreadyVerified?: boolean;
  emailSent: boolean;
  emailDeliveryConfigured: boolean;
  devVerificationUrl?: string;
  error?: string;
}> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT id, email, full_name, email_verified FROM users WHERE id = ? LIMIT 1;`,
    args: [userId],
  });
  const row = res.rows[0];
  if (!row) {
    return {
      success: false,
      emailSent: false,
      emailDeliveryConfigured: isEmailDeliveryConfigured(),
      error: "Akun tidak ditemukan.",
    };
  }

  if (Number(row.email_verified ?? 0) === 1) {
    return {
      success: true,
      alreadyVerified: true,
      emailSent: false,
      emailDeliveryConfigured: isEmailDeliveryConfigured(),
    };
  }

  const rawToken = await createAndStoreAuthToken(userId, "EMAIL_VERIFICATION", 24 * 60);
  const verificationUrl = buildVerificationUrl(rawToken);
  const configured = isEmailDeliveryConfigured();
  let emailSent = false;

  if (configured) {
    const dispatch = await sendTransactionalEmail({
      to: String(row.email),
      subject: "Verifikasi Email Akun CareerPath Anda",
      html: `<p>Halo ${String(row.full_name)},</p><p>Verifikasi email Anda melalui tautan berikut:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p>`,
      text: `Halo ${String(row.full_name)}, verifikasi email Anda melalui tautan berikut: ${verificationUrl}`,
    });
    emailSent = dispatch.sent;
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`[DEV AUTH] Email verification URL for ${String(row.email)}: ${verificationUrl}`);
  }

  return {
    success: true,
    alreadyVerified: false,
    emailSent,
    emailDeliveryConfigured: configured,
    devVerificationUrl:
      !configured && process.env.NODE_ENV !== "production" ? verificationUrl : undefined,
  };
}

export async function verifyEmailWithToken(rawToken: string): Promise<{
  success: boolean;
  error?: string;
}> {
  if (!rawToken || rawToken.trim().length < 20) {
    return { success: false, error: "Token verifikasi email tidak valid." };
  }

  const db = getDb();
  const tokenHash = hashOneTimeToken(rawToken.trim());
  const res = await db.execute({
    sql: `SELECT id, user_id, expires_at, used_at FROM auth_tokens
          WHERE token_hash = ? AND token_type = 'EMAIL_VERIFICATION'
          LIMIT 1;`,
    args: [tokenHash],
  });

  const row = res.rows[0];
  if (!row) {
    return { success: false, error: "Tautan verifikasi tidak ditemukan atau tidak valid." };
  }
  if (row.used_at) {
    return { success: false, error: "Tautan verifikasi ini sudah pernah digunakan." };
  }

  const expiresAtMs = Date.parse(String(row.expires_at));
  if (Number.isNaN(expiresAtMs) || Date.now() > expiresAtMs) {
    return { success: false, error: "Tautan verifikasi sudah kedaluwarsa. Silakan minta tautan baru." };
  }

  const userId = String(row.user_id);
  await db.execute({
    sql: `UPDATE auth_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [String(row.id)],
  });
  await db.execute({
    sql: `UPDATE users SET email_verified = 1, email_verified_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [userId],
  });

  await logAudit(userId, "EMAIL_VERIFIED", "users", userId, {});
  return { success: true };
}

export async function requestPasswordReset(email: string): Promise<{
  success: boolean;
  emailSent: boolean;
  emailDeliveryConfigured: boolean;
  devResetUrl?: string;
}> {
  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const configured = isEmailDeliveryConfigured();

  const res = await db.execute({
    sql: `SELECT id, email, full_name FROM users WHERE email = ? LIMIT 1;`,
    args: [normalizedEmail],
  });

  const userRow = res.rows[0];
  if (!userRow) {
    return {
      success: true,
      emailSent: false,
      emailDeliveryConfigured: configured,
    };
  }

  const userId = String(userRow.id);
  const rawToken = await createAndStoreAuthToken(userId, "PASSWORD_RESET", 30);
  const resetUrl = buildPasswordResetUrl(rawToken);
  let emailSent = false;

  if (configured) {
    const dispatch = await sendTransactionalEmail({
      to: String(userRow.email),
      subject: "Reset Kata Sandi Akun CareerPath",
      html: `<p>Halo ${String(userRow.full_name)},</p><p>Gunakan tautan berikut dalam 30 menit untuk mengatur ulang kata sandi Anda:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      text: `Halo ${String(userRow.full_name)}, atur ulang kata sandi Anda dalam 30 menit melalui tautan berikut: ${resetUrl}`,
    });
    emailSent = dispatch.sent;
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`[DEV AUTH] Password reset URL for ${normalizedEmail}: ${resetUrl}`);
  }

  await logAudit(userId, "PASSWORD_RESET_REQUESTED", "users", userId, {
    emailSent,
  });

  return {
    success: true,
    emailSent,
    emailDeliveryConfigured: configured,
    devResetUrl: !configured && process.env.NODE_ENV !== "production" ? resetUrl : undefined,
  };
}

export async function validatePasswordResetToken(rawToken: string): Promise<{
  valid: boolean;
  error?: string;
}> {
  if (!rawToken || rawToken.trim().length < 20) {
    return { valid: false, error: "Token reset kata sandi tidak valid." };
  }

  const db = getDb();
  const tokenHash = hashOneTimeToken(rawToken.trim());
  const res = await db.execute({
    sql: `SELECT expires_at, used_at FROM auth_tokens
          WHERE token_hash = ? AND token_type = 'PASSWORD_RESET'
          LIMIT 1;`,
    args: [tokenHash],
  });

  const row = res.rows[0];
  if (!row) {
    return { valid: false, error: "Tautan reset kata sandi tidak valid atau tidak ditemukan." };
  }
  if (row.used_at) {
    return { valid: false, error: "Tautan reset kata sandi ini sudah digunakan." };
  }

  const expiresAtMs = Date.parse(String(row.expires_at));
  if (Number.isNaN(expiresAtMs) || Date.now() > expiresAtMs) {
    return { valid: false, error: "Tautan reset kata sandi telah kedaluwarsa." };
  }

  return { valid: true };
}

export async function resetPasswordWithToken(
  rawToken: string,
  newPasswordPlain: string
): Promise<{ success: boolean; error?: string }> {
  const passwordIssue = validatePasswordStrength(newPasswordPlain);
  if (passwordIssue) {
    return { success: false, error: passwordIssue };
  }

  const db = getDb();
  const tokenHash = hashOneTimeToken(rawToken.trim());
  const res = await db.execute({
    sql: `SELECT id, user_id, expires_at, used_at FROM auth_tokens
          WHERE token_hash = ? AND token_type = 'PASSWORD_RESET'
          LIMIT 1;`,
    args: [tokenHash],
  });

  const row = res.rows[0];
  if (!row) {
    return { success: false, error: "Token reset kata sandi tidak valid." };
  }
  if (row.used_at) {
    return { success: false, error: "Token reset kata sandi sudah pernah digunakan." };
  }

  const expiresAtMs = Date.parse(String(row.expires_at));
  if (Number.isNaN(expiresAtMs) || Date.now() > expiresAtMs) {
    return { success: false, error: "Token reset kata sandi sudah kedaluwarsa." };
  }

  const userId = String(row.user_id);
  const salt = await bcrypt.genSalt(12);
  const newHash = await bcrypt.hash(newPasswordPlain, salt);

  await db.execute({
    sql: `UPDATE auth_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [String(row.id)],
  });

  await db.execute({
    sql: `UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [newHash, userId],
  });

  // Invalidate all existing sessions across devices
  await revokeAllUserSessions(userId);
  await logAudit(userId, "PASSWORD_RESET_COMPLETED", "users", userId, {});

  return { success: true };
}

export interface ProfileUpdatePayload {
  fullName?: string;
  avatarUrl?: string | null;
  phone?: string;
  location?: string;
  bio?: string;
  educationLevel?: EducationLevel;
  schoolName?: string;
  studyProgram?: string;
  graduationYear?: number | null;
  interests?: string;
  preferredFields?: string;
  initialCareerInterests?: string;
  targetCareerId?: string | null;
  studyGoal?: string;
  careerAspiration?: string;
  shortTermGoal?: string;
  longTermGoal?: string;
  existingSkills?: string;
  projectsSummary?: string;
  experienceSummary?: string;
  certificationsSummary?: string;
  careerStage?: CareerStage | null;
  isPublic?: number;
  institutionCode?: string;
  onboardingStep?: number;
  markOnboardingCompleted?: boolean;
}

export function isValidAvatarUrl(url: string | null | undefined): boolean {
  if (!url || !url.trim()) return true;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

async function persistProfileChanges(
  userId: string,
  data: ProfileUpdatePayload
): Promise<{
  success: boolean;
  user?: SessionUser;
  careerStage?: CareerStage;
  profileCompletion?: number;
  error?: string;
}> {
  const db = getDb();

  if (data.avatarUrl !== undefined && !isValidAvatarUrl(data.avatarUrl)) {
    return { success: false, error: "URL foto profil harus menggunakan http(s):// atau path lokal /." };
  }

  if (
    data.graduationYear !== undefined &&
    data.graduationYear !== null &&
    (data.graduationYear < 1980 || data.graduationYear > 2035)
  ) {
    return { success: false, error: "Tahun kelulusan harus berada di rentang 1980 hingga 2035." };
  }

  // Load current merged record so partial draft updates compute completion accurately
  const currentRes = await db.execute({
    sql: `SELECT u.id, u.email, u.full_name, u.role, u.avatar_url, u.email_verified, u.token_version,
                 p.education_level, p.career_stage, p.career_maturity, p.target_career_id,
                 p.bio, p.phone, p.location, p.school_name, p.study_program, p.graduation_year,
                 p.interests, p.preferred_fields, p.initial_career_interests,
                 p.study_goal, p.career_aspiration, p.short_term_goal, p.long_term_goal,
                 p.existing_skills, p.projects_summary, p.experience_summary, p.certifications_summary,
                 p.is_public, p.onboarding_completed, p.onboarding_step
          FROM users u
          LEFT JOIN profiles p ON u.id = p.id
          WHERE u.id = ?
          LIMIT 1;`,
    args: [userId],
  });

  const existing = currentRes.rows[0];
  if (!existing) {
    return { success: false, error: "Pengguna tidak ditemukan." };
  }

  const nextFullName =
    data.fullName !== undefined && data.fullName.trim()
      ? data.fullName.trim()
      : String(existing.full_name);

  const nextAvatarUrl =
    data.avatarUrl !== undefined
      ? data.avatarUrl?.trim() || null
      : existing.avatar_url
        ? String(existing.avatar_url)
        : null;

  if (data.fullName?.trim() || data.avatarUrl !== undefined) {
    await db.execute({
      sql: `UPDATE users SET full_name = ?, avatar_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
      args: [nextFullName, nextAvatarUrl, userId],
    });
  }

  const nextEducationLevel = (data.educationLevel ||
    String(existing.education_level || "SMA")) as EducationLevel;

  const shouldReclassifyStage =
    data.careerStage !== undefined || data.educationLevel !== undefined;
  let nextCareerStage = (existing.career_stage || "EXPLORE") as CareerStage;
  if (shouldReclassifyStage) {
    const stageRes = await classifyCareerStage({
      educationLevel: nextEducationLevel,
      overrideStage: data.careerStage ?? undefined,
    });
    nextCareerStage = stageRes.careerStage;
  }

  const nextOnboardingCompleted = data.markOnboardingCompleted
    ? 1
    : Number(existing.onboarding_completed ?? 0);

  const nextOnboardingStep =
    data.onboardingStep !== undefined
      ? Math.min(6, Math.max(1, Math.round(data.onboardingStep)))
      : Number(existing.onboarding_step ?? 1);

  const merged = {
    fullName: nextFullName,
    phone: data.phone !== undefined ? data.phone.trim() || null : existing.phone ? String(existing.phone) : null,
    location:
      data.location !== undefined ? data.location.trim() || null : existing.location ? String(existing.location) : null,
    bio: data.bio !== undefined ? data.bio.trim() || null : existing.bio ? String(existing.bio) : null,
    educationLevel: nextEducationLevel,
    schoolName:
      data.schoolName !== undefined
        ? data.schoolName.trim() || null
        : existing.school_name
          ? String(existing.school_name)
          : null,
    studyProgram:
      data.studyProgram !== undefined
        ? data.studyProgram.trim() || null
        : existing.study_program
          ? String(existing.study_program)
          : null,
    graduationYear:
      data.graduationYear !== undefined
        ? data.graduationYear
        : existing.graduation_year !== null && existing.graduation_year !== undefined
          ? Number(existing.graduation_year)
          : null,
    interests:
      data.interests !== undefined
        ? data.interests.trim()
        : String(existing.interests ?? ""),
    preferredFields:
      data.preferredFields !== undefined
        ? data.preferredFields.trim()
        : String(existing.preferred_fields ?? ""),
    initialCareerInterests:
      data.initialCareerInterests !== undefined
        ? data.initialCareerInterests.trim()
        : String(existing.initial_career_interests ?? ""),
    targetCareerId:
      data.targetCareerId !== undefined
        ? data.targetCareerId || null
        : existing.target_career_id
          ? String(existing.target_career_id)
          : null,
    studyGoal:
      data.studyGoal !== undefined
        ? data.studyGoal.trim() || null
        : existing.study_goal
          ? String(existing.study_goal)
          : null,
    careerAspiration:
      data.careerAspiration !== undefined
        ? data.careerAspiration.trim() || null
        : existing.career_aspiration
          ? String(existing.career_aspiration)
          : null,
    shortTermGoal:
      data.shortTermGoal !== undefined
        ? data.shortTermGoal.trim() || null
        : existing.short_term_goal
          ? String(existing.short_term_goal)
          : null,
    longTermGoal:
      data.longTermGoal !== undefined
        ? data.longTermGoal.trim() || null
        : existing.long_term_goal
          ? String(existing.long_term_goal)
          : null,
    existingSkills:
      data.existingSkills !== undefined
        ? data.existingSkills.trim()
        : String(existing.existing_skills ?? ""),
    projectsSummary:
      data.projectsSummary !== undefined
        ? data.projectsSummary.trim() || null
        : existing.projects_summary
          ? String(existing.projects_summary)
          : null,
    experienceSummary:
      data.experienceSummary !== undefined
        ? data.experienceSummary.trim() || null
        : existing.experience_summary
          ? String(existing.experience_summary)
          : null,
    certificationsSummary:
      data.certificationsSummary !== undefined
        ? data.certificationsSummary.trim() || null
        : existing.certifications_summary
          ? String(existing.certifications_summary)
          : null,
    isPublic:
      data.isPublic !== undefined
        ? data.isPublic
          ? 1
          : 0
        : Number(existing.is_public ?? 0),
    onboardingCompleted: nextOnboardingCompleted,
  };

  const profileCompletion = calculateProfileCompletion(merged);

  await db.execute({
    sql: `UPDATE profiles
          SET education_level = ?,
              career_stage = ?,
              target_career_id = ?,
              bio = ?,
              phone = ?,
              location = ?,
              school_name = ?,
              study_program = ?,
              graduation_year = ?,
              interests = ?,
              preferred_fields = ?,
              initial_career_interests = ?,
              study_goal = ?,
              career_aspiration = ?,
              short_term_goal = ?,
              long_term_goal = ?,
              existing_skills = ?,
              projects_summary = ?,
              experience_summary = ?,
              certifications_summary = ?,
              is_public = ?,
              onboarding_completed = ?,
              onboarding_step = ?,
              profile_completion = ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?;`,
    args: [
      merged.educationLevel,
      nextCareerStage,
      merged.targetCareerId,
      merged.bio,
      merged.phone,
      merged.location,
      merged.schoolName,
      merged.studyProgram,
      merged.graduationYear,
      merged.interests,
      merged.preferredFields,
      merged.initialCareerInterests,
      merged.studyGoal,
      merged.careerAspiration,
      merged.shortTermGoal,
      merged.longTermGoal,
      merged.existingSkills,
      merged.projectsSummary,
      merged.experienceSummary,
      merged.certificationsSummary,
      merged.isPublic,
      nextOnboardingCompleted,
      nextOnboardingStep,
      profileCompletion,
      userId,
    ],
  });

  if (data.institutionCode?.trim()) {
    const inst = await db.execute({
      sql: `SELECT id FROM institutions WHERE code = ? LIMIT 1;`,
      args: [data.institutionCode.trim()],
    });
    if (inst.rows.length > 0) {
      await db.execute({
        sql: `INSERT INTO institution_memberships (id, user_id, institution_id, member_role)
              VALUES (?, ?, ?, 'STUDENT')
              ON CONFLICT (user_id, institution_id) DO NOTHING;`,
        args: [`mem-${crypto.randomUUID()}`, userId, String(inst.rows[0].id)],
      });
    }
  }

  // Evaluate evidence-based Career Maturity separately (never auto-inflated from age or education)
  const maturityRes = await recalculateCareerMaturity(userId);

  const activeUser = await setSessionCookie({
    id: String(existing.id),
    email: String(existing.email),
    fullName: nextFullName,
    role: existing.role as SessionUser["role"],
    avatarUrl: nextAvatarUrl,
    educationLevel: merged.educationLevel,
    careerMaturity: maturityRes.careerMaturity,
    emailVerified: Boolean(Number(existing.email_verified ?? 0)),
    onboardingCompleted: Boolean(nextOnboardingCompleted),
    tokenVersion: Number(existing.token_version ?? 0),
  });

  return {
    success: true,
    user: activeUser,
    careerStage: nextCareerStage,
    profileCompletion,
  };
}

export async function saveOnboardingProgress(
  userId: string,
  data: ProfileUpdatePayload,
  complete = false
): Promise<{
  success: boolean;
  user?: SessionUser;
  careerStage?: CareerStage;
  profileCompletion?: number;
  redirectTo?: string;
  error?: string;
}> {
  const res = await persistProfileChanges(userId, {
    ...data,
    markOnboardingCompleted: complete,
    onboardingStep: complete ? 6 : data.onboardingStep,
  });

  if (!res.success || !res.user) {
    return { success: false, error: res.error };
  }

  await logAudit(
    userId,
    complete ? "USER_ONBOARDING_COMPLETED" : "USER_ONBOARDING_SAVED",
    "profiles",
    userId,
    { step: complete ? 6 : data.onboardingStep, careerStage: res.careerStage }
  );

  return {
    success: true,
    user: res.user,
    careerStage: res.careerStage,
    profileCompletion: res.profileCompletion,
    redirectTo: complete ? getPostAuthRedirect(res.user) : undefined,
  };
}

export async function loginOrRegisterWithGoogle(data: {
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  educationLevel?: "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM";
  isVerifiedToken?: boolean;
}): Promise<{
  success: boolean;
  user?: SessionUser;
  token?: string;
  isNewUser?: boolean;
  redirectTo?: string;
  error?: string;
}> {
  const db = getDb();
  const normalizedEmail = data.email.toLowerCase().trim();

  const res = await db.execute({
    sql: `SELECT u.id, u.email, u.full_name, u.role, u.avatar_url, u.email_verified, u.token_version,
                 p.education_level, p.career_maturity, p.onboarding_completed
          FROM users u
          LEFT JOIN profiles p ON u.id = p.id
          WHERE u.email = ?
          LIMIT 1;`,
    args: [normalizedEmail],
  });

  if (res.rows.length > 0) {
    const row = res.rows[0];

    if (!data.isVerifiedToken && (row.role === "PLATFORM_ADMIN" || row.role === "INSTITUTION_ADMIN")) {
      return {
        success: false,
        error:
          "Akun administratif (Admin/Institusi) wajib menggunakan autentikasi kata sandi resmi dan tidak diizinkan melalui Google Sign-In tanpa verifikasi token.",
      };
    }

    if (data.isVerifiedToken) {
      await db.execute({
        sql: `UPDATE users
              SET email_verified = 1,
                  email_verified_at = COALESCE(email_verified_at, CURRENT_TIMESTAMP),
                  avatar_url = COALESCE(avatar_url, ?)
              WHERE id = ?;`,
        args: [data.avatarUrl || null, String(row.id)],
      });
    } else if (data.avatarUrl && !row.avatar_url) {
      await db.execute({
        sql: `UPDATE users SET avatar_url = ? WHERE id = ?;`,
        args: [data.avatarUrl, String(row.id)],
      });
    }

    const activeUser = await setSessionCookie({
      id: String(row.id),
      email: String(row.email),
      fullName: String(row.full_name),
      role: row.role as SessionUser["role"],
      avatarUrl: data.avatarUrl || (row.avatar_url ? String(row.avatar_url) : null),
      educationLevel: row.education_level ? String(row.education_level) : undefined,
      careerMaturity: row.career_maturity ? String(row.career_maturity) : undefined,
      emailVerified: Boolean(Number(row.email_verified ?? 0) || data.isVerifiedToken),
      onboardingCompleted: Boolean(Number(row.onboarding_completed ?? 0)),
      tokenVersion: Number(row.token_version ?? 0),
    });

    await logAudit(activeUser.id, "USER_LOGIN_GOOGLE", "users", activeUser.id, {
      email: activeUser.email,
      provider: "google",
      verified: !!data.isVerifiedToken,
    });

    return {
      success: true,
      user: activeUser,
      token: signSessionToken(activeUser),
      isNewUser: false,
      redirectTo: getPostAuthRedirect(activeUser),
    };
  }

  // New user registered via Google always receives STUDENT role
  const role: SessionUser["role"] = "STUDENT";
  const userId = `usr-g-${crypto.randomUUID()}`;
  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(`google-oauth-${crypto.randomUUID()}`, salt);
  const eduLevel = data.educationLevel || "MAHASISWA";
  const stageResult = await classifyCareerStage({ educationLevel: eduLevel });

  await db.execute({
    sql: `INSERT INTO users (id, email, password_hash, full_name, role, avatar_url, email_verified, email_verified_at, token_version)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0);`,
    args: [
      userId,
      normalizedEmail,
      passwordHash,
      data.fullName.trim(),
      role,
      data.avatarUrl || null,
      data.isVerifiedToken ? 1 : 0,
      data.isVerifiedToken ? new Date().toISOString() : null,
    ],
  });

  await db.execute({
    sql: `INSERT INTO profiles (id, education_level, career_stage, career_maturity, career_maturity_score, bio, onboarding_completed, onboarding_step, profile_completion)
          VALUES (?, ?, ?, 'EXPLORE', 0, ?, 0, 1, 15);`,
    args: [userId, eduLevel, stageResult.careerStage, "Akun terhubung melalui Google Sign-In."],
  });

  await db.execute({
    sql: `INSERT INTO user_consents (id, user_id, consent_type, is_granted) VALUES (?, ?, 'TERMS_OF_SERVICE', 1);`,
    args: [`consent-g-${crypto.randomUUID()}`, userId],
  });

  const activeUser = await setSessionCookie({
    id: userId,
    email: normalizedEmail,
    fullName: data.fullName.trim(),
    role,
    avatarUrl: data.avatarUrl || null,
    educationLevel: eduLevel,
    careerMaturity: "EXPLORE",
    emailVerified: Boolean(data.isVerifiedToken),
    onboardingCompleted: false,
    tokenVersion: 0,
  });

  await logAudit(userId, "USER_REGISTER_GOOGLE", "users", userId, {
    email: normalizedEmail,
    role,
    provider: "google",
  });

  return {
    success: true,
    user: activeUser,
    token: signSessionToken(activeUser),
    isNewUser: true,
    redirectTo: "/onboarding",
  };
}

export async function getUserProfile(userId: string) {
  const db = getDb();

  const userRes = await db.execute({
    sql: `SELECT
            u.id, u.email, u.full_name, u.role, u.avatar_url, u.email_verified, u.created_at,
            p.education_level, p.career_stage, p.career_maturity, p.career_maturity_score,
            p.target_career_id, p.bio, p.phone, p.location,
            p.school_name, p.study_program, p.graduation_year,
            p.interests, p.preferred_fields, p.initial_career_interests,
            p.study_goal, p.career_aspiration, p.short_term_goal, p.long_term_goal,
            p.existing_skills, p.projects_summary, p.experience_summary, p.certifications_summary,
            p.is_public, p.onboarding_completed, p.onboarding_step, p.profile_completion,
            o.title as target_career_title, o.category as target_career_category
          FROM users u
          LEFT JOIN profiles p ON u.id = p.id
          LEFT JOIN occupations o ON p.target_career_id = o.id
          WHERE u.id = ?;`,
    args: [userId],
  });

  const profile = userRes.rows[0];
  if (!profile) return null;

  const instRes = await db.execute({
    sql: `SELECT im.student_id_number, im.member_role, im.joined_at, i.name as institution_name, i.code as institution_code, i.type as institution_type
          FROM institution_memberships im
          JOIN institutions i ON im.institution_id = i.id
          WHERE im.user_id = ?;`,
    args: [userId],
  });

  const auditRes = await db.execute({
    sql: `SELECT action, resource, created_at
          FROM audit_logs
          WHERE user_id = ?
          ORDER BY created_at DESC
          LIMIT 5;`,
    args: [userId],
  });

  return {
    ...profile,
    institution: instRes.rows[0] || null,
    recentActivity: auditRes.rows,
  };
}

export async function updateUserProfile(
  userId: string,
  data: ProfileUpdatePayload
): Promise<{ success: boolean; error?: string }> {
  const res = await persistProfileChanges(userId, data);
  if (!res.success) {
    return { success: false, error: res.error };
  }

  await logAudit(userId, "UPDATE_PROFILE", "profiles", userId, {
    updated: Object.keys(data),
    careerStage: res.careerStage,
    profileCompletion: res.profileCompletion,
  });
  return { success: true };
}

export async function changeUserPassword(
  userId: string,
  oldPasswordPlain: string,
  newPasswordPlain: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();

  const passwordIssue = validatePasswordStrength(newPasswordPlain);
  if (passwordIssue) {
    return { success: false, error: passwordIssue };
  }

  const res = await db.execute({
    sql: `SELECT u.id, u.email, u.password_hash, u.full_name, u.role, u.avatar_url, u.email_verified,
                 p.education_level, p.career_maturity, p.onboarding_completed
          FROM users u
          LEFT JOIN profiles p ON u.id = p.id
          WHERE u.id = ?
          LIMIT 1;`,
    args: [userId],
  });

  const row = res.rows[0];
  if (!row) {
    return { success: false, error: "Pengguna tidak ditemukan." };
  }

  const isMatch = await bcrypt.compare(oldPasswordPlain, String(row.password_hash));
  if (!isMatch) {
    return { success: false, error: "Kata sandi lama yang Anda masukkan tidak sesuai." };
  }

  const salt = await bcrypt.genSalt(12);
  const newHash = await bcrypt.hash(newPasswordPlain, salt);

  await db.execute({
    sql: `UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [newHash, userId],
  });

  await revokeAllUserSessions(userId);
  await setSessionCookie({
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    role: row.role as SessionUser["role"],
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    educationLevel: row.education_level ? String(row.education_level) : undefined,
    careerMaturity: row.career_maturity ? String(row.career_maturity) : undefined,
    emailVerified: Boolean(Number(row.email_verified ?? 0)),
    onboardingCompleted: Boolean(Number(row.onboarding_completed ?? 0)),
  });

  await logAudit(userId, "CHANGE_PASSWORD", "users", userId, {});
  return { success: true };
}

export async function logoutUser(): Promise<void> {
  const revokedUserId = await clearSessionCookie();
  if (revokedUserId) {
    await logAudit(revokedUserId, "USER_LOGOUT", "users", revokedUserId, {});
  }
}
