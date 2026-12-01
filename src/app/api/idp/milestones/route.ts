import { NextResponse } from "next/server";
import { createMilestone, toggleMilestone, deleteMilestone } from "@/lib/services/idp.service";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { planId, title, dueDate, activityId } = body;

    if (!planId || !title || !dueDate) {
      return NextResponse.json(
        { success: false, error: "Plan ID, judul milestone, dan tenggat wajib diisi." },
        { status: 400 }
      );
    }

    const result = await createMilestone(user.id, String(planId), {
      title: String(title).trim(),
      dueDate: String(dueDate),
      activityId: activityId ? String(activityId) : null,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, milestoneId: result.milestoneId }, { status: 201 });
  } catch (err) {
    console.error("Create milestone error:", err);
    return NextResponse.json({ success: false, error: "Gagal membuat milestone." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { milestoneId, isCompleted } = body;

    if (!milestoneId || typeof isCompleted !== "boolean") {
      return NextResponse.json(
        { success: false, error: "Milestone ID dan status isCompleted diperlukan." },
        { status: 400 }
      );
    }

    const result = await toggleMilestone(user.id, String(milestoneId), isCompleted);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Toggle milestone error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui milestone." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const milestoneId = searchParams.get("id");
    if (!milestoneId) {
      return NextResponse.json({ success: false, error: "Milestone ID diperlukan." }, { status: 400 });
    }

    const result = await deleteMilestone(user.id, milestoneId);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete milestone error:", err);
    return NextResponse.json({ success: false, error: "Gagal menghapus milestone." }, { status: 500 });
  }
}
