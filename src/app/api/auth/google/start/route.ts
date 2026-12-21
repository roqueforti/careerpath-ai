import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  generatePkcePair,
  getGoogleClientId,
  GOOGLE_OAUTH_COOKIE_NAME,
  isGoogleOAuthConfigured,
  resolveGoogleRedirectUri,
  resolvePublicOrigin,
  sanitizeInternalNextPath,
  signOAuthPendingCookie,
} from "@/lib/auth/google-oauth";

const ALLOWED_EDU_LEVELS = new Set([
  "SMP",
  "SMA",
  "SMK",
  "MA",
  "MAHASISWA",
  "MAHASISWA_AKHIR",
  "UMUM",
]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const source = url.searchParams.get("source") === "register" ? "register" : "login";
  const platform = url.searchParams.get("platform") === "mobile" ? "mobile" : "web";
  const popup = platform === "web" && url.searchParams.get("display") === "popup";
  const nextPath = sanitizeInternalNextPath(url.searchParams.get("next"));
  const rawEdu = (url.searchParams.get("educationLevel") || "MAHASISWA").toUpperCase();
  const educationLevel = ALLOWED_EDU_LEVELS.has(rawEdu) ? rawEdu : "MAHASISWA";

  const origin = resolvePublicOrigin(request);

  if (!isGoogleOAuthConfigured()) {
    if (platform === "mobile") {
      return NextResponse.redirect("careerpath://auth/callback?error=google_not_configured");
    }
    const target = new URL(`/${source}`, origin);
    target.searchParams.set("error", "google_not_configured");
    if (nextPath) target.searchParams.set("next", nextPath);
    return NextResponse.redirect(target.toString());
  }

  const state = crypto.randomBytes(24).toString("base64url");
  const { codeVerifier, codeChallenge } = generatePkcePair();
  const redirectUri = resolveGoogleRedirectUri(request);

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", getGoogleClientId());
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("prompt", "select_account");

  const pendingCookieToken = signOAuthPendingCookie({
    state,
    codeVerifier,
    next: nextPath,
    source,
    educationLevel,
    platform,
    popup,
    iat: Date.now(),
  });

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set({
    name: GOOGLE_OAUTH_COOKIE_NAME,
    value: pendingCookieToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/google",
    maxAge: 600,
  });

  return response;
}
