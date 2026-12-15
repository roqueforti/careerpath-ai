import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getUnifiedAccountHistory } from "@/lib/services/account.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Sesi autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const history = await getUnifiedAccountHistory(user.id);
    return NextResponse.json({ success: true, history });
  } catch (err) {
    console.error("Failed to fetch unified account history:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat riwayat akun." }, { status: 500 });
  }
}

