import { NextResponse } from "next/server";
import { logoutUser } from "@/lib/services/auth.service";

export async function POST() {
  try {
    await logoutUser();
    return NextResponse.json({ success: true, message: "Sesi berhasil diakhiri." });
  } catch (err) {
    console.error("Logout API error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengakhiri sesi dengan aman." },
      { status: 500 }
    );
  }
}
