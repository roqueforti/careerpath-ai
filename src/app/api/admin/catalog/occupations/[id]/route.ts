import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import {
  updateAdminOccupation,
  type OccupationCompetencyMappingInput,
} from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const result = await updateAdminOccupation(
      guard.user.id,
      id,
      {
        title: typeof body.title === "string" ? body.title : undefined,
        category: typeof body.category === "string" ? body.category : undefined,
        description: typeof body.description === "string" ? body.description : undefined,
        hollandCode: typeof body.hollandCode === "string" ? body.hollandCode : undefined,
        educationPaths:
          typeof body.educationPaths === "string" ? body.educationPaths : undefined,
        explorationActivities:
          typeof body.explorationActivities === "string"
            ? body.explorationActivities
            : undefined,
        salaryRange:
          body.salaryRange === null
            ? null
            : typeof body.salaryRange === "string"
              ? body.salaryRange
              : undefined,
        outlook: typeof body.outlook === "string" ? body.outlook : undefined,
        onetCode:
          body.onetCode === null
            ? null
            : typeof body.onetCode === "string"
              ? body.onetCode
              : undefined,
        kbjiCode:
          body.kbjiCode === null
            ? null
            : typeof body.kbjiCode === "string"
              ? body.kbjiCode
              : undefined,
        kbliCode:
          body.kbliCode === null
            ? null
            : typeof body.kbliCode === "string"
              ? body.kbliCode
              : undefined,
        growthRate:
          body.growthRate === null
            ? null
            : typeof body.growthRate === "string"
              ? body.growthRate
              : undefined,
        industrySector:
          body.industrySector === null
            ? null
            : typeof body.industrySector === "string"
              ? body.industrySector
              : undefined,
        competencies: Array.isArray(body.competencies)
          ? (body.competencies as OccupationCompetencyMappingInput[])
          : undefined,
      },
      extractRequestIp(request)
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin occupation PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui data okupasi." },
      { status: 500 }
    );
  }
}
