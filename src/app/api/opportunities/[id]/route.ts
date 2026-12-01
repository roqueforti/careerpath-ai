import { NextResponse } from "next/server";
import {
  getOpportunityDetailForUser,
  MATCH_METHODOLOGY,
  updateOpportunity,
} from "@/lib/services/opportunity.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    const opportunity = await getOpportunityDetailForUser(id, user?.id);
    if (!opportunity) {
      return NextResponse.json({ success: false, error: "Peluang tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      opportunity,
      methodology: MATCH_METHODOLOGY,
      isAuthenticated: Boolean(user),
    });
  } catch (err) {
    console.error("Opportunity detail error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat detail peluang." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    if (user.role !== "PLATFORM_ADMIN" && user.role !== "INSTITUTION_ADMIN") {
      return NextResponse.json({ success: false, error: "Akses ditolak." }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const result = await updateOpportunity(user.id, id, {
      title: body.title,
      organization: body.organization,
      location: body.location,
      deadline: body.deadline,
      url: body.url,
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update opportunity error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui peluang." }, { status: 500 });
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
    if (user.role !== "PLATFORM_ADMIN" && user.role !== "INSTITUTION_ADMIN") {
      return NextResponse.json({ success: false, error: "Akses ditolak." }, { status: 403 });
    }

    const { id } = await params;
    const result = await updateOpportunity(user.id, id, { isActive: false });
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Deactivate opportunity error:", err);
    return NextResponse.json({ success: false, error: "Gagal menonaktifkan peluang." }, { status: 500 });
  }
}
