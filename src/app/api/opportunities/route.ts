import { NextResponse } from "next/server";
import {
  createOpportunity,
  getOpportunities,
  MATCH_METHODOLOGY,
} from "@/lib/services/opportunity.service";
import { getCompetenciesCatalog } from "@/lib/services/idp.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || undefined;
    const workType = searchParams.get("workType") || undefined;
    const educationLevel = searchParams.get("educationLevel") || undefined;
    const search = searchParams.get("search") || undefined;
    const savedOnly = searchParams.get("savedOnly") === "1";

    const [opportunities, competenciesCatalog] = await Promise.all([
      getOpportunities(user?.id, { type, workType, educationLevel, search, savedOnly }),
      getCompetenciesCatalog(),
    ]);

    return NextResponse.json({
      success: true,
      opportunities,
      methodology: MATCH_METHODOLOGY,
      competenciesCatalog,
      summary: {
        isAuthenticated: Boolean(user),
        userRole: user?.role ?? null,
        totalCount: opportunities.length,
        openCount: opportunities.filter((o) => o.availabilityStatus !== "EXPIRED").length,
        savedCount: opportunities.filter((o) => o.isSaved).length,
        eligibleCount: opportunities.filter((o) => o.matchStatus === "ELIGIBLE").length,
      },
    });
  } catch (err) {
    console.error("Opportunities catalog error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat katalog peluang." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    if (user.role !== "PLATFORM_ADMIN" && user.role !== "INSTITUTION_ADMIN") {
      return NextResponse.json(
        { success: false, error: "Akses ditolak: Hanya admin terotorisasi yang dapat mempublikasikan peluang." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      type,
      organization,
      location,
      workType,
      educationLevel,
      description,
      requirements,
      deadline,
      url,
      competencyIds,
    } = body;

    if (!title || !type || !organization || !location || !workType || !educationLevel || !description || !url) {
      return NextResponse.json({ success: false, error: "Seluruh field utama peluang wajib diisi." }, { status: 400 });
    }

    const result = await createOpportunity(user.id, {
      title,
      type,
      organization,
      location,
      workType,
      educationLevel,
      description,
      requirements: Array.isArray(requirements) ? requirements : [],
      deadline: deadline || null,
      url,
      competencyIds: Array.isArray(competencyIds) ? competencyIds : [],
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, opportunityId: result.opportunityId }, { status: 201 });
  } catch (err) {
    console.error("Create opportunity error:", err);
    return NextResponse.json({ success: false, error: "Gagal menambahkan peluang baru." }, { status: 500 });
  }
}
