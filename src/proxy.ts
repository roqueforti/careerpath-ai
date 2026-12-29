import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { verifySessionTokenEdge } from "@/lib/auth/edge-jwt";
import {
  applySecurityHeaders,
  buildStrictDocumentCsp,
  generateCspNonce,
} from "@/lib/security/csp";

const PUBLIC_API_PREFIXES = [
  "/api/system/status",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/me",
  "/api/auth/google",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/verify-email",
];

const PROTECTED_PAGE_PREFIXES = [
  "/dashboard",
  "/onboarding",
  "/profile",
  "/assessments",
  "/assessment-results",
  "/career-map",
  "/development-plans",
  "/portfolio",
  "/opportunities",
  "/input",
  "/output",
  "/ai-mentor",
  "/mentoring",
  "/institution",
  "/admin",
];

const SENSITIVE_PUBLIC_PAGES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/auth-error",
];

function isSensitivePublicPath(pathname: string): boolean {
  return SENSITIVE_PUBLIC_PAGES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isDev = process.env.NODE_ENV === "development";
  const nonce = generateCspNonce();

  const authHeader = request.headers.get("authorization") || "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value || bearerToken || undefined;
  const payload = token ? await verifySessionTokenEdge(token) : null;

  // 1. Protect private API routes & attach strict API security headers
  if (pathname.startsWith("/api/")) {
    const isHtmlCallback = pathname === "/api/auth/google/callback";
    const isPublicApi = PUBLIC_API_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (!isPublicApi && !payload) {
      const res = NextResponse.json(
        {
          success: false,
          code: "UNAUTHORIZED",
          error: "Sesi autentikasi diperlukan untuk mengakses endpoint ini.",
        },
        { status: 401 }
      );
      applySecurityHeaders(res.headers, { isApi: true, isDev, isPrivate: true });
      return res;
    }

    if (pathname.startsWith("/api/admin/") && payload && payload.role !== "PLATFORM_ADMIN") {
      const res = NextResponse.json(
        {
          success: false,
          code: "FORBIDDEN",
          error: "Akses ditolak: Hanya administrator platform yang diizinkan.",
        },
        { status: 403 }
      );
      applySecurityHeaders(res.headers, { isApi: true, isDev, isPrivate: true });
      return res;
    }

    if (
      pathname.startsWith("/api/institution/") &&
      payload &&
      payload.role !== "INSTITUTION_ADMIN" &&
      payload.role !== "PLATFORM_ADMIN"
    ) {
      const res = NextResponse.json(
        {
          success: false,
          code: "FORBIDDEN",
          error: "Akses ditolak: Hanya pengelola institusi yang diizinkan.",
        },
        { status: 403 }
      );
      applySecurityHeaders(res.headers, { isApi: true, isDev, isPrivate: true });
      return res;
    }

    const requestHeaders = new Headers(request.headers);
    if (isHtmlCallback) {
      requestHeaders.set("x-nonce", nonce);
    }

    const res = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    applySecurityHeaders(res.headers, {
      isApi: !isHtmlCallback,
      nonce: isHtmlCallback ? nonce : undefined,
      isDev,
      isPrivate: !isPublicApi || pathname.startsWith("/api/auth/"),
    });
    return res;
  }

  // Prepare per-request CSP + nonce headers for App Router SSR
  const documentCsp = buildStrictDocumentCsp(nonce, isDev);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", documentCsp);

  // 2. Protect authenticated application pages
  const requiresAuth = PROTECTED_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isPrivatePage = requiresAuth || isSensitivePublicPath(pathname);

  if (!requiresAuth) {
    const res = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    applySecurityHeaders(res.headers, {
      nonce,
      isDev,
      isPrivate: isPrivatePage,
    });
    return res;
  }

  if (!payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", token ? "session_expired" : "unauthorized");
    loginUrl.searchParams.set("next", pathname);
    const res = NextResponse.redirect(loginUrl);
    applySecurityHeaders(res.headers, { nonce, isDev, isPrivate: true });
    return res;
  }

  // Redirect new users who have not finished onboarding
  if (payload.onboardingCompleted === false && pathname === "/dashboard") {
    const res = NextResponse.redirect(new URL("/onboarding", request.url));
    applySecurityHeaders(res.headers, { nonce, isDev, isPrivate: true });
    return res;
  }

  // Role-based access checks on governance portals
  if (pathname.startsWith("/admin") && payload.role !== "PLATFORM_ADMIN") {
    const res = NextResponse.redirect(new URL("/auth-error?reason=forbidden", request.url));
    applySecurityHeaders(res.headers, { nonce, isDev, isPrivate: true });
    return res;
  }

  if (
    pathname.startsWith("/institution") &&
    payload.role !== "INSTITUTION_ADMIN" &&
    payload.role !== "PLATFORM_ADMIN"
  ) {
    const res = NextResponse.redirect(new URL("/auth-error?reason=forbidden", request.url));
    applySecurityHeaders(res.headers, { nonce, isDev, isPrivate: true });
    return res;
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  applySecurityHeaders(response.headers, {
    nonce,
    isDev,
    isPrivate: true,
  });
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)",
  ],
};
