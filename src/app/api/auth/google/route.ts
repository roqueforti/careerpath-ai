import { NextResponse } from "next/server";
import { loginOrRegisterWithGoogle } from "@/lib/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { idToken, credential, email, fullName, avatarUrl, role, educationLevel } = body;

    let verifiedEmail = email;
    let verifiedName = fullName;
    let verifiedAvatar = avatarUrl;
    let isVerifiedToken = false;

    // Check if real Google OAuth2 ID Token is provided
    const tokenToVerify = idToken || credential;
    if (tokenToVerify) {
      try {
        const verifyRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokenToVerify)}`
        );
        if (verifyRes.ok) {
          const tokenData = await verifyRes.json();
          if (tokenData.email && (tokenData.email_verified === "true" || tokenData.email_verified === true)) {
            verifiedEmail = tokenData.email;
            verifiedName = tokenData.name || verifiedName;
            verifiedAvatar = tokenData.picture || verifiedAvatar;
            isVerifiedToken = true;
          }
        }
      } catch (verifyErr) {
        console.warn("Failed to contact Google token verification service:", verifyErr);
      }
    }

    // In production, require verified token
    if (process.env.NODE_ENV === "production" && !isVerifiedToken) {
      return NextResponse.json(
        { success: false, error: "Google ID token resmi yang valid wajib disertakan pada lingkungan produksi." },
        { status: 401 }
      );
    }

    if (!verifiedEmail || !verifiedEmail.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Alamat email Google yang valid wajib disertakan." },
        { status: 400 }
      );
    }

    const result = await loginOrRegisterWithGoogle({
      email: verifiedEmail,
      fullName: verifiedName || verifiedEmail.split("@")[0],
      avatarUrl: verifiedAvatar || null,
      role: role || "STUDENT",
      educationLevel: educationLevel || "MAHASISWA",
      isVerifiedToken,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal memproses autentikasi Google." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: result.user,
      isNewUser: result.isNewUser,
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
