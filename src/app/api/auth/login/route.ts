import { NextResponse } from "next/server";
import { isValidEmail, loginUser } from "@/lib/services/auth.service";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  recordRateLimitAttempt,
} from "@/lib/services/rate-limit.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(request);
    const rateKey = `login:${clientIp}:${email}`;
    const rateCheck = await checkRateLimit(rateKey, 5, 15 * 60 * 1000);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          retryAfterSeconds: rateCheck.retryAfterSeconds,
          error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(rateCheck.retryAfterSeconds / 60)} menit.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const result = await loginUser(email, password);
    if (!result.success) {
      const updatedRate = await recordRateLimitAttempt(rateKey, 5, 15 * 60 * 1000);
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_CREDENTIALS",
          remainingAttempts: updatedRate.remainingAttempts,
          error: result.error || "Email atau kata sandi tidak valid.",
        },
        { status: 401 }
      );
    }

    await clearRateLimit(rateKey);
    const isMobileClient = request.headers.get("x-client-platform")?.toLowerCase() === "mobile";
    return NextResponse.json({
      success: true,
      user: result.user,
      ...(isMobileClient && result.token ? { token: result.token } : {}),
      onboardingCompleted: Boolean(result.user?.onboardingCompleted),
      redirectTo: result.redirectTo || "/dashboard",
    });
  } catch (err) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}
