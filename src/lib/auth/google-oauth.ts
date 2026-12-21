import crypto from "crypto";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "./jwt-secret";

export const GOOGLE_OAUTH_COOKIE_NAME = "careerpath_google_oauth";
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export interface GoogleOAuthPendingState {
  state: string;
  codeVerifier: string;
  next?: string;
  source: "login" | "register";
  educationLevel: string;
  platform: "web" | "mobile";
  popup?: boolean;
  iat: number;
}

export interface VerifiedGoogleIdentity {
  email: string;
  fullName: string;
  avatarUrl: string | null;
  subject: string;
}

export function getGoogleClientId(): string {
  return (
    process.env.GOOGLE_CLIENT_ID?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ||
    ""
  );
}

export function getGoogleClientSecret(): string {
  return process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
}

export function getAllowedGoogleAudiences(): string[] {
  const raw = [
    getGoogleClientId(),
    ...(process.env.GOOGLE_MOBILE_CLIENT_IDS?.split(",") || []),
    process.env.GOOGLE_ANDROID_CLIENT_ID?.trim() || "",
  ];
  return Array.from(new Set(raw.map((v) => v.trim()).filter(Boolean)));
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(getGoogleClientId() && getGoogleClientSecret());
}

export function sanitizeInternalNextPath(nextPath?: string | null): string | undefined {
  if (!nextPath) return undefined;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/api/")) {
    return undefined;
  }
  return trimmed;
}

export function resolvePublicOrigin(request: Request): string {
  const explicitUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicitUrl) {
    try {
      return new URL(explicitUrl).origin;
    } catch {
      // Fall back to forwarded headers if NEXT_PUBLIC_APP_URL is malformed
    }
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

export function resolveGoogleRedirectUri(request: Request): string {
  const explicitRedirect = process.env.GOOGLE_REDIRECT_URI?.trim();
  if (explicitRedirect) return explicitRedirect;
  return `${resolvePublicOrigin(request)}/api/auth/google/callback`;
}

export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

export function signOAuthPendingCookie(payload: GoogleOAuthPendingState): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: Math.floor(OAUTH_STATE_TTL_MS / 1000),
  });
}

export function verifyOAuthPendingCookie(token: string): GoogleOAuthPendingState | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    }) as GoogleOAuthPendingState;
    if (!decoded?.state || !decoded?.codeVerifier) return null;
    if (Date.now() - Number(decoded.iat || 0) > OAUTH_STATE_TTL_MS) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function createMobileHandoffCode(sessionToken: string, redirectTo: string): string {
  return jwt.sign(
    {
      purpose: "mobile_google_handoff",
      sessionToken,
      redirectTo,
      jti: crypto.randomUUID(),
    },
    getJwtSecret(),
    { algorithm: "HS256", expiresIn: 120 }
  );
}

export function verifyMobileHandoffCode(
  handoffCode: string
): { sessionToken: string; redirectTo: string } | null {
  try {
    const decoded = jwt.verify(handoffCode, getJwtSecret(), {
      algorithms: ["HS256"],
    }) as { purpose?: string; sessionToken?: string; redirectTo?: string };
    if (decoded.purpose !== "mobile_google_handoff" || !decoded.sessionToken) {
      return null;
    }
    return {
      sessionToken: decoded.sessionToken,
      redirectTo: decoded.redirectTo || "/dashboard",
    };
  } catch {
    return null;
  }
}

export async function verifyGoogleIdToken(
  idToken: string
): Promise<{ valid: true; identity: VerifiedGoogleIdentity } | { valid: false; reason: string }> {
  if (!idToken || idToken.trim().length < 20) {
    return { valid: false, reason: "Google ID token tidak valid." };
  }

  const verifyRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken.trim())}`,
    { signal: AbortSignal.timeout(8000), cache: "no-store" }
  );

  if (!verifyRes.ok) {
    return { valid: false, reason: "Token Google ditolak atau sudah kedaluwarsa." };
  }

  const tokenData = (await verifyRes.json()) as {
    email?: string;
    email_verified?: string | boolean;
    name?: string;
    picture?: string;
    aud?: string;
    sub?: string;
  };

  if (
    !tokenData.email ||
    (tokenData.email_verified !== true && tokenData.email_verified !== "true")
  ) {
    return { valid: false, reason: "Email Google belum terverifikasi oleh Google." };
  }

  const allowedAudiences = getAllowedGoogleAudiences();
  if (allowedAudiences.length > 0 && (!tokenData.aud || !allowedAudiences.includes(tokenData.aud))) {
    return { valid: false, reason: "Audience Google Client ID tidak cocok dengan konfigurasi server." };
  }

  return {
    valid: true,
    identity: {
      email: tokenData.email.toLowerCase().trim(),
      fullName: tokenData.name?.trim() || tokenData.email.split("@")[0],
      avatarUrl: tokenData.picture || null,
      subject: tokenData.sub || tokenData.email,
    },
  };
}
