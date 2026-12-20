import { NextResponse } from "next/server";
import {
  isValidEmail,
  registerUser,
  validatePasswordStrength,
} from "@/lib/services/auth.service";
import { checkRateLimit, getClientIp, recordRateLimitAttempt } from "@/lib/services/rate-limit.service";

const VALID_EDU_LEVELS = [
  "SMP",
  "SMA",
  "SMK",
  "MA",
  "MAHASISWA",
  "MAHASISWA_AKHIR",
  "UMUM",
] as const;

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = await checkRateLimit(`register:${clientIp}`, 10, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          error: "Terlalu banyak permintaan pendaftaran dari jaringan ini. Silakan coba lagi nanti.",
        },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const institutionCode =
      typeof body?.institutionCode === "string" ? body.institutionCode.trim() : undefined;
    const phone = typeof body?.phone === "string" ? body.phone.trim() : undefined;
    const requestedEdu =
      typeof body?.educationLevel === "string" ? body.educationLevel : "SMA";

    if (!email || !password || !fullName) {
      return NextResponse.json(
        { success: false, error: "Nama lengkap, email, dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    if (fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json(
        { success: false, error: "Nama lengkap harus terdiri dari 2 hingga 120 karakter." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }

    const passwordIssue = validatePasswordStrength(password);
    if (passwordIssue) {
      return NextResponse.json({ success: false, error: passwordIssue }, { status: 400 });
    }

    const educationLevel = VALID_EDU_LEVELS.includes(
      requestedEdu as (typeof VALID_EDU_LEVELS)[number]
    )
      ? (requestedEdu as (typeof VALID_EDU_LEVELS)[number])
      : "SMA";

    await recordRateLimitAttempt(`register:${clientIp}`, 10, 15 * 60 * 1000);

    const result = await registerUser({
      email,
      passwordPlain: password,
      fullName,
      educationLevel,
      institutionCode,
      phone,
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          code: result.duplicateEmail ? "EMAIL_EXISTS" : "REGISTRATION_ERROR",
          error: result.error,
        },
        { status: result.duplicateEmail ? 409 : 400 }
      );
    }

    const isMobileClient = request.headers.get("x-client-platform")?.toLowerCase() === "mobile";
    return NextResponse.json(
      {
        success: true,
        user: result.user,
        ...(isMobileClient && result.token ? { token: result.token } : {}),
        redirectTo: result.redirectTo || "/onboarding",
        emailVerificationSent: Boolean(result.emailVerificationSent),
        emailDeliveryConfigured: Boolean(result.emailDeliveryConfigured),
        ...(result.devVerificationUrl ? { devVerificationUrl: result.devVerificationUrl } : {}),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi gangguan saat memproses pendaftaran akun." },
      { status: 500 }
    );
  }
}
