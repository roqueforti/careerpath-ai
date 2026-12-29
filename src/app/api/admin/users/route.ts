import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { clampAuditLimit, extractRequestIp } from "@/lib/admin/validators";
import { createAdminUser, listAdminUsers } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q") || undefined;
    const role = searchParams.get("role") || undefined;
    const verified = searchParams.get("verified") || undefined;
    const limit = clampAuditLimit(searchParams.get("limit") ?? 40);
    const offset = Math.max(0, Number(searchParams.get("offset") ?? 0) || 0);

    const data = await listAdminUsers({ search, role, verified, limit, offset });
    return NextResponse.json({ success: true, ...data });
  } catch (err) {
    console.error("Admin users GET error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat direktori pengguna." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const body = (await request.json()) as Record<string, unknown>;
    const result = await createAdminUser(
      guard.user.id,
      {
        fullName: typeof body.fullName === "string" ? body.fullName : "",
        email: typeof body.email === "string" ? body.email : "",
        passwordPlain: typeof body.password === "string" ? body.password : "",
        role: typeof body.role === "string" ? body.role : "STUDENT",
        educationLevel: typeof body.educationLevel === "string" ? body.educationLevel : undefined,
        institutionId: typeof body.institutionId === "string" ? body.institutionId : undefined,
        emailVerified: typeof body.emailVerified === "boolean" ? body.emailVerified : true,
        mentorCategory: typeof body.mentorCategory === "string" ? body.mentorCategory : undefined,
        mentorHeadline: typeof body.mentorHeadline === "string" ? body.mentorHeadline : undefined,
        mentorOrganization:
          typeof body.mentorOrganization === "string" ? body.mentorOrganization : undefined,
      },
      extractRequestIp(request)
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json({ success: true, user: result.user }, { status: 201 });
  } catch (err) {
    console.error("Admin users POST error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal membuat akun pengguna baru." },
      { status: 500 }
    );
  }
}
