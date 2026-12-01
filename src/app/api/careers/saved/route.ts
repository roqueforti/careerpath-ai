import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getSavedCareers,
  setSavedCareer,
  toggleSaveCareer,
} from "@/lib/services/career-map.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const savedCareers = await getSavedCareers(user.id);
    return NextResponse.json({ success: true, savedCareers });
  } catch (err) {
    console.error("Get saved careers error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat jalur karier tersimpan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const occupationId = typeof body?.occupationId === "string" ? body.occupationId.trim() : "";
    const action = typeof body?.action === "string" ? body.action : "toggle";

    if (!occupationId) {
      return NextResponse.json(
        { success: false, error: "ID profesi diperlukan." },
        { status: 400 }
      );
    }

    let saved = false;
    if (action === "save") {
      const res = await setSavedCareer(user.id, occupationId, true);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 404 });
      }
      saved = res.saved;
    } else if (action === "remove") {
      const res = await setSavedCareer(user.id, occupationId, false);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 404 });
      }
      saved = res.saved;
    } else {
      saved = await toggleSaveCareer(user.id, occupationId);
    }

    const savedCareers = await getSavedCareers(user.id);
    return NextResponse.json({ success: true, saved, savedCareers });
  } catch (err) {
    console.error("Save career error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui jalur karier tersimpan." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    let occupationId = searchParams.get("occupationId")?.trim() || "";
    if (!occupationId) {
      try {
        const body = await request.json();
        occupationId = typeof body?.occupationId === "string" ? body.occupationId.trim() : "";
      } catch {
        // Ignore empty body
      }
    }

    if (!occupationId) {
      return NextResponse.json(
        { success: false, error: "ID profesi diperlukan." },
        { status: 400 }
      );
    }

    const res = await setSavedCareer(user.id, occupationId, false);
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 404 });
    }

    const savedCareers = await getSavedCareers(user.id);
    return NextResponse.json({ success: true, saved: false, savedCareers });
  } catch (err) {
    console.error("Delete saved career error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus jalur karier tersimpan." },
      { status: 500 }
    );
  }
}
