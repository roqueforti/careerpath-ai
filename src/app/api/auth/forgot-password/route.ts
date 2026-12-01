import { NextResponse } from "next/server";
import { isValidEmail, requestPasswordReset } from "@/lib/services/auth.service";
import { checkRateLimit, getClientIp, recordRateLimitAttempt } from "@/lib/services/rate-limit.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Masukkan alamat email yang valid." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(request);
    const rateKey = `forgot:${clientIp}:${email}`;
    const rateCheck = await checkRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          error: `Terlalu banyak permintaan reset kata sandi. Silakan coba lagi dalam ${Math.ceil(rateCheck.retryAfterSeconds / 60)} menit.`,
        },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    await recordRateLimitAttempt(rateKey, 5, 15 * 60 * 1000);
    const result = await requestPasswordReset(email);

    return NextResponse.json({
      success: true,
      message:
        "Jika alamat email terdaftar di CareerPath, tautan reset kata sandi telah diproses.",
      emailSent: result.emailSent,
      emailDeliveryConfigured: result.emailDeliveryConfigured,
      ...(result.devResetUrl ? { devResetUrl: result.devResetUrl } : {}),
    });
  } catch (err) {
    console.error("Forgot password API error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memproses permintaan reset kata sandi." },
      { status: 500 }
    );
  }
}
