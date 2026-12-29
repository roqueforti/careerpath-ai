import { getDb } from "../db/client";

const SENSITIVE_AUDIT_KEYS = /password|secret|token|cookie|authorization|hash|phone|email|otp/i;

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return "[redacted]";
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

export function maskIpAddress(ip: string | null | undefined): string {
  const raw = ip?.trim();
  if (!raw) return "masked";
  if (raw.includes(".")) {
    const parts = raw.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.***`;
    }
  }
  if (raw.includes(":")) {
    const parts = raw.split(":");
    if (parts.length > 2) {
      return `${parts.slice(0, 3).join(":")}:****`;
    }
  }
  return "masked";
}

function redactAuditValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[truncated]";
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => redactAuditValue(item, depth + 1));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_AUDIT_KEYS.test(key)) {
        if (typeof val === "string" && /email/i.test(key) && val.includes("@")) {
          out[key] = maskEmail(val);
        } else {
          out[key] = "[REDACTED]";
        }
      } else {
        out[key] = redactAuditValue(val, depth + 1);
      }
    }
    return out;
  }
  return value;
}

export async function logAudit(
  userId: string | null,
  action: string,
  resource: string,
  resourceId?: string,
  details?: Record<string, unknown>,
  ipAddress?: string
): Promise<void> {
  try {
    const db = getDb();
    const id = `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const safeDetails = details ? redactAuditValue(details) : null;
    await db.execute({
      sql: `INSERT INTO audit_logs (id, user_id, action, resource, resource_id, details_json, ip_address) 
            VALUES (?, ?, ?, ?, ?, ?, ?);`,
      args: [
        id,
        userId,
        action,
        resource,
        resourceId || null,
        safeDetails ? JSON.stringify(safeDetails) : null,
        maskIpAddress(ipAddress || "127.0.0.1"),
      ],
    });
  } catch (err) {
    console.error("Audit log writing failed:", err);
  }
}

export interface AuditLogQueryOptions {
  limit?: number;
  action?: string;
  resource?: string;
  search?: string;
}

export async function getAuditLogs(
  limitOrOptions: number | AuditLogQueryOptions = 50
): Promise<Array<Record<string, unknown>>> {
  const opts: AuditLogQueryOptions =
    typeof limitOrOptions === "number" ? { limit: limitOrOptions } : limitOrOptions;
  const limit = Math.min(200, Math.max(1, Number(opts.limit ?? 50)));
  const actionFilter = opts.action?.trim();
  const resourceFilter = opts.resource?.trim();
  const searchFilter = opts.search?.trim().toLowerCase();

  const whereClauses: string[] = [];
  const args: Array<string | number> = [];

  if (actionFilter && actionFilter !== "ALL") {
    whereClauses.push("a.action = ?");
    args.push(actionFilter);
  }
  if (resourceFilter && resourceFilter !== "ALL") {
    whereClauses.push("a.resource = ?");
    args.push(resourceFilter);
  }
  if (searchFilter) {
    whereClauses.push(
      "(LOWER(COALESCE(a.action, '')) LIKE ? OR LOWER(COALESCE(a.resource, '')) LIKE ? OR LOWER(COALESCE(a.resource_id, '')) LIKE ? OR LOWER(COALESCE(u.full_name, '')) LIKE ? OR LOWER(COALESCE(a.details_json, '')) LIKE ?)"
    );
    const wildcard = `%${searchFilter}%`;
    args.push(wildcard, wildcard, wildcard, wildcard, wildcard);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";
  args.push(limit);

  const db = getDb();
  const res = await db.execute({
    sql: `SELECT a.*, u.email as user_email, u.full_name as user_name 
          FROM audit_logs a 
          LEFT JOIN users u ON a.user_id = u.id 
          ${whereSql}
          ORDER BY a.created_at DESC 
          LIMIT ?;`,
    args,
  });
  return res.rows.map((row) => {
    const record = { ...row } as Record<string, unknown>;
    if (typeof record.user_email === "string" && record.user_email) {
      record.user_email = maskEmail(record.user_email);
    }
    if (typeof record.ip_address === "string" && record.ip_address) {
      record.ip_address = maskIpAddress(record.ip_address);
    }
    return record;
  });
}
