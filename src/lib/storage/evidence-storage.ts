import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getDb, isPostgresConfigured } from "@/lib/db/client";

// 4 MB fits safely within Vercel's 4.5 MB Serverless Function request payload cap (leaving headroom for multipart metadata)
export const MAX_EVIDENCE_FILE_SIZE = 4 * 1024 * 1024;

export type EvidenceCategory =
  | "CERTIFICATE"
  | "DOCUMENT"
  | "PROJECT_ARTIFACT"
  | "SUPPORTING_MATERIAL";

export const ALLOWED_EVIDENCE_CATEGORIES: EvidenceCategory[] = [
  "CERTIFICATE",
  "DOCUMENT",
  "PROJECT_ARTIFACT",
  "SUPPORTING_MATERIAL",
];

const ALLOWED_MIME_SPECS: Record<
  string,
  { extensions: string[]; checkMagic: (buf: Buffer) => boolean }
> = {
  "application/pdf": {
    extensions: [".pdf"],
    checkMagic: (buf) => buf.length >= 4 && buf.subarray(0, 4).toString("ascii") === "%PDF",
  },
  "image/png": {
    extensions: [".png"],
    checkMagic: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  "image/jpeg": {
    extensions: [".jpg", ".jpeg"],
    checkMagic: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  "image/webp": {
    extensions: [".webp"],
    checkMagic: (buf) =>
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP",
  },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    extensions: [".docx"],
    checkMagic: (buf) =>
      buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04,
  },
  "text/plain": {
    extensions: [".txt", ".md"],
    checkMagic: (buf) => !buf.includes(0),
  },
  "text/markdown": {
    extensions: [".md", ".txt"],
    checkMagic: (buf) => !buf.includes(0),
  },
};

function getEvidenceStorageRoot(): string {
  return path.resolve(process.cwd(), "storage", "evidence");
}

function shouldUsePostgresBlobStorage(): boolean {
  return isPostgresConfigured() || Boolean(process.env.VERCEL);
}

let blobTableEnsured = false;

async function ensureEvidenceBlobsTable(): Promise<void> {
  if (blobTableEnsured) return;
  const db = getDb();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS evidence_blobs (
      storage_key TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      content_base64 TEXT NOT NULL,
      sha256_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  blobTableEnsured = true;
}

function sanitizePathSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function sanitizeDownloadFilename(name: string): string {
  const cleaned = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.length > 0 ? cleaned.slice(0, 120) : "evidence-file";
}

export async function validateAndSaveEvidenceFile(
  userId: string,
  file: File
): Promise<
  | {
      ok: true;
      storageKey: string;
      mimeType: string;
      fileSize: number;
      originalName: string;
    }
  | {
      ok: false;
      error: string;
    }
> {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, error: "File tidak valid." };
  }

  if (file.size <= 0) {
    return { ok: false, error: "File tidak boleh kosong (0 byte)." };
  }

  if (file.size > MAX_EVIDENCE_FILE_SIZE) {
    return {
      ok: false,
      error: "Ukuran file melebihi batas maksimum 4 MB.",
    };
  }

  const ext = path.extname(file.name || "").toLowerCase();
  let normalizedMime = (file.type || "").toLowerCase().trim();

  if (
    (!normalizedMime || normalizedMime === "application/octet-stream") &&
    (ext === ".md" || ext === ".txt")
  ) {
    normalizedMime = ext === ".md" ? "text/markdown" : "text/plain";
  }

  const spec = ALLOWED_MIME_SPECS[normalizedMime];
  if (!spec) {
    return {
      ok: false,
      error: "Format file tidak diizinkan. Gunakan PDF, PNG, JPG, WEBP, DOCX, TXT, atau MD.",
    };
  }

  if (!spec.extensions.includes(ext)) {
    return {
      ok: false,
      error: `Ekstensi file '${ext || "(tanpa ekstensi)"}' tidak sesuai dengan tipe MIME ${normalizedMime}.`,
    };
  }

  const arrayBuf = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuf);

  if (buffer.length !== file.size || buffer.length > MAX_EVIDENCE_FILE_SIZE) {
    return { ok: false, error: "Validasi ukuran buffer file gagal." };
  }

  if (!spec.checkMagic(buffer)) {
    return {
      ok: false,
      error: "Isi biner file tidak cocok dengan tipe dokumen yang dideklarasikan.",
    };
  }

  if (normalizedMime === "text/plain" || normalizedMime === "text/markdown") {
    const preview = buffer.subarray(0, 8192).toString("utf8").toLowerCase();
    if (preview.includes("<script") || preview.includes("javascript:")) {
      return { ok: false, error: "Konten teks mengandung pola skrip berbahaya yang ditolak." };
    }
  }

  const safeUserDir = sanitizePathSegment(userId);
  const randomName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const storageKey = `${safeUserDir}/${randomName}`;

  if (shouldUsePostgresBlobStorage()) {
    await ensureEvidenceBlobsTable();
    const db = getDb();
    const sha256Hash = crypto.createHash("sha256").update(buffer).digest("hex");
    await db.execute({
      sql: `INSERT INTO evidence_blobs (storage_key, user_id, mime_type, file_size, content_base64, sha256_hash)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT (storage_key) DO UPDATE SET
              mime_type = excluded.mime_type,
              file_size = excluded.file_size,
              content_base64 = excluded.content_base64,
              sha256_hash = excluded.sha256_hash;`,
      args: [
        storageKey,
        userId,
        normalizedMime,
        buffer.length,
        buffer.toString("base64"),
        sha256Hash,
      ],
    });
  } else {
    const root = getEvidenceStorageRoot();
    const targetDir = path.resolve(root, safeUserDir);
    const targetFile = path.resolve(targetDir, randomName);

    if (!targetFile.startsWith(root + path.sep)) {
      return { ok: false, error: "Lokasi penyimpanan tidak sah." };
    }

    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetFile, buffer);
  }

  return {
    ok: true,
    storageKey,
    mimeType: normalizedMime,
    fileSize: buffer.length,
    originalName: sanitizeDownloadFilename(file.name || `evidence${ext}`),
  };
}

export async function readEvidenceFileFromStorage(storageKey: string): Promise<Buffer | null> {
  if (!storageKey || storageKey.includes("..")) return null;

  if (shouldUsePostgresBlobStorage()) {
    try {
      await ensureEvidenceBlobsTable();
      const db = getDb();
      const res = await db.execute({
        sql: `SELECT content_base64 FROM evidence_blobs WHERE storage_key = ? LIMIT 1;`,
        args: [storageKey],
      });
      const b64 = res.rows[0]?.content_base64;
      if (typeof b64 === "string" && b64.length > 0) {
        return Buffer.from(b64, "base64");
      }
    } catch (err) {
      console.error("Postgres evidence blob read warning:", err);
    }
  }

  const root = getEvidenceStorageRoot();
  const resolved = path.resolve(root, storageKey);
  if (!resolved.startsWith(root + path.sep)) {
    return null;
  }

  try {
    return await fs.readFile(resolved);
  } catch {
    return null;
  }
}

export async function deleteEvidenceFileFromStorage(storageKey: string | null | undefined): Promise<void> {
  if (!storageKey || storageKey.includes("..")) return;

  if (shouldUsePostgresBlobStorage()) {
    try {
      await ensureEvidenceBlobsTable();
      const db = getDb();
      await db.execute({
        sql: `DELETE FROM evidence_blobs WHERE storage_key = ?;`,
        args: [storageKey],
      });
    } catch (err) {
      console.error("Postgres evidence blob delete warning:", err);
    }
  }

  const root = getEvidenceStorageRoot();
  const resolved = path.resolve(root, storageKey);
  if (!resolved.startsWith(root + path.sep)) return;

  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore if file already missing on disk
  }
}
