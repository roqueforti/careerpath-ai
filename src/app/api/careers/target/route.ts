import { NextResponse } from "next/server";
import { getTargetCareer, setTargetCareer } from "@/lib/services/career-map.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const targetCareer = await getTargetCareer(user.id);
    return NextResponse.json({ success: true, targetCareer });
  } catch (err) {
    console.error("Get target career error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat karier sasaran." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const occupationId = typeof body?.occupationId === "string" ? body.occupationId.trim() : "";
    if (!occupationId) {
      return NextResponse.json({ success: false, error: "Occupation ID diperlukan." }, { status: 400 });
    }

    const result = await setTargetCareer(user.id, occupationId);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      targetCareerId: result.targetCareerId,
      targetCareerTitle: result.targetCareerTitle,
    });
  } catch (err) {
    console.error("Set target career error:", err);
    return NextResponse.json({ success: false, error: "Gagal menetapkan target karier." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const result = await setTargetCareer(user.id, null);
    return NextResponse.json({
      success: result.success,
      targetCareerId: null,
    });
  } catch (err) {
    console.error("Clear target career error:", err);
    return NextResponse.json({ success: false, error: "Gagal menghapus target karier." }, { status: 500 });
  }
}
