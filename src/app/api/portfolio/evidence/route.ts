import { NextResponse } from "next/server";
import { attachEvidenceToPortfolioItem, deleteEvidenceFile } from "@/lib/services/portfolio.service";
import { getCurrentUser } from "@/lib/auth/session";
import { MAX_EVIDENCE_FILE_SIZE, validateAndSaveEvidenceFile } from "@/lib/storage/evidence-storage";
import { consumeRateLimit } from "@/lib/services/rate-limit.service";
import { toOverloadHttpResponse, withBulkhead } from "@/lib/resilience/overload-guard";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const rate = await consumeRateLimit(`upload-evidence:${user.id}`, 30, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          retryAfterSeconds: rate.retryAfterSeconds,
          error: "Terlalu banyak unggahan dokumen dalam waktu singkat. Coba beberapa menit lagi.",
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const contentLengthHeader = Number(request.headers.get("content-length") || 0);
    if (contentLengthHeader > MAX_EVIDENCE_FILE_SIZE + 256 * 1024) {
      return NextResponse.json(
        { success: false, code: "PAYLOAD_TOO_LARGE", error: "Ukuran berkas unggahan melebihi batas maksimum 4 MB." },
        { status: 413 }
      );
    }

    return await withBulkhead(
      "file-upload",
      async () => {
        const contentType = request.headers.get("content-type") || "";
        let portfolioItemId = "";
        let title = "";
        let evidenceCategory = "PROJECT_ARTIFACT";
        let competencyId: string | null = null;
        let externalUrl: string | undefined;
        let storageKey: string | undefined;
        let mimeType: string | undefined;
        let fileSize: number | undefined;

        if (contentType.includes("multipart/form-data")) {
          const formData = await request.formData();
          portfolioItemId = String(formData.get("portfolioItemId") || "").trim();
          title = String(formData.get("title") || "").trim();
          evidenceCategory = String(formData.get("evidenceCategory") || "DOCUMENT").trim();
          competencyId = String(formData.get("competencyId") || "").trim() || null;
          const extUrlRaw = String(formData.get("externalUrl") || "").trim();
          if (extUrlRaw) externalUrl = extUrlRaw;

          const fileEntry = formData.get("file");
          if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
            const saved = await validateAndSaveEvidenceFile(user.id, fileEntry);
            if (!saved.ok) {
              return NextResponse.json({ success: false, error: saved.error }, { status: 400 });
            }
            storageKey = saved.storageKey;
            mimeType = saved.mimeType;
            fileSize = saved.fileSize;
            if (!title) title = saved.originalName;
          }
        } else {
          const body = await request.json();
          portfolioItemId = String(body.portfolioItemId || "").trim();
          title = String(body.title || "").trim();
          evidenceCategory = String(body.evidenceCategory || "PROJECT_ARTIFACT").trim();
          competencyId = body.competencyId ? String(body.competencyId) : null;
          externalUrl = body.externalUrl ? String(body.externalUrl).trim() : undefined;
        }

        if (!portfolioItemId || !title) {
          return NextResponse.json(
            { success: false, error: "ID entri portofolio dan judul dokumen bukti wajib diisi." },
            { status: 400 }
          );
        }

        if (externalUrl && !/^https?:\/\//i.test(externalUrl)) {
          return NextResponse.json(
            { success: false, error: "URL bukti eksternal harus diawali http:// atau https://." },
            { status: 400 }
          );
        }

        const result = await attachEvidenceToPortfolioItem(user.id, {
          portfolioItemId,
          title,
          evidenceCategory,
          competencyId,
          storageKey,
          mimeType,
          fileSize,
          externalUrl,
        });

        if (!result.success) {
          return NextResponse.json({ success: false, error: result.error }, { status: 400 });
        }

        return NextResponse.json({ success: true, evidenceId: result.evidenceId }, { status: 201 });
      },
      { maxConcurrent: 10, maxQueue: 15, queueTimeoutMs: 2000, retryAfterSeconds: 4 }
    );
  } catch (err) {
    console.error("Upload evidence error:", err);
    return toOverloadHttpResponse(err, "Gagal mengunggah bukti dokumen.");
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "ID bukti diperlukan." }, { status: 400 });
    }

    const result = await deleteEvidenceFile(user.id, id);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete evidence error:", err);
    return NextResponse.json({ success: false, error: "Gagal menghapus bukti." }, { status: 500 });
  }
}
