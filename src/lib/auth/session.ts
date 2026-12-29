import crypto from "crypto";
import jwt from "jsonwebtoken";
import { cookies, headers } from "next/headers";
import { getDb } from "@/lib/db/client";
import { getJwtSecret } from "./jwt-secret";

export const SESSION_COOKIE_NAME = "careerpath_session";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: "STUDENT" | "MENTOR" | "INSTITUTION_ADMIN" | "PLATFORM_ADMIN";
  avatarUrl?: string | null;
  educationLevel?: string;
  careerMaturity?: string;
  emailVerified?: boolean;
  onboardingCompleted?: boolean;
  sessionId?: string;
  tokenVersion?: number;
}

export function signSessionToken(user: SessionUser): string {
  // Minimize PII in the JWT payload; server resolves email/fullName from DB via getCurrentUser()
  const minimalClaims = {
    id: user.id,
    role: user.role,
    educationLevel: user.educationLevel,
    careerMaturity: user.careerMaturity,
    emailVerified: user.emailVerified,
    onboardingCompleted: user.onboardingCompleted,
    sessionId: user.sessionId,
    tokenVersion: user.tokenVersion,
  };
  return jwt.sign(minimalClaims, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: SESSION_MAX_AGE_SECONDS,
  });
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    }) as SessionUser;
  } catch {
    return null;
  }
}

export async function resolveRequestToken(): Promise<string | undefined> {
  try {
    const hdrs = await headers();
    const authHeader = hdrs.get("authorization") || hdrs.get("Authorization") || "";
    if (authHeader.toLowerCase().startsWith("bearer ")) {
      const bearer = authHeader.slice(7).trim();
      if (bearer) return bearer;
    }
  } catch {
    // headers() may be unavailable outside request context
  }

  try {
    const cookieStore = await cookies();
    return cookieStore.get(SESSION_COOKIE_NAME)?.value;
  } catch {
    return undefined;
  }
}

/**
 * Resolves the currently authenticated user by validating BOTH the signed JWT
 * (from Authorization Bearer header or HTTP-only session cookie)
 * and the persistent server-side session record + user token_version.
 * This prevents session reuse after logout or password resets.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = await resolveRequestToken();
  if (!token) return null;

  const decoded = verifySessionToken(token);
  if (!decoded?.id || !decoded.sessionId) {
    return null;
  }

  try {
    const db = getDb();
    const res = await db.execute({
      sql: `SELECT
              s.id as session_id,
              s.expires_at as session_expires_at,
              s.revoked_at as session_revoked_at,
              s.token_version as session_token_version,
              u.id,
              u.email,
              u.full_name,
              u.role,
              u.avatar_url,
              u.email_verified,
              u.token_version as user_token_version,
              p.education_level,
              p.career_maturity,
              p.onboarding_completed
            FROM auth_sessions s
            JOIN users u ON s.user_id = u.id
            LEFT JOIN profiles p ON u.id = p.id
            WHERE s.id = ? AND u.id = ?
            LIMIT 1;`,
      args: [decoded.sessionId, decoded.id],
    });

    const row = res.rows[0];
    if (!row) return null;
    if (row.session_revoked_at) return null;

    const expiresAtMs = Date.parse(String(row.session_expires_at));
    if (!Number.isNaN(expiresAtMs) && Date.now() >= expiresAtMs) {
      return null;
    }

    const userTokenVersion = Number(row.user_token_version ?? 0);
    const sessionTokenVersion = Number(row.session_token_version ?? 0);
    if (userTokenVersion !== sessionTokenVersion) {
      return null;
    }

    return {
      id: String(row.id),
      email: String(row.email),
      fullName: String(row.full_name),
      role: row.role as SessionUser["role"],
      avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
      educationLevel: row.education_level ? String(row.education_level) : undefined,
      careerMaturity: row.career_maturity ? String(row.career_maturity) : undefined,
      emailVerified: Boolean(Number(row.email_verified ?? 0)),
      onboardingCompleted: Boolean(Number(row.onboarding_completed ?? 0)),
      sessionId: String(row.session_id),
      tokenVersion: userTokenVersion,
    };
  } catch (err) {
    console.error("getCurrentUser session lookup error:", err);
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<SessionUser> {
  const db = getDb();
  const sessionId = `sess-${crypto.randomUUID()}`;
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();

  let userAgent: string | null = null;
  let ipAddress: string | null = null;
  try {
    const hdrs = await headers();
    userAgent = hdrs.get("user-agent")?.slice(0, 255) || null;
    ipAddress = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || null;
  } catch {
    // headers() may be unavailable outside request context
  }

  const userVersionRow = await db.execute({
    sql: `SELECT token_version FROM users WHERE id = ? LIMIT 1;`,
    args: [user.id],
  });
  const tokenVersion = Number(userVersionRow.rows[0]?.token_version ?? user.tokenVersion ?? 0);

  await db.execute({
    sql: `INSERT INTO auth_sessions (id, user_id, token_version, user_agent, ip_address, expires_at)
          VALUES (?, ?, ?, ?, ?, ?);`,
    args: [sessionId, user.id, tokenVersion, userAgent, ipAddress, expiresAt],
  });

  const sessionPayload: SessionUser = {
    ...user,
    sessionId,
    tokenVersion,
  };

  const token = signSessionToken(sessionPayload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return sessionPayload;
}

export async function clearSessionCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = await resolveRequestToken();
  let revokedUserId: string | null = null;

  if (token) {
    const decoded = verifySessionToken(token);
    if (decoded?.sessionId) {
      revokedUserId = decoded.id;
      try {
        const db = getDb();
        await db.execute({
          sql: `UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE id = ? AND revoked_at IS NULL;`,
          args: [decoded.sessionId],
        });
      } catch (err) {
        console.error("Failed to revoke auth session:", err);
      }
    }
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return revokedUserId;
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  const db = getDb();
  await db.execute({
    sql: `UPDATE users SET token_version = COALESCE(token_version, 0) + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?;`,
    args: [userId],
  });
  await db.execute({
    sql: `UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND revoked_at IS NULL;`,
    args: [userId],
  });
}
