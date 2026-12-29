"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Briefcase,
  Building2,
  Compass,
  Database,
  FileCheck2,
  Layers,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import type { AdminMaintenanceAction } from "@/lib/admin/validators";
import type {
  AdminExtendedStats,
  AdminStatsSummary,
  SystemStatusSnapshot,
} from "./types";

interface AdminOverviewTabProps {
  language: "id" | "en";
  stats: AdminStatsSummary | null;
  extended: AdminExtendedStats | null;
  systemStatus: SystemStatusSnapshot | null;
  maintenanceBusy: AdminMaintenanceAction | null;
  maintenanceFeedback: string | null;
  onRunMaintenance: (action: AdminMaintenanceAction) => void;
  onNavigateTab: (tab: "users" | "institutions" | "catalog" | "audit") => void;
  onRefreshTelemetry: () => void;
}

export function AdminOverviewTab({
  language,
  stats,
  extended,
  systemStatus,
  maintenanceBusy,
  maintenanceFeedback,
  onRunMaintenance,
  onNavigateTab,
  onRefreshTelemetry,
}: AdminOverviewTabProps) {
  const isId = language === "id";
  const t = (idText: string, enText: string) => (isId ? idText : enText);

  const maturity = extended?.maturityDistribution ?? {
    EXPLORE: 0,
    PLAN: 0,
    DEVELOP: 0,
    READY: 0,
  };
  const maturityTotal = Math.max(
    1,
    maturity.EXPLORE + maturity.PLAN + maturity.DEVELOP + maturity.READY
  );

  const roleBreakdown = [
    {
      label: t("Peserta Didik", "Students"),
      count: stats?.totalStudents ?? 0,
      color: "bg-[#60A5FA]",
    },
    {
      label: t("Mentor", "Mentors"),
      count: stats?.totalMentors ?? 0,
      color: "bg-emerald-400",
    },
    {
      label: t("Admin Institusi", "Institution Admins"),
      count: extended?.totalInstitutionAdmins ?? 0,
      color: "bg-[#FDE68A]",
    },
    {
      label: t("Platform Admin", "Platform Admins"),
      count: extended?.totalPlatformAdmins ?? 0,
      color: "bg-violet-400",
    },
  ];
  const totalUsersSafe = Math.max(1, stats?.totalUsers ?? 0);

  return (
    <div className="space-y-6">
      {/* Row 1: Role Mix, Maturity L1-L4 & Operational Integrity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card A: Account Composition & Verification */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                {t("Komposisi Pengguna", "User Governance")}
              </p>
              <h2 className="text-lg font-bold text-white mt-0.5">
                {t("Distribusi Role & Verifikasi", "Roles & Email Verification")}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("users")}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#93C5FD] hover:bg-white/10 transition-colors cursor-pointer"
            >
              {t("Kelola", "Manage")}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {roleBreakdown.map((item) => {
              const pct = Math.round((item.count / totalUsersSafe) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/80 font-medium">{item.label}</span>
                    <span className="font-mono text-white font-semibold">
                      {item.count} <span className="text-white/45">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${Math.min(100, Math.max(pct > 0 ? 4 : 0, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-white/60">
                {t("Email Terverifikasi", "Verified Emails")}
              </p>
              <p className="text-xl font-bold text-emerald-300 mt-0.5 font-mono">
                {extended?.verifiedUsers ?? "--"}
                <span className="text-xs font-normal text-white/50 ml-1.5">
                  / {stats?.totalUsers ?? "--"}
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-white/60">
                {t("Sesi Aktif Saat Ini", "Live Active Sessions")}
              </p>
              <p className="text-xl font-bold text-[#93C5FD] mt-0.5 font-mono">
                {extended?.activeSessions ?? "--"}
              </p>
            </div>
          </div>
        </section>

        {/* Card B: National Career Maturity Distribution L1-L4 */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
              {t("Progres Nasional L1–L4", "National Readiness L1–L4")}
            </p>
            <h2 className="text-lg font-bold text-white mt-0.5">
              {t("Distribusi Kematangan Karier", "Career Maturity Pipeline")}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { key: "EXPLORE", label: "L1 · EXPLORE", color: "text-sky-300 border-sky-400/25 bg-sky-500/10" },
              { key: "PLAN", label: "L2 · PLAN", color: "text-indigo-200 border-indigo-400/25 bg-indigo-500/10" },
              { key: "DEVELOP", label: "L3 · DEVELOP", color: "text-[#FDE68A] border-amber-400/25 bg-amber-500/10" },
              { key: "READY", label: "L4 · READY", color: "text-emerald-300 border-emerald-400/25 bg-emerald-500/10" },
            ].map((stage) => {
              const count = maturity[stage.key as keyof typeof maturity];
              const pct = Math.round((count / maturityTotal) * 100);
              return (
                <div
                  key={stage.key}
                  className={`rounded-2xl border p-3.5 ${stage.color}`}
                >
                  <p className="text-[11px] font-bold tracking-wider uppercase">
                    {stage.label}
                  </p>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-2xl font-bold text-white font-mono">
                      {count}
                    </span>
                    <span className="text-xs font-mono opacity-80">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10">
            <p className="text-xs font-semibold text-white/75 mb-2">
              {t("Sebaran Jenjang Pendidikan", "Education Level Mix")}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(extended?.educationDistribution ?? []).slice(0, 7).map((item) => (
                <span
                  key={item.level}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] text-white/80"
                >
                  <span className="font-semibold text-[#93C5FD]">{item.level}</span>
                  <span className="font-mono text-white/60">{item.count}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Card C: Pipeline Operational Health */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                {t("Operasional Modul", "Module Throughput")}
              </p>
              <h2 className="text-lg font-bold text-white mt-0.5">
                {t("Antrean & Aktivitas Sistem", "Queues & Live Output")}
              </h2>
            </div>
            <Activity className="w-5 h-5 text-emerald-300 shrink-0" />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 text-white/80">
                <Target className="w-4 h-4 text-[#93C5FD]" />
                {t("Asesmen RIASEC Selesai", "Evaluated Assessments")}
              </span>
              <span className="font-mono font-bold text-white">
                {extended?.evaluatedAttempts ?? 0} / {extended?.totalAttempts ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 text-white/80">
                <FileCheck2 className="w-4 h-4 text-amber-300" />
                {t("Bukti Menunggu Validasi", "Pending Portfolio Evidence")}
              </span>
              <span className="font-mono font-bold text-amber-200">
                {extended?.pendingEvidences ?? 0}{" "}
                <span className="text-white/45 font-normal">
                  ({extended?.validatedEvidences ?? 0} {t("sah", "valid")})
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 text-white/80">
                <Briefcase className="w-4 h-4 text-emerald-300" />
                {t("Peluang Aktif / Nonaktif", "Active / Inactive Opportunities")}
              </span>
              <span className="font-mono font-bold text-white">
                <span className="text-emerald-300">{extended?.activeOpportunities ?? 0}</span>
                {" / "}
                <span className="text-white/50">{extended?.inactiveOpportunities ?? 0}</span>
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 text-white/80">
                <MessageSquareText className="w-4 h-4 text-sky-300" />
                {t("Sesi Kori Navigator & Pesan", "Kori Sessions & Messages")}
              </span>
              <span className="font-mono font-bold text-white">
                {extended?.totalAiConversations ?? 0} · {stats?.totalAiMessages ?? 0} msg
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 text-white/80">
                <Building2 className="w-4 h-4 text-violet-300" />
                {t("Pendampingan Mentor Aktif", "Active Mentor Assignments")}
              </span>
              <span className="font-mono font-bold text-white">
                {extended?.activeAssignments ?? 0}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Live Runtime Telemetry & Maintenance Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Telemetry Panel */}
        <section className="lg:col-span-7 rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0640E5]/25 border border-[#93C5FD]/30 flex items-center justify-center text-[#93C5FD]">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  {t("Telemetri Infrastruktur & Pool Database", "Infrastructure & DB Pool Telemetry")}
                </h2>
                <p className="text-xs text-white/60">
                  {systemStatus
                    ? `${t("Dialek", "Dialect")}: ${systemStatus.database.dialect.toUpperCase()} · ${t("Latensi ping", "Ping latency")}: ${systemStatus.database.latencyMs}ms`
                    : t("Memuat telemetri sistem...", "Loading system telemetry...")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                  systemStatus?.database.ok
                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                    : "bg-amber-500/15 border-amber-400/30 text-amber-200"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {systemStatus?.database.ok ? t("Basis Data Sehat", "DB Healthy") : t("Memeriksa", "Checking")}
              </span>
              <button
                type="button"
                onClick={onRefreshTelemetry}
                aria-label={t("Segarkan telemetri sistem", "Refresh system telemetry")}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <p className="text-[11px] text-white/60">{t("Total Query", "Total Queries")}</p>
              <p className="text-lg font-bold text-white font-mono mt-1">
                {systemStatus?.telemetry.totalQueries ?? "--"}
              </p>
              <p className="text-[11px] text-white/45 mt-0.5">
                {t("Gagal", "Failed")}: {systemStatus?.telemetry.failedQueries ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <p className="text-[11px] text-white/60">{t("Rata Latensi", "Avg Latency")}</p>
              <p className="text-lg font-bold text-[#93C5FD] font-mono mt-1">
                {systemStatus ? `${systemStatus.telemetry.avgLatencyMs}ms` : "--"}
              </p>
              <p className="text-[11px] text-white/45 mt-0.5">
                Max: {systemStatus ? `${systemStatus.telemetry.maxLatencyMs}ms` : "--"}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <p className="text-[11px] text-white/60">{t("Cache Server", "Server Cache")}</p>
              <p className="text-lg font-bold text-emerald-300 font-mono mt-1">
                {systemStatus?.cache.entryCount ?? "--"}{" "}
                <span className="text-xs font-normal text-white/50">keys</span>
              </p>
              <p className="text-[11px] text-white/45 mt-0.5">
                Hits: {systemStatus?.cache.hits ?? 0} · Miss: {systemStatus?.cache.misses ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <p className="text-[11px] text-white/60">{t("Pool Koneksi", "Connection Pool")}</p>
              <p className="text-lg font-bold text-[#FDE68A] font-mono mt-1">
                {systemStatus?.telemetry.pool
                  ? `${systemStatus.telemetry.pool.idleCount}/${systemStatus.telemetry.pool.totalCount}`
                  : "On-Demand"}
              </p>
              <p className="text-[11px] text-white/45 mt-0.5">
                {t("Antrean", "Waiting")}: {systemStatus?.telemetry.pool?.waitingCount ?? 0}
              </p>
            </div>
          </div>

          {/* Bulkheads & Circuit Breakers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
                {t("Bulkhead Concurrency", "Concurrency Bulkheads")}
              </p>
              {systemStatus && systemStatus.bulkheads.length > 0 ? (
                <div className="space-y-1.5">
                  {systemStatus.bulkheads.map((b) => (
                    <div key={b.name} className="flex items-center justify-between text-xs">
                      <span className="font-mono text-white/80">{b.name}</span>
                      <span className="font-mono text-[#93C5FD]">
                        {b.active}/{b.maxConcurrent} ({b.completed} ok)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/50">
                  {t("Semua jalur beban kerja dalam kondisi idle/normal.", "All workload lanes idle/healthy.")}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
                {t("Pemutus Sirkuit (Circuit Breakers)", "Circuit Breakers")}
              </p>
              {systemStatus && systemStatus.circuitBreakers.length > 0 ? (
                <div className="space-y-1.5">
                  {systemStatus.circuitBreakers.map((cb) => (
                    <div key={cb.name} className="flex items-center justify-between text-xs">
                      <span className="font-mono text-white/80">{cb.name}</span>
                      <span
                        className={`font-mono font-semibold ${
                          cb.state === "CLOSED" ? "text-emerald-300" : "text-amber-300"
                        }`}
                      >
                        {cb.state}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/50">
                  {t("Belum ada trip sirkuit eksternal tercatat.", "Zero external circuit trips recorded.")}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* System Maintenance Panel */}
        <section className="lg:col-span-5 rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-[#FDE68A]">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {t("Pemeliharaan & Kebersihan Data", "System Maintenance")}
              </h2>
              <p className="text-xs text-white/60">
                {t("Operasi aman yang tercatat otomatis di Audit Log.", "Safe operations recorded automatically in Audit Logs.")}
              </p>
            </div>
          </div>

          {maintenanceFeedback && (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-100">
              {maintenanceFeedback}
            </div>
          )}

          <div className="space-y-3">
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {t("Segarkan Cache Server", "Flush Server Cache")}
                </h3>
                <p className="text-xs text-white/60 mt-0.5">
                  {t(
                    "Menghapus cache metrik beranda & analitik institusi agar sinkron langsung.",
                    "Invalidates in-memory landing and analytics cache entries."
                  )}
                </p>
              </div>
              <button
                type="button"
                disabled={maintenanceBusy !== null}
                onClick={() => onRunMaintenance("FLUSH_CACHE")}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {maintenanceBusy === "FLUSH_CACHE" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                {t("Bersihkan", "Flush")}
              </button>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {t("Normalisasi Katalog & Deadline", "Normalize Catalog & Deadlines")}
                </h3>
                <p className="text-xs text-white/60 mt-0.5">
                  {t(
                    "Menjamin konsistensi data O*NET, kompetensi SKKNI, dan tanggal peluang.",
                    "Verifies universal catalog labels, competencies, and active deadlines."
                  )}
                </p>
              </div>
              <button
                type="button"
                disabled={maintenanceBusy !== null}
                onClick={() => onRunMaintenance("NORMALIZE_CATALOG")}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0640E5] hover:bg-[#1E5AF7] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {maintenanceBusy === "NORMALIZE_CATALOG" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {t("Sinkronkan", "Sync")}
              </button>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {t("Bersihkan Sesi & Token Kedaluwarsa", "Purge Expired Auth State")}
                </h3>
                <p className="text-xs text-white/60 mt-0.5">
                  {t(
                    "Menghapus sesi yang telah dicabut, token reset lama, dan limit kadaluwarsa.",
                    "Deletes revoked sessions, consumed tokens, and stale rate-limit windows."
                  )}
                </p>
              </div>
              <button
                type="button"
                disabled={maintenanceBusy !== null}
                onClick={() => onRunMaintenance("PURGE_EXPIRED_AUTH")}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 hover:bg-rose-500/25 px-4 py-2 text-xs font-semibold text-rose-200 disabled:opacity-50 cursor-pointer"
              >
                {maintenanceBusy === "PURGE_EXPIRED_AUTH" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {t("Bersihkan", "Purge")}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: Quick Platform Module Shortcuts */}
      <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#93C5FD]" />
            {t("Navigasi Cepat Lintas Modul Platform", "Cross-Module Quick Access")}
          </h2>
          <p className="text-xs text-white/55">
            {t("Akses langsung antarmuka pengguna maupun panel pengelolaan data.", "Jump directly to live modules or back-office tabs.")}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: t("Direktori Akun & RBAC", "User & RBAC Directory"),
              desc: t("Atur role, verifikasi email & sesi aktif", "Manage roles, email verification & sessions"),
              icon: Users,
              onClick: () => onNavigateTab("users"),
            },
            {
              title: t("Institusi & Penugasan Mentor", "Institutions & Mentor Pairing"),
              desc: t("Kelola sekolah/kampus mitra & pasangan bimbingan", "Manage schools/universities & mentor pairing"),
              icon: Building2,
              onClick: () => onNavigateTab("institutions"),
            },
            {
              title: t("Master Katalog O*NET & Peluang", "Master Catalog & Opportunities"),
              desc: t("Sunting okupasi, kompetensi SKKNI & peluang", "Edit occupations, SKKNI skills & opportunities"),
              icon: Compass,
              onClick: () => onNavigateTab("catalog"),
            },
            {
              title: t("Eksplorasi Jejak Audit", "Audit Trail Explorer"),
              desc: t("Filter log sistem & ekspor CSV/JSON", "Filter security logs & export CSV/JSON"),
              icon: ShieldCheck,
              onClick: () => onNavigateTab("audit"),
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="text-left rounded-2xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] hover:border-[#93C5FD]/40 p-4 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-4 h-4 text-[#93C5FD]" />
                  <ArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
                </div>
                <p className="text-sm font-semibold text-white">{card.title}</p>
                <p className="text-xs text-white/60 mt-1">{card.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
          {[
            { href: "/career-map", label: t("Lihat Peta Okupasi", "Career Map") },
            { href: "/assessments", label: t("Lihat Asesmen RIASEC", "RIASEC Assessments") },
            { href: "/opportunities", label: t("Lihat Katalog Peluang", "Opportunities") },
            { href: "/mentoring", label: t("Lihat Ekosistem Mentor", "Mentoring Portal") },
            { href: "/institution", label: t("Lihat Analitik Institusi", "Institution Analytics") },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              {item.label}
              <ArrowUpRight className="w-3 h-3 opacity-60" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
