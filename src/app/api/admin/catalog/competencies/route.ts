import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import { createAdminCompetency } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const body = (await request.json()) as Record<string, unknown>;
    const result = await createAdminCompetency(
      guard.user.id,
      {
        name: typeof body.name === "string" ? body.name : "",
        code: typeof body.code === "string" ? body.code : "",
        category: typeof body.category === "string" ? body.category : "TECHNICAL",
        description: typeof body.description === "string" ? body.description : "",
        standardRef: typeof body.standardRef === "string" ? body.standardRef : undefined,
        proficiencyLevel:
          typeof body.proficiencyLevel === "string" ? body.proficiencyLevel : undefined,
      },
      extractRequestIp(request)
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json({ success: true, id: result.id }, { status: 201 });
  } catch (err) {
    console.error("Admin competencies POST error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan kompetensi baru." },
      { status: 500 }
    );
  }
}
