import { NextResponse } from "next/server";
import { getCurrentUser, type SessionUser } from "@/lib/auth/session";

export type AdminGuardResult =
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse };

export async function requirePlatformAdmin(): Promise<AdminGuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  if (user.role !== "PLATFORM_ADMIN") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: "Akses ditolak: Hanya Platform Admin yang diizinkan mengakses resource ini.",
        },
        { status: 403 }
      ),
    };
  }
  return { ok: true, user };
}
