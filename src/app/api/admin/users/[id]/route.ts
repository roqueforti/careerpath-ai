import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import { updateAdminUser } from "@/lib/services/admin.service";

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

    const result = await updateAdminUser(
      guard.user.id,
      id,
      {
        fullName: typeof body.fullName === "string" ? body.fullName : undefined,
        role: typeof body.role === "string" ? body.role : undefined,
        emailVerified: typeof body.emailVerified === "boolean" ? body.emailVerified : undefined,
        educationLevel: typeof body.educationLevel === "string" ? body.educationLevel : undefined,
        revokeSessions: typeof body.revokeSessions === "boolean" ? body.revokeSessions : undefined,
        mentorAvailability:
          typeof body.mentorAvailability === "string" ? body.mentorAvailability : undefined,
        mentorMaxMentees:
          typeof body.mentorMaxMentees === "number" ? body.mentorMaxMentees : undefined,
      },
      extractRequestIp(request)
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json({
      success: true,
      sessionsRevoked: Boolean(result.sessionsRevoked),
    });
  } catch (err) {
    console.error("Admin user PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui akun pengguna." },
      { status: 500 }
    );
  }
}
