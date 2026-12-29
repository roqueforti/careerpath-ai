import { NextResponse } from "next/server";
import {
  getActiveDraftAttempt,
  getAssessmentDetails,
  saveAssessmentDraft,
  submitAssessmentAttempt,
} from "@/lib/services/assessment.service";
import { getCurrentUser } from "@/lib/auth/session";
import { toOverloadHttpResponse, withBulkhead } from "@/lib/resilience/overload-guard";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const details = await getAssessmentDetails(id);
    if (!details) {
      return NextResponse.json(
        { success: false, error: "Asesmen tidak ditemukan." },
        { status: 404 }
      );
    }

    const user = await getCurrentUser();
    const draft = user
      ? await getActiveDraftAttempt(user.id, details.assessment.id)
      : null;

    return NextResponse.json({
      success: true,
      ...details,
      authenticated: Boolean(user),
      draft,
    });
  } catch (err) {
    console.error("Assessment details error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat detail asesmen." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login untuk menyimpan progres jawaban." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = (await request.json().catch(() => ({}))) as {
      answers?: Array<{ questionId: string; selectedValue: string }>;
    };

    if (!Array.isArray(body.answers)) {
      return NextResponse.json(
        { success: false, error: "Format jawaban draf tidak valid." },
        { status: 400 }
      );
    }

    const result = await saveAssessmentDraft(user.id, id, body.answers);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      attemptId: result.attemptId,
      savedCount: result.savedCount,
    });
  } catch (err) {
    console.error("Save assessment draft error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan draf jawaban." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = (await request.json()) as {
      attemptId?: string;
      answers?: Array<{ questionId: string; selectedValue: string }>;
    };

    if (!Array.isArray(body.answers) || body.answers.length === 0) {
      return NextResponse.json(
        { success: false, error: "Jawaban asesmen tidak valid." },
        { status: 400 }
      );
    }

    const result = await withBulkhead(
      "assessment-scoring",
      () => submitAssessmentAttempt(user.id, id, body.answers ?? [], body.attemptId),
      { maxConcurrent: 25, maxQueue: 40, queueTimeoutMs: 2000, retryAfterSeconds: 3 }
    );
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      attemptId: result.attemptId,
      duplicate: Boolean(result.duplicate),
    });
  } catch (err) {
    console.error("Submit assessment error:", err);
    return toOverloadHttpResponse(err, "Gagal menyimpan hasil asesmen.");
  }
}
