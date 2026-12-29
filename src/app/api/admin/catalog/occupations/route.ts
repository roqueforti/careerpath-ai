import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import {
  createAdminOccupation,
  type OccupationCompetencyMappingInput,
} from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const body = (await request.json()) as Record<string, unknown>;
    const result = await createAdminOccupation(
      guard.user.id,
      {
        title: typeof body.title === "string" ? body.title : "",
        category: typeof body.category === "string" ? body.category : "",
        description: typeof body.description === "string" ? body.description : "",
        hollandCode: typeof body.hollandCode === "string" ? body.hollandCode : "",
        educationPaths:
          typeof body.educationPaths === "string" ? body.educationPaths : "",
        explorationActivities:
          typeof body.explorationActivities === "string" ? body.explorationActivities : "",
        salaryRange: typeof body.salaryRange === "string" ? body.salaryRange : undefined,
        outlook: typeof body.outlook === "string" ? body.outlook : "HIGH",
        onetCode: typeof body.onetCode === "string" ? body.onetCode : undefined,
        kbjiCode: typeof body.kbjiCode === "string" ? body.kbjiCode : undefined,
        kbliCode: typeof body.kbliCode === "string" ? body.kbliCode : undefined,
        growthRate: typeof body.growthRate === "string" ? body.growthRate : undefined,
        industrySector:
          typeof body.industrySector === "string" ? body.industrySector : undefined,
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

    return NextResponse.json(
      { success: true, id: result.id, slug: result.slug },
      { status: 201 }
    );
  } catch (err) {
    console.error("Admin occupations POST error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan okupasi baru." },
      { status: 500 }
    );
  }
}
