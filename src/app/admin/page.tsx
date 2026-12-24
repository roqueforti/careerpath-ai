"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Users,
  Briefcase,
  BookOpen,
  Compass,
  FileCheck2,
  Bot,
  Activity,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Server,
  Lock,
  Layers,
  Cpu,
  ArrowRight,
  RefreshCw,
  Building2,
  Database,
  Key,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalMentors: number;
  totalInstitutions: number;
  totalOccupations: number;
  totalCompetencies: number;
  totalAssessments: number;
  totalOpportunities: number;
  totalIdps: number;
  totalEvidences: number;
  totalAiMessages: number;
}

interface AuditLog {
  id: string;
  user_id: string | null;
  user_name: string | null;
  user_email: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  details_json: string | null;
  ip_address: string | null;
  created_at: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAction, setSelectedAction] = useState<string>("ALL");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [statsRes, logsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/audit-logs"),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.success) {
          setStats(statsData.stats);
        }
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        if (logsData.success) {
          setLogs(logsData.logs || []);
        }
      }
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      (log.action && log.action.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.resource && log.resource.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.user_name && log.user_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.user_email && log.user_email.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesAction =
      selectedAction === "ALL" || log.action.toUpperCase().includes(selectedAction);

    return matchesSearch && matchesAction;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] w-full">
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7 font-sans text-[#172033]">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] mb-1">
            Platform Admin Control Center · Tata Kelola &amp; Keamanan Sistem
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172033]">
            Pusat Kendali &amp; Audit Integritas Data Nasional
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#64748B] max-w-4xl leading-relaxed">
            Pemantauan kepatuhan privasi, otorisasi RBAC berjenjang, rekam jejak operasi sistem immutable, dan manajemen katalog profesi O*NET.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={loadData}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white px-5 py-2.5 text-xs font-semibold shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Perbarui Data Real-Time</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm flex items-start gap-4">
          <div className="rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] p-3 text-[#2563EB] shrink-0">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#172033]">
              Otorisasi Server-Side (RBAC Least-Privilege)
            </h4>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Penegakan izin akses di layer API route dan relasi PostgreSQL. Dosen &amp; Mentor hanya memiliki hak baca pada mentee yang ditugaskan secara sah.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm flex items-start gap-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[#2563EB] shrink-0">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#172033]">
              Penyimpanan Relasional Persisten
            </h4>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Skema PostgreSQL ternormalisasi dengan foreign keys, log audit persisten, serta akun peserta dan pembimbing terdaftar.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm flex items-start gap-4">
          <div className="rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] p-3 text-[#2563EB] shrink-0">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#172033]">
              AI Inferensi Server-Side &amp; Fallback Deterministik
            </h4>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Integrasi AI berbasis server dengan fallback diagnostik deterministik agar konsultasi tetap berjalan saat kuota atau penyedia eksternal terganggu.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-[#64748B] mb-1.5">
            <span className="text-[11px] font-bold text-[#64748B]">Total Pengguna</span>
            <Users className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">
            {stats ? stats.totalUsers : "--"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            {stats ? `${stats.totalStudents} Siswa · ${stats.totalMentors} Mentor` : "Memuat metrik…"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-[#64748B] mb-1.5">
            <span className="text-[11px] font-bold text-[#64748B]">Katalog Profesi</span>
            <Compass className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">
            {stats ? stats.totalOccupations : "--"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            {stats ? `${stats.totalCompetencies} Kompetensi O*NET` : "Memuat katalog…"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-[#64748B] mb-1.5">
            <span className="text-[11px] font-bold text-[#64748B]">Asesmen Aktif</span>
            <BookOpen className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">
            {stats ? stats.totalAssessments : "--"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">Holland RIASEC</div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-[#64748B] mb-1.5">
            <span className="text-[11px] font-bold text-[#64748B]">Peluang Loker</span>
            <Briefcase className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">
            {stats ? stats.totalOpportunities : "--"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">Lowongan, Magang &amp; Beasiswa</div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-[#64748B] mb-1.5">
            <span className="text-[11px] font-bold text-[#64748B]">IDP &amp; Bukti</span>
            <FileCheck2 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">
            {stats ? stats.totalIdps : "--"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            {stats ? `${stats.totalEvidences} Bukti Aktif` : "Memuat bukti…"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-[#64748B] mb-1.5">
            <span className="text-[11px] font-bold text-[#64748B]">Interaksi AI</span>
            <Bot className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">
            {stats ? stats.totalAiMessages : "--"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">Pesan Sesi AI Mentor</div>
        </div>
      </div>

      {/* Catalog & Module Governance Links (4 Widescreen Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/career-map"
          className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm hover:border-[#2563EB]/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] p-2.5 text-[#2563EB]">
              <Compass className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-[#172033]">Katalog Profesi &amp; Jalur O*NET</h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Kelola taksonomi profesi acuan, prasyarat kompetensi, dan matriks level keahlian.
          </p>
        </Link>

        <Link
          href="/assessments"
          className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm hover:border-[#2563EB]/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="rounded-xl bg-[#F8FAFC] p-2.5 text-[#2563EB] border border-[#E2E8F0]">
              <BookOpen className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-[#172033]">Definisi &amp; Instrumen Asesmen</h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Instrumen terstandar Holland RIASEC, item pertanyaan tervalidasi, dan formula pembobotan.
          </p>
        </Link>

        <Link
          href="/opportunities"
          className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm hover:border-[#2563EB]/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] p-2.5 text-[#2563EB]">
              <Briefcase className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-[#172033]">Katalog Peluang Magang/Studi</h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Kurasi bursa kerja industri, program magang nasional, dan kriteria diagnosis kelayakan.
          </p>
        </Link>

        <Link
          href="/institution"
          className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm hover:border-[#2563EB]/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="rounded-xl bg-[#F8FAFC] p-2.5 text-[#2563EB] border border-[#E2E8F0]">
              <Building2 className="h-4 w-4" />
            </div>
            <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-[#172033]">Institusi Pendidikan &amp; Mitra</h3>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Pantau institusi pendidikan mitra, keanggotaan peserta didik, dan penugasan mentor.
          </p>
        </Link>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h2 className="text-base font-bold tracking-tight text-[#172033]">
                Log Audit &amp; Rekam Jejak Sistem Immutable
              </h2>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Catatan operasi sensitif (autentikasi, perubahan IDP, asesmen Holland, verifikasi portofolio mentor, seed)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
              <input
                type="text"
                aria-label="Cari catatan audit"
                placeholder="Cari aksi, user, resource..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-8 pr-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors w-64"
              />
            </div>

            <select
              aria-label="Filter jenis aksi audit"
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 px-3 text-xs font-semibold text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">Semua Aksi</option>
              <option value="LOGIN">LOGIN</option>
              <option value="REGISTER">REGISTER</option>
              <option value="ASSESSMENT">ASSESSMENT</option>
              <option value="IDP">IDP</option>
              <option value="EVIDENCE">EVIDENCE</option>
              <option value="MENTOR">MENTOR</option>
              <option value="SEED">SEED</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0] font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-5">Waktu &amp; IP Address</th>
                <th className="py-3 px-5">Aktor / User</th>
                <th className="py-3 px-5">Aksi Sistem</th>
                <th className="py-3 px-5">Resource Target</th>
                <th className="py-3 px-5">Detail Parameter Operasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#172033]">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => {
                  const actionUpper = log.action.toUpperCase();
                  const badgeColor = actionUpper.includes("LOGIN") || actionUpper.includes("AUTH")
                    ? "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                    : actionUpper.includes("CREATE") || actionUpper.includes("SEED")
                    ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/25"
                    : actionUpper.includes("UPDATE") || actionUpper.includes("REVIEW")
                    ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/25"
                    : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]";

                  return (
                    <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-mono text-[11px] font-bold text-[#172033]">
                          {new Date(log.created_at).toLocaleString("id-ID", {
                            dateStyle: "short",
                            timeStyle: "medium",
                          })}
                        </div>
                        <div className="text-[10px] text-[#64748B] font-mono">
                          {log.ip_address || "-"}
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="font-bold text-[#172033]">
                          {log.user_name || "System"}
                        </div>
                        <div className="text-[10px] text-[#64748B] font-mono">
                          {log.user_email || log.user_id || "SYSTEM_DAEMON"}
                        </div>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeColor}`}
                        >
                          {log.action}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span className="font-mono text-[#172033] font-medium">
                          {log.resource}
                        </span>
                        {log.resource_id && (
                          <div className="text-[10px] text-[#64748B] font-mono">
                            ID: {log.resource_id.substring(0, 16)}...
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-5 max-w-md truncate font-mono text-[11px] text-[#64748B]">
                        {log.details_json ? log.details_json : "-"}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#64748B] text-xs">
                    {loading ? "Memuat catatan audit..." : "Tidak ada catatan audit yang cocok dengan filter pencarian."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    </div>
  );
}
