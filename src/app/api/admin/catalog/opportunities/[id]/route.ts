import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import { updateAdminOpportunity } from "@/lib/services/admin.service";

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
    const result = await updateAdminOpportunity(
      guard.user.id,
      id,
      {
        title: typeof body.title === "string" ? body.title : undefined,
        type: typeof body.type === "string" ? body.type : undefined,
        organization:
          typeof body.organization === "string" ? body.organization : undefined,
        location: typeof body.location === "string" ? body.location : undefined,
        workType: typeof body.workType === "string" ? body.workType : undefined,
        educationLevel:
          typeof body.educationLevel === "string" ? body.educationLevel : undefined,
        description: typeof body.description === "string" ? body.description : undefined,
        requirements: Array.isArray(body.requirements)
          ? body.requirements.map(String)
          : undefined,
        deadline:
          body.deadline === null
            ? null
            : typeof body.deadline === "string"
              ? body.deadline
              : undefined,
        url: typeof body.url === "string" ? body.url : undefined,
        isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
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
    console.error("Admin opportunity PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui peluang." },
      { status: 500 }
    );
  }
}
