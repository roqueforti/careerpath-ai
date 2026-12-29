import { NextResponse } from "next/server";
import { createPortfolioItem } from "@/lib/services/portfolio.service";
import { getCurrentUser } from "@/lib/auth/session";
import { validateAndSaveEvidenceFile } from "@/lib/storage/evidence-storage";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const title = String(formData.get("title") || "").trim();
      const description = String(formData.get("description") || "").trim();
      const category = String(formData.get("category") || "PROJECT").trim();
      const role = String(formData.get("role") || "").trim();
      const projectUrl = String(formData.get("projectUrl") || "").trim();
      const startDate = String(formData.get("startDate") || "").trim();
      const endDate = String(formData.get("endDate") || "").trim();
      const toolsUsed = String(formData.get("toolsUsed") || "").trim();
      const isPublicRaw = formData.get("isPublic");
      const isPublic = isPublicRaw === null ? false : String(isPublicRaw) === "true";
      const competencyId = String(formData.get("competencyId") || "").trim() || null;
      const evidenceTitle = String(formData.get("evidenceTitle") || "").trim();
      const evidenceUrl = String(formData.get("evidenceUrl") || "").trim();
      const evidenceCategory = String(formData.get("evidenceCategory") || "PROJECT_ARTIFACT").trim();
      const fileEntry = formData.get("file");

      if (!title || !description) {
        return NextResponse.json({ success: false, error: "Judul dan deskripsi karya wajib diisi." }, { status: 400 });
      }

      let evidenceStorageKey: string | undefined;
      let evidenceMimeType: string | undefined;
      let evidenceFileSize: number | undefined;
      let resolvedEvidenceTitle = evidenceTitle;

      if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
        const saved = await validateAndSaveEvidenceFile(user.id, fileEntry);
        if (!saved.ok) {
          return NextResponse.json({ success: false, error: saved.error }, { status: 400 });
        }
        evidenceStorageKey = saved.storageKey;
        evidenceMimeType = saved.mimeType;
        evidenceFileSize = saved.fileSize;
        if (!resolvedEvidenceTitle) {
          resolvedEvidenceTitle = saved.originalName;
        }
      }

      const result = await createPortfolioItem(user.id, {
        title,
        description,
        category,
        role,
        projectUrl,
        startDate,
        endDate,
        toolsUsed,
        isPublic,
        competencyId,
        evidenceTitle: resolvedEvidenceTitle || (evidenceUrl ? title : undefined),
        evidenceUrl: evidenceUrl || undefined,
        evidenceCategory,
        evidenceStorageKey,
        evidenceMimeType,
        evidenceFileSize,
      });

      return NextResponse.json(
        { success: true, itemId: result.itemId, evidenceId: result.evidenceId },
        { status: 201 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      category,
      role,
      projectUrl,
      startDate,
      endDate,
      toolsUsed,
      isPublic,
      competencyId,
      evidenceTitle,
      evidenceUrl,
      evidenceCategory,
    } = body;

    if (!title || !description || !category) {
      return NextResponse.json({ success: false, error: "Judul, deskripsi, dan kategori wajib diisi." }, { status: 400 });
    }

    const result = await createPortfolioItem(user.id, {
      title,
      description,
      category,
      role,
      projectUrl,
      startDate,
      endDate,
      toolsUsed,
      isPublic: isPublic === true,
      competencyId,
      evidenceTitle,
      evidenceUrl,
      evidenceCategory,
    });

    return NextResponse.json(
      { success: true, itemId: result.itemId, evidenceId: result.evidenceId },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create portfolio item error:", err);
    return NextResponse.json({ success: false, error: "Gagal menyimpan item portofolio." }, { status: 500 });
  }
}
