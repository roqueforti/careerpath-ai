import { NextResponse } from "next/server";
import {
  getGoogleClientId,
  isGoogleOAuthConfigured,
  verifyGoogleIdToken,
  verifyMobileHandoffCode,
} from "@/lib/auth/google-oauth";
import { getPostAuthRedirect, loginOrRegisterWithGoogle } from "@/lib/services/auth.service";
import { verifySessionToken } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";

export async function GET() {
  return NextResponse.json({
    success: true,
    configured: isGoogleOAuthConfigured(),
    clientIdPresent: Boolean(getGoogleClientId()),
    flow: "oauth2_pkce",
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { handoffCode, idToken, credential, educationLevel } = body as {
      handoffCode?: string;
      idToken?: string;
      credential?: string;
      educationLevel?: "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM";
    };

    if (handoffCode) {
      const handoff = verifyMobileHandoffCode(String(handoffCode));
      if (!handoff) {
        return NextResponse.json(
          { success: false, error: "Kode sesi Google OAuth sudah kedaluwarsa atau tidak valid." },
          { status: 401 }
        );
      }

      const decoded = verifySessionToken(handoff.sessionToken);
      if (!decoded?.id || !decoded.sessionId) {
        return NextResponse.json(
          { success: false, error: "Token sesi hasil autentikasi Google tidak valid." },
          { status: 401 }
        );
      }

      const db = getDb();
      const rowRes = await db.execute({
        sql: `SELECT s.revoked_at, u.id, u.email, u.full_name, u.role, u.avatar_url,
                     u.email_verified, p.education_level, p.career_maturity, p.onboarding_completed
              FROM auth_sessions s
              JOIN users u ON s.user_id = u.id
              LEFT JOIN profiles p ON u.id = p.id
              WHERE s.id = ? AND u.id = ?
              LIMIT 1;`,
        args: [decoded.sessionId, decoded.id],
      });

      const row = rowRes.rows[0];
      if (!row || row.revoked_at) {
        return NextResponse.json(
          { success: false, error: "Sesi autentikasi tidak aktif atau sudah dicabut." },
          { status: 401 }
        );
      }

      const user = {
        id: String(row.id),
        email: String(row.email),
        fullName: String(row.full_name),
        role: row.role as "STUDENT" | "MENTOR" | "INSTITUTION_ADMIN" | "PLATFORM_ADMIN",
        avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
        educationLevel: row.education_level ? String(row.education_level) : undefined,
        careerMaturity: row.career_maturity ? String(row.career_maturity) : undefined,
        emailVerified: Boolean(Number(row.email_verified ?? 0)),
        onboardingCompleted: Boolean(Number(row.onboarding_completed ?? 0)),
      };

      return NextResponse.json({
        success: true,
        user,
        token: handoff.sessionToken,
        redirectTo: getPostAuthRedirect(user) || handoff.redirectTo,
        message: "Berhasil masuk dengan akun Google.",
      });
    }

    const tokenToVerify = idToken || credential;
    if (!tokenToVerify) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Autentikasi Google memerlukan Google OAuth flow atau Google ID token resmi yang terverifikasi.",
        },
        { status: 400 }
      );
    }

    const verified = await verifyGoogleIdToken(String(tokenToVerify));
    if (!verified.valid) {
      return NextResponse.json(
        { success: false, error: verified.reason },
        { status: 401 }
      );
    }

    const result = await loginOrRegisterWithGoogle({
      email: verified.identity.email,
      fullName: verified.identity.fullName,
      avatarUrl: verified.identity.avatarUrl,
      educationLevel: educationLevel || "MAHASISWA",
      isVerifiedToken: true,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal memproses autentikasi Google." },
        { status: 403 }
      );
    }

    const isMobileClient = request.headers.get("x-client-platform")?.toLowerCase() === "mobile";
    return NextResponse.json({
      success: true,
      user: result.user,
      ...(isMobileClient && result.token ? { token: result.token } : {}),
      isNewUser: result.isNewUser,
      redirectTo: result.redirectTo || "/dashboard",
      message: result.isNewUser
        ? "Akun baru berhasil dibuat melalui Google Sign-In."
        : "Berhasil masuk dengan akun Google.",
    });
  } catch (err) {
    console.error("Google Auth API error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi gangguan server saat memproses autentikasi Google." },
      { status: 500 }
    );
  }
}
