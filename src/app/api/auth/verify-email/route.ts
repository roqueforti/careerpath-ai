import { NextResponse } from "next/server";
import { verifyEmailWithToken } from "@/lib/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token verifikasi email wajib disertakan." },
        { status: 400 }
      );
    }

    const result = await verifyEmailWithToken(token);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Alamat email Anda berhasil diverifikasi.",
    });
  } catch (err) {
    console.error("Verify email API error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memproses verifikasi email." },
      { status: 500 }
    );
  }
}
