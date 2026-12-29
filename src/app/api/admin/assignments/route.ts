import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/admin/route-guard";
import { extractRequestIp } from "@/lib/admin/validators";
import {
  listAdminInstitutionsAndAssignments,
  manageAdminAssignment,
} from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const data = await listAdminInstitutionsAndAssignments();
    return NextResponse.json({ success: true, ...data });
  } catch (err) {
    console.error("Admin assignments GET error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat penugasan dan institusi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const guard = await requirePlatformAdmin();
    if (!guard.ok) return guard.response;

    const body = (await request.json()) as Record<string, unknown>;
    const mode =
      body.mode === "INSTITUTION_MEMBERSHIP"
        ? "INSTITUTION_MEMBERSHIP"
        : "MENTOR_ASSIGNMENT";

    const result = await manageAdminAssignment(
      guard.user.id,
      {
        mode,
        assignmentId: typeof body.assignmentId === "string" ? body.assignmentId : undefined,
        mentorId: typeof body.mentorId === "string" ? body.mentorId : undefined,
        menteeId: typeof body.menteeId === "string" ? body.menteeId : undefined,
        userId: typeof body.userId === "string" ? body.userId : undefined,
        institutionId:
          body.institutionId === null
            ? null
            : typeof body.institutionId === "string"
              ? body.institutionId
              : undefined,
        status: typeof body.status === "string" ? body.status : undefined,
        memberRole: typeof body.memberRole === "string" ? body.memberRole : undefined,
        studentIdNumber:
          typeof body.studentIdNumber === "string" ? body.studentIdNumber : undefined,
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
      { success: true, id: result.id },
      { status: result.status ?? 200 }
    );
  } catch (err) {
    console.error("Admin assignments POST error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan penugasan/keanggotaan." },
      { status: 500 }
    );
  }
}
