import { NextResponse } from "next/server";
import { addActivityToPlan } from "@/lib/services/idp.service";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { planId, title, description, priority, targetDate, competencyId, successIndicators } = body;

    if (!planId || !title || !description || !targetDate) {
      return NextResponse.json(
        { success: false, error: "Plan ID, judul, deskripsi, dan tenggat aktivitas wajib diisi." },
        { status: 400 }
      );
    }

    const validPriority = priority === "HIGH" || priority === "LOW" ? priority : "MEDIUM";

    const result = await addActivityToPlan(user.id, planId, {
      title: String(title).trim(),
      description: String(description).trim(),
      priority: validPriority,
      targetDate: String(targetDate),
      competencyId: competencyId ? String(competencyId) : null,
      successIndicators: successIndicators ? String(successIndicators).trim() : "Bukti hasil kerja selesai",
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || "Gagal menambah aktivitas." }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        activityId: result.activityId,
        newProgressPercentage: result.newProgressPercentage,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Add activity error:", err);
    return NextResponse.json({ success: false, error: "Gagal menambah aktivitas." }, { status: 500 });
  }
}
