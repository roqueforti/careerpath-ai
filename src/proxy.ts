import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { verifySessionTokenEdge } from "@/lib/auth/edge-jwt";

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

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authHeader = request.headers.get("authorization") || "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value || bearerToken || undefined;
  const payload = token ? await verifySessionTokenEdge(token) : null;

  // 1. Protect private API routes
  if (pathname.startsWith("/api/")) {
    const isPublicApi = PUBLIC_API_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (!isPublicApi && !payload) {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHORIZED",
          error: "Sesi autentikasi diperlukan untuk mengakses endpoint ini.",
        },
        { status: 401 }
      );
    }

    if (pathname.startsWith("/api/admin/") && payload && payload.role !== "PLATFORM_ADMIN") {
      return NextResponse.json(
        {
          success: false,
          code: "FORBIDDEN",
          error: "Akses ditolak: Hanya administrator platform yang diizinkan.",
        },
        { status: 403 }
      );
    }

    if (
      pathname.startsWith("/api/institution/") &&
      payload &&
      payload.role !== "INSTITUTION_ADMIN" &&
      payload.role !== "PLATFORM_ADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          code: "FORBIDDEN",
          error: "Akses ditolak: Hanya pengelola institusi yang diizinkan.",
        },
        { status: 403 }
      );
    }

    return NextResponse.next();
  }

  // 2. Protect authenticated application pages
  const requiresAuth = PROTECTED_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!requiresAuth) {
    return NextResponse.next();
  }

  if (!payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", token ? "session_expired" : "unauthorized");
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect new users who have not finished onboarding
  if (payload.onboardingCompleted === false && pathname === "/dashboard") {
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  // Role-based access checks on governance portals
  if (pathname.startsWith("/admin") && payload.role !== "PLATFORM_ADMIN") {
    return NextResponse.redirect(new URL("/auth-error?reason=forbidden", request.url));
  }

  if (
    pathname.startsWith("/institution") &&
    payload.role !== "INSTITUTION_ADMIN" &&
    payload.role !== "PLATFORM_ADMIN"
  ) {
    return NextResponse.redirect(new URL("/auth-error?reason=forbidden", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store, private, must-revalidate");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)",
  ],
};
