import { NextResponse } from "next/server";
import {
  resetPasswordWithToken,
  validatePasswordResetToken,
} from "@/lib/services/auth.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";
  const validation = await validatePasswordResetToken(token);

  if (!validation.valid) {
    return NextResponse.json(
      { success: false, valid: false, error: validation.error },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true, valid: true });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!token || !newPassword) {
      return NextResponse.json(
        { success: false, error: "Token reset dan kata sandi baru wajib diisi." },
        { status: 400 }
      );
    }

    const result = await resetPasswordWithToken(token, newPassword);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Kata sandi berhasil diperbarui. Semua sesi lama telah dicabut; silakan masuk dengan kata sandi baru.",
    });
  } catch (err) {
    console.error("Reset password API error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memproses pembaruan kata sandi." },
      { status: 500 }
    );
  }
}
