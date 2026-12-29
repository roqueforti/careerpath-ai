import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import { updateAdminInstitution } from "@/lib/services/admin.service";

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
    const result = await updateAdminInstitution(
      guard.user.id,
      id,
      {
        name: typeof body.name === "string" ? body.name : undefined,
        type: typeof body.type === "string" ? body.type : undefined,
        code: typeof body.code === "string" ? body.code : undefined,
        address:
          body.address === null
            ? null
            : typeof body.address === "string"
              ? body.address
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
    console.error("Admin institution PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui data institusi." },
      { status: 500 }
    );
  }
}
