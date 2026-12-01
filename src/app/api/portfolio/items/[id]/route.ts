import { NextResponse } from "next/server";
import { deletePortfolioItem, updatePortfolioItem } from "@/lib/services/portfolio.service";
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
    const result = await updatePortfolioItem(user.id, id, {
      title: body.title,
      description: body.description,
      category: body.category,
      role: body.role,
      projectUrl: body.projectUrl,
      startDate: body.startDate,
      endDate: body.endDate,
      toolsUsed: body.toolsUsed,
      isPublic: typeof body.isPublic === "boolean" ? body.isPublic : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update portfolio item error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui entri portofolio." }, { status: 500 });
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
    const result = await deletePortfolioItem(user.id, id);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete portfolio item error:", err);
    return NextResponse.json({ success: false, error: "Gagal menghapus entri portofolio." }, { status: 500 });
  }
}
