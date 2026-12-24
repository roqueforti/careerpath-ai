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

function buildMobileDeepLinkHtml(deepLinkUrl: string, errorMessage?: string): NextResponse {
  const safeJsonUrl = JSON.stringify(deepLinkUrl);
  const safeHref = deepLinkUrl
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safeSubtext = errorMessage
    ? "Autentikasi belum selesai. Ketuk tombol di bawah untuk kembali ke aplikasi Kutub."
    : "Autentikasi Google berhasil. Mengarahkan Anda kembali ke aplikasi Kutub…";

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kembali ke Kutub</title>
  <style>
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#F8FAFC; color:#172033; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
    .box { max-width:360px; width:100%; text-align:center; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:20px; padding:28px 24px; box-shadow:0 4px 20px rgba(23,32,51,0.06); }
    h1 { font-size:20px; font-weight:700; margin:0 0 8px; color:#172033; }
    p { font-size:13px; color:#64748B; line-height:1.5; margin:0 0 22px; }
    a.btn { display:inline-block; width:100%; box-sizing:border-box; padding:13px 20px; border-radius:12px; background:#2563EB; color:#FFFFFF; font-size:13px; font-weight:600; text-decoration:none; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Kutub</h1>
    <p>${safeSubtext}</p>
    <a class="btn" href="${safeHref}">Buka Aplikasi Kutub</a>
  </div>
  <script>
    (function () {
      var target = ${safeJsonUrl};
      window.location.replace(target);
      setTimeout(function () { window.location.href = target; }, 350);
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

function buildWebPopupResultHtml(
  result:
    | { ok: true; redirectTo: string }
    | { ok: false; errorCode: string; fallbackUrl: string }
): NextResponse {
  const payload = result.ok
    ? { type: "careerpath:google-oauth", ok: true, redirectTo: result.redirectTo }
    : {
        type: "careerpath:google-oauth",
        ok: false,
        error: result.errorCode,
        fallbackUrl: result.fallbackUrl,
      };
  const safeJsonPayload = JSON.stringify(payload);
  const titleText = result.ok ? "Autentikasi Google Berhasil" : "Autentikasi Google Belum Selesai";
  const subText = result.ok
    ? "Menutup jendela pop-up dan masuk ke akun Kutub Anda…"
    : "Mengembalikan hasil ke halaman login…";
  const fallbackTarget = result.ok ? result.redirectTo : result.fallbackUrl;
  const safeHref = fallbackTarget
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${titleText}</title>
  <style>
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#F8FAFC; color:#172033; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
    .box { max-width:340px; width:100%; text-align:center; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:20px; padding:28px 24px; box-shadow:0 4px 20px rgba(23,32,51,0.06); }
    h1 { font-size:18px; font-weight:700; margin:0 0 8px; color:#172033; }
    p { font-size:13px; color:#64748B; line-height:1.5; margin:0 0 20px; }
    a.btn { display:inline-block; padding:11px 18px; border-radius:12px; background:#2563EB; color:#FFFFFF; font-size:13px; font-weight:600; text-decoration:none; }
  </style>
</head>
<body>
  <div class="box">
    <h1>${titleText}</h1>
    <p>${subText}</p>
    <a class="btn" href="${safeHref}">Lanjutkan</a>
  </div>
  <script>
    (function () {
      var data = ${safeJsonPayload};
      try {
        if (typeof BroadcastChannel !== "undefined") {
          var channel = new BroadcastChannel("careerpath-google-oauth");
          channel.postMessage(data);
          channel.close();
        }
      } catch (e) {}
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(data, window.location.origin);
        }
      } catch (e) {}
      try {
        window.close();
      } catch (e) {}
      setTimeout(function () {
        if (!window.closed && !window.opener) {
          window.location.replace(data.ok ? data.redirectTo : data.fallbackUrl);
        }
      }, 450);
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

function buildErrorRedirect(
  origin: string,
  source: "login" | "register",
  platform: "web" | "mobile",
  errorCode: string,
  nextPath?: string,
  popup = false
) {
  if (platform === "mobile") {
    return buildMobileDeepLinkHtml(
      `careerpath://auth/callback?error=${encodeURIComponent(errorCode)}`,
      errorCode
    );
  }
  const url = new URL(`/${source}`, origin);
  url.searchParams.set("error", errorCode);
  if (nextPath) url.searchParams.set("next", nextPath);
  if (popup) {
    return buildWebPopupResultHtml({
      ok: false,
      errorCode,
      fallbackUrl: url.toString(),
    });
  }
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
  const isPopup = Boolean(pending?.popup);
  const nextPath = sanitizeInternalNextPath(pending?.next);

  if (oauthError) {
    const mapped = oauthError === "access_denied" ? "google_cancelled" : "google_failed";
    return clearOAuthCookie(buildErrorRedirect(origin, source, platform, mapped, nextPath, isPopup));
  }

  if (!pending || !code || !state || state !== pending.state) {
    return clearOAuthCookie(
      buildErrorRedirect(origin, source, platform, "google_state_invalid", nextPath, isPopup)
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
        buildErrorRedirect(
          origin,
          source,
          platform,
          "google_token_exchange_failed",
          nextPath,
          isPopup
        )
      );
    }

    const tokenJson = (await tokenRes.json()) as { id_token?: string };
    if (!tokenJson.id_token) {
      return clearOAuthCookie(
        buildErrorRedirect(origin, source, platform, "google_missing_id_token", nextPath, isPopup)
      );
    }

    const verified = await verifyGoogleIdToken(tokenJson.id_token);
    if (!verified.valid) {
      return clearOAuthCookie(
        buildErrorRedirect(origin, source, platform, "google_token_unverified", nextPath, isPopup)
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
        buildErrorRedirect(origin, source, platform, "google_account_rejected", nextPath, isPopup)
      );
    }

    const destination =
      authResult.user.onboardingCompleted === false
        ? "/onboarding"
        : nextPath || authResult.redirectTo || "/dashboard";

    if (platform === "mobile" && authResult.token) {
      const handoff = createMobileHandoffCode(authResult.token, destination);
      return clearOAuthCookie(
        buildMobileDeepLinkHtml(
          `careerpath://auth/callback?code=${encodeURIComponent(handoff)}&redirectTo=${encodeURIComponent(destination)}`
        )
      );
    }

    if (isPopup) {
      return clearOAuthCookie(buildWebPopupResultHtml({ ok: true, redirectTo: destination }));
    }

    const finalRedirect = new URL(destination, origin);
    return clearOAuthCookie(NextResponse.redirect(finalRedirect.toString()));
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return clearOAuthCookie(
      buildErrorRedirect(origin, source, platform, "google_failed", nextPath, isPopup)
    );
  }
}
