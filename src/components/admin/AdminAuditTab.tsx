"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Download,
  FileJson,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { escapeCsvCell } from "@/lib/admin/validators";
import type { AdminAuditLogItem } from "./types";

interface AdminAuditTabProps {
  language: "id" | "en";
  logs: AdminAuditLogItem[];
  loading: boolean;
  actionFilter: string;
  resourceFilter: string;
  searchQuery: string;
  limit: number;
  onChangeActionFilter: (val: string) => void;
  onChangeResourceFilter: (val: string) => void;
  onChangeSearch: (val: string) => void;
  onChangeLimit: (val: number) => void;
  onRefresh: () => void;
}

const AUDIT_RESOURCE_OPTIONS = [
  "ALL",
  "users",
  "institutions",
  "institution_memberships",
  "mentor_assignments",
  "occupations",
  "competencies",
  "opportunities",
  "auth_sessions",
  "system",
  "evidence_files",
  "ai_conversations",
];

export function AdminAuditTab({
  language,
  logs,
  loading,
  actionFilter,
  resourceFilter,
  searchQuery,
  limit,
  onChangeActionFilter,
  onChangeResourceFilter,
  onChangeSearch,
  onChangeLimit,
  onRefresh,
}: AdminAuditTabProps) {
  const isId = language === "id";
  const t = (idText: string, enText: string) => (isId ? idText : enText);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const uniqueActions = Array.from(new Set(logs.map((l) => l.action))).sort();

  function downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleExportCsv() {
    const header = ["id", "created_at", "actor_name", "actor_email_masked", "action", "resource", "resource_id", "ip_address", "details_json"];
    const rows = logs.map((l) => [
      escapeCsvCell(l.id),
      escapeCsvCell(l.created_at),
      escapeCsvCell(l.user_name ?? "SYSTEM"),
      escapeCsvCell(l.user_email ?? ""),
      escapeCsvCell(l.action),
      escapeCsvCell(l.resource),
      escapeCsvCell(l.resource_id ?? ""),
      escapeCsvCell(l.ip_address ?? ""),
      escapeCsvCell(l.details_json ?? ""),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    downloadFile(csv, `kutub-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8;");
  }

  function handleExportJson() {
    downloadFile(
      JSON.stringify(logs, null, 2),
      `kutub-audit-logs-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json;charset=utf-8;"
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#93C5FD]" />
              {t("Jejak Audit Sistem & Keamanan", "Immutable Security Audit Trail")}
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              {t(
                "Seluruh perubahan RBAC, institusi, katalog, dan aktivitas sensitif direkam beserta IP & email tersamarkan.",
                "Every RBAC update, catalog change, and sensitive action is logged with masked PII and IP metadata."
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              JSON
            </button>
            <button
              type="button"
              onClick={onRefresh}
              aria-label={t("Muat ulang audit log", "Refresh audit logs")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-3.5 py-1.5 text-xs font-bold text-[#09111F] cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              {t("Muat Ulang", "Refresh")}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
          <div className="lg:col-span-5 relative">
            <label htmlFor="audit-search" className="sr-only">
              {t("Cari di audit log", "Search audit logs")}
            </label>
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="audit-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder={t("Cari aksi, pelaku, resource ID, atau JSON...", "Search action, actor, resource ID, or JSON...")}
              className="w-full h-10 pl-10 pr-4 rounded-2xl border border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="audit-resource" className="sr-only">
              {t("Filter resource audit", "Filter audit resource")}
            </label>
            <select
              id="audit-resource"
              value={resourceFilter}
              onChange={(e) => onChangeResourceFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-2xl border border-white/15 bg-[#09111F] text-white"
            >
              {AUDIT_RESOURCE_OPTIONS.map((res) => (
                <option key={res} value={res}>
                  {res === "ALL" ? t("Semua Resource", "All Resources") : res}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="audit-action" className="sr-only">
              {t("Filter aksi audit", "Filter audit action")}
            </label>
            <select
              id="audit-action"
              value={actionFilter}
              onChange={(e) => onChangeActionFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-2xl border border-white/15 bg-[#09111F] text-white"
            >
              <option value="ALL">{t("Semua Aksi", "All Actions")}</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="audit-limit" className="sr-only">
              {t("Batas jumlah baris", "Row limit")}
            </label>
            <select
              id="audit-limit"
              value={limit}
              onChange={(e) => onChangeLimit(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-2xl border border-white/15 bg-[#09111F] text-white font-mono"
            >
              <option value={50}>50 {t("baris", "rows")}</option>
              <option value={100}>100 {t("baris", "rows")}</option>
              <option value={200}>200 {t("baris", "rows")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-3 text-xs text-white/60">
          <span className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#93C5FD]" />
            {t("Menampilkan", "Showing")} <strong className="text-white font-mono">{logs.length}</strong>{" "}
            {t("entri audit terbaru", "recent entries")}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-white/12 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                <th className="py-2.5 pr-3 w-8" aria-label={t("Detail", "Details")} />
                <th className="py-2.5 pr-4">{t("Waktu", "Timestamp")}</th>
                <th className="py-2.5 px-3">{t("Pelaku", "Actor")}</th>
                <th className="py-2.5 px-3">{t("Aksi", "Action")}</th>
                <th className="py-2.5 px-3">{t("Target Resource", "Target Resource")}</th>
                <th className="py-2.5 pl-3 text-right">{t("IP Masked", "Masked IP")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {logs.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/55">
                    {t("Tidak ada log audit yang cocok.", "No matching audit entries found.")}
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isOpen = expandedId === log.id;
                  return (
                    <React.Fragment key={log.id}>
                      <tr
                        onClick={() => setExpandedId(isOpen ? null : log.id)}
                        className="hover:bg-white/[0.04] cursor-pointer"
                      >
                        <td className="py-3 pr-2 text-white/55">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-[#93C5FD]" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[11px] text-white/65 whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString(isId ? "id-ID" : "en-US")}
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-white">{log.user_name || "SYSTEM"}</span>
                          {log.user_email && (
                            <span className="block text-[10px] font-mono text-white/50">{log.user_email}</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#93C5FD]">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-white/80">
                          {log.resource}
                          {log.resource_id && (
                            <span className="text-white/45 ml-1.5">({log.resource_id.slice(0, 18)})</span>
                          )}
                        </td>
                        <td className="py-3 pl-3 text-right font-mono text-[11px] text-white/55">
                          {log.ip_address || "-"}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-white/[0.02]">
                          <td colSpan={6} className="px-4 py-3">
                            <div className="rounded-2xl border border-white/10 bg-[#09111F] p-3 text-[11px] font-mono text-[#93C5FD] overflow-x-auto">
                              <p className="text-white/50 mb-1">
                                Audit ID: {log.id} · Resource ID: {log.resource_id || "-"}
                              </p>
                              <pre className="whitespace-pre-wrap break-all text-white/85">
                                {log.details_json
                                  ? (() => {
                                      try {
                                        return JSON.stringify(JSON.parse(log.details_json), null, 2);
                                      } catch {
                                        return log.details_json;
                                      }
                                    })()
                                  : "{}"}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
