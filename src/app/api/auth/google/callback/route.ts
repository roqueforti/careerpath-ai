import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createMobileHandoffCode,
  getGoogleClientId,
  getGoogleClientSecret,
  GOOGLE_OAUTH_COOKIE_NAME,
  resolveGoogleRedirectUri,
  resolvePublicOrigin,
  sanitizeInternalNextPath,
  verifyGoogleIdToken,
  verifyOAuthPendingCookie,
} from "@/lib/auth/google-oauth";
import { loginOrRegisterWithGoogle } from "@/lib/services/auth.service";

function clearOAuthCookie(response: NextResponse) {
  response.cookies.set({
    name: GOOGLE_OAUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/google",
    maxAge: 0,
  });
  return response;
}

function buildErrorRedirect(
  origin: string,
  source: "login" | "register",
  platform: "web" | "mobile",
  errorCode: string,
  nextPath?: string
) {
  if (platform === "mobile") {
    return NextResponse.redirect(
      `careerpath://auth/callback?error=${encodeURIComponent(errorCode)}`
    );
  }
  const url = new URL(`/${source}`, origin);
  url.searchParams.set("error", errorCode);
  if (nextPath) url.searchParams.set("next", nextPath);
  return NextResponse.redirect(url.toString());
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = resolvePublicOrigin(request);
  const oauthError = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const cookieStore = await cookies();
  const pendingRaw = cookieStore.get(GOOGLE_OAUTH_COOKIE_NAME)?.value;
  const pending = pendingRaw ? verifyOAuthPendingCookie(pendingRaw) : null;

  const source = pending?.source || "login";
  const platform = pending?.platform || "web";
  const nextPath = sanitizeInternalNextPath(pending?.next);

  if (oauthError) {
    const mapped = oauthError === "access_denied" ? "google_cancelled" : "google_failed";
    return clearOAuthCookie(buildErrorRedirect(origin, source, platform, mapped, nextPath));
  }

  if (!pending || !code || !state || state !== pending.state) {
    return clearOAuthCookie(
      buildErrorRedirect(origin, source, platform, "google_state_invalid", nextPath)
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: getGoogleClientId(),
        client_secret: getGoogleClientSecret(),
        redirect_uri: resolveGoogleRedirectUri(request),
        code_verifier: pending.codeVerifier,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      return clearOAuthCookie(
        buildErrorRedirect(origin, source, platform, "google_token_exchange_failed", nextPath)
      );
    }

    const tokenJson = (await tokenRes.json()) as { id_token?: string };
    if (!tokenJson.id_token) {
      return clearOAuthCookie(
        buildErrorRedirect(origin, source, platform, "google_missing_id_token", nextPath)
      );
    }

    const verified = await verifyGoogleIdToken(tokenJson.id_token);
    if (!verified.valid) {
      return clearOAuthCookie(
        buildErrorRedirect(origin, source, platform, "google_token_unverified", nextPath)
      );
    }

    const authResult = await loginOrRegisterWithGoogle({
      email: verified.identity.email,
      fullName: verified.identity.fullName,
      avatarUrl: verified.identity.avatarUrl,
      educationLevel: pending.educationLevel as
        | "SMP"
        | "SMA"
        | "SMK"
        | "MA"
        | "MAHASISWA"
        | "MAHASISWA_AKHIR"
        | "UMUM",
      isVerifiedToken: true,
    });

    if (!authResult.success || !authResult.user) {
      return clearOAuthCookie(
        buildErrorRedirect(origin, source, platform, "google_account_rejected", nextPath)
      );
    }

    const destination =
      authResult.user.onboardingCompleted === false
        ? "/onboarding"
        : nextPath || authResult.redirectTo || "/dashboard";

    if (platform === "mobile" && authResult.token) {
      const handoff = createMobileHandoffCode(authResult.token, destination);
      return clearOAuthCookie(
        NextResponse.redirect(
          `careerpath://auth/callback?code=${encodeURIComponent(handoff)}&redirectTo=${encodeURIComponent(destination)}`
        )
      );
    }

    const finalRedirect = new URL(destination, origin);
    return clearOAuthCookie(NextResponse.redirect(finalRedirect.toString()));
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return clearOAuthCookie(
      buildErrorRedirect(origin, source, platform, "google_failed", nextPath)
    );
  }
}
