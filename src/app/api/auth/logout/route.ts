import { NextResponse } from "next/server";
import { logoutUser } from "@/lib/services/auth.service";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function POST() {
  try {
    await logoutUser();
    const response = NextResponse.json(
      { success: true, message: "Sesi berhasil diakhiri." },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    console.error("Logout API error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengakhiri sesi dengan aman." },
      { status: 500 }
    );
  }
}
