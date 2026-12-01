import { NextResponse } from "next/server";
import {
  getUserActiveIdp,
  getUserPlanHistory,
  getDevelopmentRecommendations,
  getLearningResources,
  getCompetenciesCatalog,
  createDevelopmentPlan,
  updateDevelopmentPlan,
} from "@/lib/services/idp.service";
import { getSavedCareers, getSkillGapAnalysis, getTargetCareer } from "@/lib/services/career-map.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const [idp, planHistory, targetCareer, savedCareers, skillGap, gapAnalysis, learningResources, competenciesCatalog] =
      await Promise.all([
        getUserActiveIdp(user.id),
        getUserPlanHistory(user.id),
        getTargetCareer(user.id),
        getSavedCareers(user.id),
        getSkillGapAnalysis(user.id),
        getDevelopmentRecommendations(user.id),
        getLearningResources(),
        getCompetenciesCatalog(),
      ]);

    return NextResponse.json({
      success: true,
      idp,
      planHistory,
      mapContext: {
        targetCareer,
        savedCareers,
        skillGap,
      },
      gapAnalysis,
      learningResources,
      competenciesCatalog,
    });
  } catch (err) {
    console.error("Get IDP workspace error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat ruang kerja IDP." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { targetCareerId, title, rationale, targetEndDate, status, goals, activities, milestones } = body;

    if (!targetCareerId || !title || !targetEndDate || !Array.isArray(activities)) {
      return NextResponse.json({ success: false, error: "Field IDP tidak lengkap." }, { status: 400 });
    }

    const result = await createDevelopmentPlan(user.id, {
      targetCareerId,
      title,
      rationale: rationale || "Rencana pengembangan karier terstruktur.",
      targetEndDate,
      status: status === "DRAFT" ? "DRAFT" : "ACTIVE",
      goals: Array.isArray(goals) ? goals : [],
      activities,
      milestones: Array.isArray(milestones) ? milestones : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || "Gagal membuat IDP." }, { status: 400 });
    }

    return NextResponse.json({ success: true, planId: result.planId }, { status: 201 });
  } catch (err) {
    console.error("Create IDP error:", err);
    return NextResponse.json({ success: false, error: "Gagal membuat IDP." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const body = await request.json();
    const { planId, title, rationale, targetEndDate, status, targetCareerId, goals } = body;

    if (!planId || typeof planId !== "string") {
      return NextResponse.json({ success: false, error: "Plan ID diperlukan." }, { status: 400 });
    }

    const result = await updateDevelopmentPlan(user.id, planId, {
      title,
      rationale,
      targetEndDate,
      status,
      targetCareerId,
      goals,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || "Gagal memperbarui IDP." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update IDP error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui IDP." }, { status: 500 });
  }
}
