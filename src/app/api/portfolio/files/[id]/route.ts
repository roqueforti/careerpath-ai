import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getAuthorizedEvidenceFile } from "@/lib/services/portfolio.service";
import {
  readEvidenceFileFromStorage,
  sanitizeDownloadFilename,
} from "@/lib/storage/evidence-storage";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Sesi autentikasi diperlukan." }, { status: 401 });
    }

    const { id } = await params;
    const authResult = await getAuthorizedEvidenceFile(user.id, user.role, id);

    if (!authResult.allowed || !authResult.evidence) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Akses ditolak." },
        { status: authResult.statusCode || 403 }
      );
    }

    const evid = authResult.evidence;
    if (!evid.storageKey) {
      return NextResponse.json(
        { success: false, error: "Bukti ini berupa tautan eksternal, bukan berkas tersimpan.", externalUrl: evid.fileUrl },
        { status: 400 }
      );
    }

    const buffer = await readEvidenceFileFromStorage(evid.storageKey);
    if (!buffer) {
      return NextResponse.json(
        { success: false, error: "Berkas tidak ditemukan pada penyimpanan." },
        { status: 404 }
      );
    }

    const isDocx = evid.fileType.includes("wordprocessingml");
    const safeName = sanitizeDownloadFilename(evid.title);
    const disposition = isDocx ? "attachment" : "inline";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": evid.fileType || "application/octet-stream",
        "Content-Length": String(buffer.length),
        "Content-Disposition": `${disposition}; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("Secure evidence file fetch error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat dokumen bukti." }, { status: 500 });
  }
}
