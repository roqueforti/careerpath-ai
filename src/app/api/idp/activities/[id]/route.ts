import { NextResponse } from "next/server";
import {
  updateActivityStatus,
  updateActivityDetails,
  deleteActivity,
} from "@/lib/services/idp.service";
import { getCurrentUser } from "@/lib/auth/session";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, notes, title, description, priority, targetDate, competencyId, successIndicators } = body;

    let newProgressPercentage: number | undefined;

    if (status !== undefined) {
      if (!["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].includes(status)) {
        return NextResponse.json({ success: false, error: "Status aktivitas tidak valid." }, { status: 400 });
      }
      const statusResult = await updateActivityStatus(user.id, id, status, notes);
      if (!statusResult.success) {
        return NextResponse.json({ success: false, error: "Gagal memperbarui status aktivitas." }, { status: 400 });
      }
      newProgressPercentage = statusResult.newProgressPercentage;
    }

    if (
      title !== undefined ||
      description !== undefined ||
      priority !== undefined ||
      targetDate !== undefined ||
      competencyId !== undefined ||
      successIndicators !== undefined
    ) {
      const detailResult = await updateActivityDetails(user.id, id, {
        title,
        description,
        priority,
        targetDate,
        competencyId,
        successIndicators,
      });
      if (!detailResult.success) {
        return NextResponse.json({ success: false, error: detailResult.error }, { status: 400 });
      }
    }

    return NextResponse.json({ success: true, newProgressPercentage });
  } catch (err) {
    console.error("Update activity error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui aktivitas." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const result = await deleteActivity(user.id, id);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || "Gagal menghapus aktivitas." }, { status: 400 });
    }

    return NextResponse.json({ success: true, newProgressPercentage: result.newProgressPercentage });
  } catch (err) {
    console.error("Delete activity error:", err);
    return NextResponse.json({ success: false, error: "Gagal menghapus aktivitas." }, { status: 500 });
  }
}
