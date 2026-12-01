import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { issueEmailVerification } from "@/lib/services/auth.service";
import { checkRateLimit, getClientIp, recordRateLimitAttempt } from "@/lib/services/rate-limit.service";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan masuk terlebih dahulu untuk mengirim ulang verifikasi." },
        { status: 401 }
      );
    }

    const clientIp = getClientIp(request);
    const rateKey = `verify-resend:${clientIp}:${user.id}`;
    const rateCheck = await checkRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          error: "Terlalu banyak permintaan pengiriman ulang verifikasi. Coba lagi nanti.",
        },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    await recordRateLimitAttempt(rateKey, 5, 15 * 60 * 1000);
    const result = await issueEmailVerification(user.id);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal memproses permintaan verifikasi." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      alreadyVerified: Boolean(result.alreadyVerified),
      emailSent: result.emailSent,
      emailDeliveryConfigured: result.emailDeliveryConfigured,
      ...(result.devVerificationUrl ? { devVerificationUrl: result.devVerificationUrl } : {}),
    });
  } catch (err) {
    console.error("Resend verification API error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengirim ulang tautan verifikasi." },
      { status: 500 }
    );
  }
}
