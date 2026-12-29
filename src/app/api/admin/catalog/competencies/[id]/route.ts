import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import { updateAdminCompetency } from "@/lib/services/admin.service";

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
    const result = await updateAdminCompetency(
      guard.user.id,
      id,
      {
        name: typeof body.name === "string" ? body.name : undefined,
        code: typeof body.code === "string" ? body.code : undefined,
        category: typeof body.category === "string" ? body.category : undefined,
        description: typeof body.description === "string" ? body.description : undefined,
        standardRef:
          body.standardRef === null
            ? null
            : typeof body.standardRef === "string"
              ? body.standardRef
              : undefined,
        proficiencyLevel:
          body.proficiencyLevel === null
            ? null
            : typeof body.proficiencyLevel === "string"
              ? body.proficiencyLevel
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
    console.error("Admin competency PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui kompetensi." },
      { status: 500 }
    );
  }
}
