import { getDb } from "../db/client";
import { recalculateCareerMaturity } from "./analytics.service";
import { logAudit } from "./audit.service";
import {
  ALLOWED_EVIDENCE_CATEGORIES,
  deleteEvidenceFileFromStorage,
  EvidenceCategory,
} from "../storage/evidence-storage";

export type PortfolioCategory = "PROJECT" | "CERTIFICATE" | "EXPERIENCE" | "ORGANIZATION" | "WRITING";

export const ALLOWED_PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  "PROJECT",
  "CERTIFICATE",
  "EXPERIENCE",
  "ORGANIZATION",
  "WRITING",
];

export function normalizePortfolioCategory(input: string | undefined): PortfolioCategory {
  const upper = (input || "").toUpperCase().trim();
  if (ALLOWED_PORTFOLIO_CATEGORIES.includes(upper as PortfolioCategory)) {
    return upper as PortfolioCategory;
  }
  if (upper === "CERTIFICATION") return "CERTIFICATE";
  if (upper === "INTERNSHIP") return "EXPERIENCE";
  return "PROJECT";
}

export function normalizeEvidenceCategory(input: string | undefined): EvidenceCategory {
  const upper = (input || "").toUpperCase().trim();
  if (ALLOWED_EVIDENCE_CATEGORIES.includes(upper as EvidenceCategory)) {
    return upper as EvidenceCategory;
  }
  return "PROJECT_ARTIFACT";
}

export interface EvidenceItemDetail {
  id: string;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  evidenceCategory: string;
  hasStoredFile: boolean;
  validationStatus: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewFeedback?: string | null;
  activityId?: string | null;
  competencyId?: string | null;
  competencyName?: string | null;
  createdAt: string;
}

export interface PortfolioItemDetail {
  id: string;
  portfolioId: string;
  userId: string;
  title: string;
  description: string;
  category: PortfolioCategory;
  role?: string | null;
  projectUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  toolsUsed: string[];
  isPublic: boolean;
  createdAt: string;
  competencies: Array<{ id: string; name: string; code: string; tier: string }>;
  evidence: EvidenceItemDetail[];
}

export interface UserPortfolioData {
  portfolioId: string;
  ownerName: string;
  ownerEducationLevel: string;
  ownerSchoolName?: string | null;
  ownerStudyProgram?: string | null;
  ownerTargetCareerTitle?: string | null;
  title: string;
  summary: string;
  isPublic: boolean;
  items: PortfolioItemDetail[];
}

export interface SkillPassportSummary {
  claimedCompetencies: Array<{ id: string; name: string; code: string; category: string }>;
  evidenceBackedCompetencies: Array<{
    id: string;
    name: string;
    code: string;
    category: string;
    evidenceId?: string;
    evidenceTitle: string;
    evidenceUrl?: string;
    hasStoredFile?: boolean;
    portfolioItemTitle?: string | null;
  }>;
  mentorValidatedCompetencies: Array<{
    id: string;
    name: string;
    code: string;
    category: string;
    validatedAt: string;
    mentorName?: string;
    evidenceId?: string;
    evidenceTitle?: string;
    evidenceUrl?: string;
    hasStoredFile?: boolean;
  }>;
  developmentHistory: Array<{
    id: string;
    title: string;
    planTitle: string;
    status: string;
    targetDate: string;
    competencyName?: string | null;
  }>;
}

export async function getUserPortfolio(userId: string): Promise<UserPortfolioData> {
  const db = getDb();

  let portRes = await db.execute({
    sql: `SELECT * FROM portfolios WHERE user_id = ?;`,
    args: [userId],
  });

  if (portRes.rows.length === 0) {
    const portId = `port-${userId}`;
    await db.execute({
      sql: `INSERT INTO portfolios (id, user_id, title, summary, is_public) VALUES (?, ?, 'Portofolio Karier Saya', 'Kumpulan proyek, pencapaian, dan karya bukti kompetensi.', 0);`,
      args: [portId, userId],
    });
    portRes = await db.execute({
      sql: `SELECT * FROM portfolios WHERE user_id = ?;`,
      args: [userId],
    });
  }

  const port = portRes.rows[0];
  const portId = String(port.id);

  const [ownerRes, itemsRes, evidRes, compRes] = await Promise.all([
    db.execute({
      sql: `SELECT u.full_name, p.education_level, p.school_name, p.study_program, o.title as target_career_title
            FROM users u
            JOIN profiles p ON u.id = p.id
            LEFT JOIN occupations o ON p.target_career_id = o.id
            WHERE u.id = ?;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT * FROM portfolio_items WHERE portfolio_id = ? ORDER BY created_at DESC;`,
      args: [portId],
    }),
    db.execute({
      sql: `SELECT ef.*, ce.competency_id as linked_comp_id, c.name as linked_comp_name
            FROM evidence_files ef
            LEFT JOIN competency_evidence ce ON ce.evidence_file_id = ef.id
            LEFT JOIN competencies c ON ce.competency_id = c.id
            WHERE ef.user_id = ?
            ORDER BY ef.created_at DESC;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT ce.evidence_file_id, ce.tier, c.id, c.name, c.code
            FROM competency_evidence ce
            JOIN competencies c ON ce.competency_id = c.id
            WHERE ce.user_id = ?;`,
      args: [userId],
    }),
  ]);

  const evidenceByItem = new Map<string, EvidenceItemDetail[]>();
  const evidenceCompByEvid = new Map<string, { id: string; name: string; code: string; tier: string }>();

  for (const cr of compRes.rows) {
    if (cr.evidence_file_id) {
      evidenceCompByEvid.set(String(cr.evidence_file_id), {
        id: String(cr.id),
        name: String(cr.name),
        code: String(cr.code),
        tier: String(cr.tier),
      });
    }
  }

  for (const e of evidRes.rows) {
    const itemId = e.portfolio_item_id ? String(e.portfolio_item_id) : "";
    if (!itemId) continue;
    const evidId = String(e.id);
    const hasStored = Boolean(e.storage_key);
    const list = evidenceByItem.get(itemId) ?? [];
    list.push({
      id: evidId,
      title: String(e.title),
      fileUrl: hasStored ? `/api/portfolio/files/${evidId}` : String(e.file_url),
      fileType: String(e.file_type),
      fileSize: Number(e.file_size ?? 0),
      evidenceCategory: String(e.evidence_category || "PROJECT_ARTIFACT"),
      hasStoredFile: hasStored,
      validationStatus: String(e.validation_status),
      reviewedBy: e.reviewed_by ? String(e.reviewed_by) : null,
      reviewedAt: e.reviewed_at ? String(e.reviewed_at) : null,
      reviewFeedback: e.review_feedback ? String(e.review_feedback) : null,
      activityId: e.activity_id ? String(e.activity_id) : null,
      competencyId: e.linked_comp_id ? String(e.linked_comp_id) : null,
      competencyName: e.linked_comp_name ? String(e.linked_comp_name) : null,
      createdAt: String(e.created_at),
    });
    evidenceByItem.set(itemId, list);
  }

  const items: PortfolioItemDetail[] = itemsRes.rows.map((item) => {
    const itemId = String(item.id);
    const itemEvid = evidenceByItem.get(itemId) ?? [];
    const itemCompsMap = new Map<string, { id: string; name: string; code: string; tier: string }>();
    for (const ev of itemEvid) {
      const c = evidenceCompByEvid.get(ev.id);
      if (c) itemCompsMap.set(c.id, c);
    }

    return {
      id: itemId,
      portfolioId: portId,
      userId,
      title: String(item.title),
      description: String(item.description),
      category: normalizePortfolioCategory(String(item.category)),
      role: item.role ? String(item.role) : null,
      projectUrl: item.project_url ? String(item.project_url) : null,
      startDate: item.start_date ? String(item.start_date) : null,
      endDate: item.end_date ? String(item.end_date) : null,
      toolsUsed: item.tools_used
        ? String(item.tools_used)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      isPublic: Boolean(item.is_public),
      createdAt: String(item.created_at),
      competencies: Array.from(itemCompsMap.values()),
      evidence: itemEvid,
    };
  });

  const ownerRow = ownerRes.rows[0];
  return {
    portfolioId: portId,
    ownerName: ownerRow ? String(ownerRow.full_name) : "Pengguna CareerPath",
    ownerEducationLevel: ownerRow ? String(ownerRow.education_level) : "MAHASISWA",
    ownerSchoolName: ownerRow?.school_name ? String(ownerRow.school_name) : null,
    ownerStudyProgram: ownerRow?.study_program ? String(ownerRow.study_program) : null,
    ownerTargetCareerTitle: ownerRow?.target_career_title ? String(ownerRow.target_career_title) : null,
    title: String(port.title),
    summary: String(port.summary || ""),
    isPublic: Boolean(port.is_public),
    items,
  };
}

export async function updatePortfolioSettings(
  userId: string,
  updates: { title?: string; summary?: string; isPublic?: boolean }
): Promise<{ success: boolean }> {
  const db = getDb();
  const port = await getUserPortfolio(userId);

  await db.execute({
    sql: `UPDATE portfolios SET title = ?, summary = ?, is_public = ? WHERE id = ? AND user_id = ?;`,
    args: [
      updates.title?.trim() || port.title,
      updates.summary !== undefined ? updates.summary.trim() : port.summary,
      updates.isPublic !== undefined ? (updates.isPublic ? 1 : 0) : port.isPublic ? 1 : 0,
      port.portfolioId,
      userId,
    ],
  });

  await logAudit(userId, "PORTFOLIO_UPDATED", "portfolios", port.portfolioId);
  return { success: true };
}

export async function createPortfolioItem(
  userId: string,
  data: {
    title: string;
    description: string;
    category: string;
    role?: string;
    projectUrl?: string;
    startDate?: string;
    endDate?: string;
    toolsUsed?: string;
    isPublic?: boolean;
    competencyId?: string | null;
    evidenceTitle?: string;
    evidenceUrl?: string;
    evidenceCategory?: string;
    evidenceStorageKey?: string;
    evidenceMimeType?: string;
    evidenceFileSize?: number;
    activityId?: string | null;
  }
): Promise<{ success: boolean; itemId?: string; evidenceId?: string }> {
  const db = getDb();
  const port = await getUserPortfolio(userId);

  const itemId = `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const resolvedCategory = normalizePortfolioCategory(data.category);

  await db.execute({
    sql: `INSERT INTO portfolio_items (id, portfolio_id, user_id, title, description, category, role, project_url, start_date, end_date, tools_used, is_public) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    args: [
      itemId,
      port.portfolioId,
      userId,
      data.title.trim(),
      data.description.trim(),
      resolvedCategory,
      data.role?.trim() || null,
      data.projectUrl?.trim() || null,
      data.startDate?.trim() || null,
      data.endDate?.trim() || null,
      data.toolsUsed?.trim() || "",
      data.isPublic === true ? 1 : 0,
    ],
  });

  let createdEvidenceId: string | undefined;

  if (data.evidenceStorageKey || (data.evidenceTitle && data.evidenceUrl)) {
    const evidId = `evid-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    createdEvidenceId = evidId;
    const isFile = Boolean(data.evidenceStorageKey);
    const resolvedEvidCategory = normalizeEvidenceCategory(data.evidenceCategory);

    await db.execute({
      sql: `INSERT INTO evidence_files (id, user_id, portfolio_item_id, activity_id, title, file_url, file_type, file_size, validation_status, evidence_category, storage_key) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNREVIEWED', ?, ?);`,
      args: [
        evidId,
        userId,
        itemId,
        data.activityId || null,
        (data.evidenceTitle || data.title).trim(),
        isFile ? `/api/portfolio/files/${evidId}` : String(data.evidenceUrl),
        isFile ? data.evidenceMimeType || "application/octet-stream" : "link/external",
        isFile ? Number(data.evidenceFileSize || 0) : 1024,
        resolvedEvidCategory,
        data.evidenceStorageKey || null,
      ],
    });

    if (data.competencyId) {
      await db.execute({
        sql: `INSERT OR REPLACE INTO competency_evidence (id, user_id, competency_id, evidence_file_id, tier) 
              VALUES (?, ?, ?, ?, 'EVIDENCE_BACKED');`,
        args: [`ce-${userId}-${data.competencyId}`, userId, data.competencyId, evidId],
      });
    }
  } else if (data.competencyId) {
    // Link competency as CLAIMED if no evidence file/link provided yet
    await claimCompetency(userId, data.competencyId);
  }

  await logAudit(userId, "PORTFOLIO_ITEM_CREATED", "portfolio_items", itemId, {
    title: data.title,
    category: resolvedCategory,
  });
  await recalculateCareerMaturity(userId);
  return { success: true, itemId, evidenceId: createdEvidenceId };
}

export async function updatePortfolioItem(
  userId: string,
  itemId: string,
  updates: {
    title?: string;
    description?: string;
    category?: string;
    role?: string | null;
    projectUrl?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    toolsUsed?: string;
    isPublic?: boolean;
  }
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT * FROM portfolio_items WHERE id = ?;`,
    args: [itemId],
  });

  if (existing.rows.length === 0) {
    return { success: false, error: "Entri portofolio tidak ditemukan." };
  }
  const row = existing.rows[0];
  if (String(row.user_id) !== userId) {
    return { success: false, error: "Akses ditolak." };
  }

  const nextCategory = updates.category
    ? normalizePortfolioCategory(updates.category)
    : normalizePortfolioCategory(String(row.category));

  await db.execute({
    sql: `UPDATE portfolio_items
          SET title = ?, description = ?, category = ?, role = ?, project_url = ?, start_date = ?, end_date = ?, tools_used = ?, is_public = ?
          WHERE id = ? AND user_id = ?;`,
    args: [
      updates.title?.trim() || String(row.title),
      updates.description?.trim() || String(row.description),
      nextCategory,
      updates.role !== undefined ? updates.role?.trim() || null : row.role ? String(row.role) : null,
      updates.projectUrl !== undefined
        ? updates.projectUrl?.trim() || null
        : row.project_url
          ? String(row.project_url)
          : null,
      updates.startDate !== undefined
        ? updates.startDate?.trim() || null
        : row.start_date
          ? String(row.start_date)
          : null,
      updates.endDate !== undefined
        ? updates.endDate?.trim() || null
        : row.end_date
          ? String(row.end_date)
          : null,
      updates.toolsUsed !== undefined ? updates.toolsUsed.trim() : String(row.tools_used || ""),
      updates.isPublic !== undefined ? (updates.isPublic ? 1 : 0) : Number(row.is_public ?? 1),
      itemId,
      userId,
    ],
  });

  await logAudit(userId, "PORTFOLIO_ITEM_UPDATED", "portfolio_items", itemId);
  return { success: true };
}

export async function deletePortfolioItem(
  userId: string,
  itemId: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT user_id FROM portfolio_items WHERE id = ?;`,
    args: [itemId],
  });

  if (existing.rows.length === 0) {
    return { success: false, error: "Entri portofolio tidak ditemukan." };
  }
  if (String(existing.rows[0].user_id) !== userId) {
    return { success: false, error: "Akses ditolak." };
  }

  const evidRes = await db.execute({
    sql: `SELECT storage_key FROM evidence_files WHERE portfolio_item_id = ? AND user_id = ?;`,
    args: [itemId, userId],
  });
  for (const row of evidRes.rows) {
    if (row.storage_key) {
      await deleteEvidenceFileFromStorage(String(row.storage_key));
    }
  }

  await db.execute({
    sql: `DELETE FROM portfolio_items WHERE id = ? AND user_id = ?;`,
    args: [itemId, userId],
  });

  await logAudit(userId, "PORTFOLIO_ITEM_DELETED", "portfolio_items", itemId);
  await recalculateCareerMaturity(userId);
  return { success: true };
}

export async function attachEvidenceToPortfolioItem(
  userId: string,
  data: {
    portfolioItemId: string;
    title: string;
    evidenceCategory?: string;
    competencyId?: string | null;
    activityId?: string | null;
    storageKey?: string;
    mimeType?: string;
    fileSize?: number;
    externalUrl?: string;
  }
): Promise<{ success: boolean; evidenceId?: string; error?: string }> {
  const db = getDb();
  const itemCheck = await db.execute({
    sql: `SELECT user_id FROM portfolio_items WHERE id = ?;`,
    args: [data.portfolioItemId],
  });

  if (itemCheck.rows.length === 0 || String(itemCheck.rows[0].user_id) !== userId) {
    return { success: false, error: "Entri portofolio tidak ditemukan atau akses ditolak." };
  }

  if (!data.storageKey && !data.externalUrl) {
    return { success: false, error: "File unggahan atau URL bukti diperlukan." };
  }

  const evidId = `evid-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const isFile = Boolean(data.storageKey);
  const resolvedCategory = normalizeEvidenceCategory(data.evidenceCategory);

  await db.execute({
    sql: `INSERT INTO evidence_files (id, user_id, portfolio_item_id, activity_id, title, file_url, file_type, file_size, validation_status, evidence_category, storage_key)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNREVIEWED', ?, ?);`,
    args: [
      evidId,
      userId,
      data.portfolioItemId,
      data.activityId || null,
      data.title.trim(),
      isFile ? `/api/portfolio/files/${evidId}` : String(data.externalUrl),
      isFile ? data.mimeType || "application/octet-stream" : "link/external",
      isFile ? Number(data.fileSize || 0) : 1024,
      resolvedCategory,
      data.storageKey || null,
    ],
  });

  if (data.competencyId) {
    await db.execute({
      sql: `INSERT OR REPLACE INTO competency_evidence (id, user_id, competency_id, evidence_file_id, tier)
            VALUES (?, ?, ?, ?, 'EVIDENCE_BACKED');`,
      args: [`ce-${userId}-${data.competencyId}`, userId, data.competencyId, evidId],
    });
  }

  await logAudit(userId, "EVIDENCE_UPLOADED", "evidence_files", evidId, {
    portfolioItemId: data.portfolioItemId,
    category: resolvedCategory,
    isFile,
  });
  await recalculateCareerMaturity(userId);

  return { success: true, evidenceId: evidId };
}

export async function deleteEvidenceFile(
  userId: string,
  evidenceId: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT user_id, storage_key FROM evidence_files WHERE id = ?;`,
    args: [evidenceId],
  });

  if (existing.rows.length === 0) {
    return { success: false, error: "Bukti tidak ditemukan." };
  }
  if (String(existing.rows[0].user_id) !== userId) {
    return { success: false, error: "Akses ditolak." };
  }

  if (existing.rows[0].storage_key) {
    await deleteEvidenceFileFromStorage(String(existing.rows[0].storage_key));
  }

  await db.execute({
    sql: `DELETE FROM evidence_files WHERE id = ? AND user_id = ?;`,
    args: [evidenceId, userId],
  });

  await logAudit(userId, "EVIDENCE_DELETED", "evidence_files", evidenceId);
  await recalculateCareerMaturity(userId);
  return { success: true };
}

export async function getAuthorizedEvidenceFile(
  requesterId: string,
  requesterRole: string,
  evidenceId: string
): Promise<{
  allowed: boolean;
  statusCode?: number;
  error?: string;
  evidence?: {
    id: string;
    title: string;
    fileType: string;
    fileUrl: string;
    storageKey: string | null;
    isPublic: boolean;
  };
}> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT ef.*, pi.is_public as item_public, p.is_public as portfolio_public
          FROM evidence_files ef
          LEFT JOIN portfolio_items pi ON ef.portfolio_item_id = pi.id
          LEFT JOIN portfolios p ON pi.portfolio_id = p.id
          WHERE ef.id = ?;`,
    args: [evidenceId],
  });

  if (res.rows.length === 0) {
    return { allowed: false, statusCode: 404, error: "Dokumen bukti tidak ditemukan." };
  }

  const row = res.rows[0];
  const ownerId = String(row.user_id);

  if (requesterId !== ownerId) {
    const allowed = await canAccessUserPortfolio(requesterId, requesterRole, ownerId);
    if (!allowed) {
      return {
        allowed: false,
        statusCode: 403,
        error: "Akses ditolak: Anda tidak berwenang mengunduh dokumen bukti ini.",
      };
    }
  }

  return {
    allowed: true,
    evidence: {
      id: String(row.id),
      title: String(row.title),
      fileType: String(row.file_type),
      fileUrl: String(row.file_url),
      storageKey: row.storage_key ? String(row.storage_key) : null,
      isPublic: Boolean(row.item_public) && Boolean(row.portfolio_public),
    },
  };
}

export async function claimCompetency(
  userId: string,
  competencyId: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  const existing = await db.execute({
    sql: `SELECT tier FROM competency_evidence WHERE user_id = ? AND competency_id = ?;`,
    args: [userId, competencyId],
  });

  if (existing.rows.length > 0) {
    return { success: true };
  }

  const compCheck = await db.execute({
    sql: `SELECT id FROM competencies WHERE id = ?;`,
    args: [competencyId],
  });
  if (compCheck.rows.length === 0) {
    return { success: false, error: "Kompetensi tidak ditemukan." };
  }

  await db.execute({
    sql: `INSERT INTO competency_evidence (id, user_id, competency_id, evidence_file_id, tier)
          VALUES (?, ?, ?, NULL, 'CLAIMED');`,
    args: [`ce-${userId}-${competencyId}`, userId, competencyId],
  });

  await recalculateCareerMaturity(userId);
  return { success: true };
}

export async function canAccessUserPortfolio(
  currentUserId: string,
  currentUserRole: string,
  targetUserId: string
): Promise<boolean> {
  if (currentUserId === targetUserId) return true;
  if (currentUserRole === "PLATFORM_ADMIN") return true;

  const db = getDb();
  if (currentUserRole === "MENTOR") {
    const [check, privacyCheck] = await Promise.all([
      db.execute({
        sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
        args: [currentUserId, targetUserId],
      }),
      db.execute({
        sql: `SELECT mentor_access_enabled FROM user_settings WHERE user_id = ? LIMIT 1;`,
        args: [targetUserId],
      }),
    ]);
    const mentorAccessAllowed =
      privacyCheck.rows.length === 0 || Number(privacyCheck.rows[0].mentor_access_enabled ?? 1) !== 0;
    return check.rows.length > 0 && mentorAccessAllowed;
  }

  if (currentUserRole === "INSTITUTION_ADMIN") {
    const check = await db.execute({
      sql: `SELECT 1 FROM institution_memberships im1
            JOIN institution_memberships im2 ON im1.institution_id = im2.institution_id
            WHERE im1.user_id = ? AND im1.member_role = 'ADMIN' AND im2.user_id = ?;`,
      args: [currentUserId, targetUserId],
    });
    return check.rows.length > 0;
  }

  return false;
}

export async function reviewEvidence(
  mentorId: string,
  evidenceId: string,
  status: "VALIDATED" | "REJECTED",
  feedback: string,
  mentorRole?: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();

  const evidRes = await db.execute({
    sql: `SELECT e.*, u.full_name as student_name 
          FROM evidence_files e 
          JOIN users u ON e.user_id = u.id 
          WHERE e.id = ?;`,
    args: [evidenceId],
  });

  if (evidRes.rows.length === 0) return { success: false, error: "Dokumen bukti tidak ditemukan." };
  const evid = evidRes.rows[0];
  const studentId = String(evid.user_id);

  if (mentorRole !== "PLATFORM_ADMIN") {
    const assignCheck = await db.execute({
      sql: `SELECT 1 FROM mentor_assignments WHERE mentor_id = ? AND mentee_id = ? AND status = 'ACTIVE';`,
      args: [mentorId, studentId],
    });
    if (assignCheck.rows.length === 0) {
      return {
        success: false,
        error: "Akses ditolak: Anda tidak memiliki penugasan bimbingan aktif untuk siswa ini.",
      };
    }
  }

  await db.execute({
    sql: `UPDATE evidence_files 
          SET validation_status = ?, reviewed_by = ?, reviewed_at = datetime('now'), review_feedback = ? 
          WHERE id = ?;`,
    args: [status, mentorId, feedback, evidenceId],
  });

  if (status === "VALIDATED") {
    await db.execute({
      sql: `UPDATE competency_evidence 
            SET tier = 'MENTOR_VALIDATED', validated_at = datetime('now') 
            WHERE evidence_file_id = ?;`,
      args: [evidenceId],
    });
  }

  const notifId = `notif-${Date.now()}`;
  await db.execute({
    sql: `INSERT INTO notifications (id, user_id, type, title, message, link_url) 
          VALUES (?, ?, 'EVIDENCE_VALIDATED', ?, ?, '/portfolio');`,
    args: [
      notifId,
      studentId,
      status === "VALIDATED" ? "Bukti Portofolio Tervalidasi" : "Revisi Diperlukan pada Bukti Portofolio",
      `Mentor telah ${status === "VALIDATED" ? "menyetujui" : "memberikan catatan pada"} bukti '${evid.title}': ${feedback}`,
    ],
  });

  await logAudit(mentorId, "EVIDENCE_REVIEWED", "evidence_files", evidenceId, { status, studentId });
  await recalculateCareerMaturity(studentId);

  return { success: true };
}

export async function getSkillPassport(userId: string): Promise<SkillPassportSummary> {
  const db = getDb();
  const [res, devRes] = await Promise.all([
    db.execute({
      sql: `SELECT ce.*, c.name as competency_name, c.code as competency_code, c.category, 
                   ef.id as evid_id, ef.title as evidence_title, ef.file_url, ef.storage_key,
                   pi.title as portfolio_item_title, m.full_name as mentor_name 
            FROM competency_evidence ce 
            JOIN competencies c ON ce.competency_id = c.id 
            LEFT JOIN evidence_files ef ON ce.evidence_file_id = ef.id 
            LEFT JOIN portfolio_items pi ON ef.portfolio_item_id = pi.id
            LEFT JOIN users m ON ef.reviewed_by = m.id 
            WHERE ce.user_id = ? 
            ORDER BY c.name ASC;`,
      args: [userId],
    }),
    db.execute({
      sql: `SELECT da.id, da.title, da.status, da.target_date, dp.title as plan_title, c.name as competency_name
            FROM development_activities da
            JOIN development_plans dp ON da.plan_id = dp.id
            LEFT JOIN competencies c ON da.competency_id = c.id
            WHERE dp.user_id = ?
            ORDER BY CASE da.status WHEN 'COMPLETED' THEN 1 WHEN 'IN_PROGRESS' THEN 2 ELSE 3 END, da.target_date DESC
            LIMIT 12;`,
      args: [userId],
    }),
  ]);

  const claimed: SkillPassportSummary["claimedCompetencies"] = [];
  const evidenceBacked: SkillPassportSummary["evidenceBackedCompetencies"] = [];
  const mentorValidated: SkillPassportSummary["mentorValidatedCompetencies"] = [];

  for (const row of res.rows) {
    const comp = {
      id: String(row.competency_id),
      name: String(row.competency_name),
      code: String(row.competency_code),
      category: String(row.category),
    };
    const evidId = row.evid_id ? String(row.evid_id) : undefined;
    const hasStoredFile = Boolean(row.storage_key);
    const resolvedUrl = evidId && hasStoredFile
      ? `/api/portfolio/files/${evidId}`
      : row.file_url
        ? String(row.file_url)
        : undefined;

    if (row.tier === "MENTOR_VALIDATED") {
      mentorValidated.push({
        ...comp,
        validatedAt: String(row.validated_at || "Tervalidasi"),
        mentorName: row.mentor_name ? String(row.mentor_name) : undefined,
        evidenceId: evidId,
        evidenceTitle: row.evidence_title ? String(row.evidence_title) : undefined,
        evidenceUrl: resolvedUrl,
        hasStoredFile,
      });
    } else if (row.tier === "EVIDENCE_BACKED") {
      evidenceBacked.push({
        ...comp,
        evidenceId: evidId,
        evidenceTitle: String(row.evidence_title || "Bukti Karya"),
        evidenceUrl: resolvedUrl,
        hasStoredFile,
        portfolioItemTitle: row.portfolio_item_title ? String(row.portfolio_item_title) : null,
      });
    } else {
      claimed.push(comp);
    }
  }

  return {
    claimedCompetencies: claimed,
    evidenceBackedCompetencies: evidenceBacked,
    mentorValidatedCompetencies: mentorValidated,
    developmentHistory: devRes.rows.map((d) => ({
      id: String(d.id),
      title: String(d.title),
      planTitle: String(d.plan_title),
      status: String(d.status),
      targetDate: String(d.target_date),
      competencyName: d.competency_name ? String(d.competency_name) : null,
    })),
  };
}
