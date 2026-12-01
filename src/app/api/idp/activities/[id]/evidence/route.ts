import { NextResponse } from "next/server";
import { submitActivityEvidence } from "@/lib/services/idp.service";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const {
      evidenceTitle,
      evidenceUrl,
      portfolioDescription,
      portfolioCategory,
      competencyId,
      markActivityCompleted,
    } = body;

    if (!evidenceTitle || !evidenceUrl) {
      return NextResponse.json(
        { success: false, error: "Judul bukti dan tautan/URL artefak wajib diisi." },
        { status: 400 }
      );
    }

    const validCategories = ["PROJECT", "CERTIFICATE", "EXPERIENCE", "ORGANIZATION", "WRITING"];
    const resolvedCategory = validCategories.includes(portfolioCategory) ? portfolioCategory : "PROJECT";

    const result = await submitActivityEvidence(user.id, id, {
      evidenceTitle: String(evidenceTitle).trim(),
      evidenceUrl: String(evidenceUrl).trim(),
      portfolioDescription: portfolioDescription ? String(portfolioDescription).trim() : undefined,
      portfolioCategory: resolvedCategory,
      competencyId: competencyId ? String(competencyId) : null,
      markActivityCompleted: markActivityCompleted !== false,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal menghubungkan bukti ke PROVE." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        evidenceId: result.evidenceId,
        portfolioItemId: result.portfolioItemId,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Submit activity evidence error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengirim bukti pengembangan ke PROVE." },
      { status: 500 }
    );
  }
}
