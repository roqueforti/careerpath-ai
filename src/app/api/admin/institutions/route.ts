import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import {
  createAdminInstitution,
  listAdminInstitutionsAndAssignments,
} from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const data = await listAdminInstitutionsAndAssignments();
    return NextResponse.json({
      success: true,
      institutions: data.institutions,
      memberships: data.memberships,
    });
  } catch (err) {
    console.error("Admin institutions GET error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar institusi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const body = (await request.json()) as Record<string, unknown>;
    const result = await createAdminInstitution(
      guard.user.id,
      {
        name: typeof body.name === "string" ? body.name : "",
        type: typeof body.type === "string" ? body.type : "UNIVERSITAS",
        code: typeof body.code === "string" ? body.code : "",
        address: typeof body.address === "string" ? body.address : undefined,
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
      { success: true, institution: result.institution },
      { status: 201 }
    );
  } catch (err) {
    console.error("Admin institutions POST error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan institusi baru." },
      { status: 500 }
    );
  }
}
