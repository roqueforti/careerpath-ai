"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Building2,
  Compass,
  FileText,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { AdminMaintenanceAction, AdminUserRole } from "@/lib/admin/validators";
import { AdminOverviewTab } from "@/components/admin/AdminOverviewTab";
import { AdminUsersTab } from "@/components/admin/AdminUsersTab";
import { AdminInstitutionsTab } from "@/components/admin/AdminInstitutionsTab";
import { AdminCatalogTab } from "@/components/admin/AdminCatalogTab";
import { AdminAuditTab } from "@/components/admin/AdminAuditTab";
import type {
  AdminAssignmentItem,
  AdminAuditLogItem,
  AdminCompetencyItem,
  AdminExtendedStats,
  AdminInstitutionItem,
  AdminMembershipItem,
  AdminMentorOption,
  AdminOccupationItem,
  AdminOpportunityItem,
  AdminStatsSummary,
  AdminStudentOption,
  AdminUserItem,
  SystemStatusSnapshot,
} from "@/components/admin/types";

type AdminTab = "overview" | "users" | "institutions" | "catalog" | "audit";

export default function AdminDashboardPage() {
  const { language, t } = useLanguage();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [authState, setAuthState] = useState<"checking" | "authorized" | "unauthenticated" | "forbidden">("checking");
  const [currentUserId, setCurrentUserId] = useState<string>("");

  // Overview & Telemetry State
  const [stats, setStats] = useState<AdminStatsSummary | null>(null);
  const [extended, setExtended] = useState<AdminExtendedStats | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatusSnapshot | null>(null);
  const [maintenanceBusy, setMaintenanceBusy] = useState<AdminMaintenanceAction | null>(null);
  const [maintenanceFeedback, setMaintenanceFeedback] = useState<string | null>(null);

  // Users State
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [usersTotalFiltered, setUsersTotalFiltered] = useState(0);
  const [roleCounts, setRoleCounts] = useState<Record<AdminUserRole | "ALL", number>>({
    ALL: 0,
    STUDENT: 0,
    MENTOR: 0,
    INSTITUTION_ADMIN: 0,
    PLATFORM_ADMIN: 0,
  });
  const [usersLoading, setUsersLoading] = useState(false);
  const [userRoleFilter, setUserRoleFilter] = useState<string>("ALL");
  const [userVerifiedFilter, setUserVerifiedFilter] = useState<string>("ALL");
  const [userSearch, setUserSearch] = useState("");

  // Institutions & Assignments State
  const [institutions, setInstitutions] = useState<AdminInstitutionItem[]>([]);
  const [assignments, setAssignments] = useState<AdminAssignmentItem[]>([]);
  const [memberships, setMemberships] = useState<AdminMembershipItem[]>([]);
  const [mentors, setMentors] = useState<AdminMentorOption[]>([]);
  const [students, setStudents] = useState<AdminStudentOption[]>([]);
  const [instLoading, setInstLoading] = useState(false);

  // Catalog State
  const [occupations, setOccupations] = useState<AdminOccupationItem[]>([]);
  const [competencies, setCompetencies] = useState<AdminCompetencyItem[]>([]);
  const [opportunities, setOpportunities] = useState<AdminOpportunityItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);

  // Audit State
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditActionFilter, setAuditActionFilter] = useState("ALL");
  const [auditResourceFilter, setAuditResourceFilter] = useState("ALL");
  const [auditSearch, setAuditSearch] = useState("");
  const [auditLimit, setAuditLimit] = useState(50);

  const loadOverview = useCallback(async () => {
    const [statsRes, statusRes, meRes] = await Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }),
      fetch("/api/system/status", { cache: "no-store" }),
      fetch("/api/auth/me", { cache: "no-store" }),
    ]);

    if (meRes.ok) {
      const meJson = (await meRes.json()) as { authenticated?: boolean; user?: { id?: string } };
      if (meJson.authenticated && meJson.user?.id) {
        setCurrentUserId(meJson.user.id);
      }
    }

    if (statsRes.status === 401) {
      setAuthState("unauthenticated");
      return false;
    }
    if (statsRes.status === 403) {
      setAuthState("forbidden");
      return false;
    }

    setAuthState("authorized");
    if (statsRes.ok) {
      const json = (await statsRes.json()) as {
        stats?: AdminStatsSummary;
        extended?: AdminExtendedStats;
      };
      if (json.stats) setStats(json.stats);
      if (json.extended) setExtended(json.extended);
    }
    if (statusRes.ok) {
      const sysJson = (await statusRes.json()) as SystemStatusSnapshot;
      setSystemStatus(sysJson);
    }
    return true;
  }, []);

  const loadUsers = useCallback(
    async (opts?: { q?: string; role?: string; verified?: string }) => {
      const params = new URLSearchParams();
      const q = opts?.q ?? userSearch;
      const role = opts?.role ?? userRoleFilter;
      const verified = opts?.verified ?? userVerifiedFilter;
      if (q.trim()) params.set("q", q.trim());
      if (role && role !== "ALL") params.set("role", role);
      if (verified && verified !== "ALL") params.set("verified", verified);
      params.set("limit", "60");

      const res = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as {
          users?: AdminUserItem[];
          totalFiltered?: number;
          roleCounts?: Record<AdminUserRole | "ALL", number>;
        };
        if (json.users) setUsers(json.users);
        if (typeof json.totalFiltered === "number") setUsersTotalFiltered(json.totalFiltered);
        if (json.roleCounts) setRoleCounts(json.roleCounts);
      }
      setUsersLoading(false);
    },
    [userRoleFilter, userSearch, userVerifiedFilter]
  );

  const loadInstitutions = useCallback(async () => {
    const res = await fetch("/api/admin/assignments", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as {
        institutions?: AdminInstitutionItem[];
        assignments?: AdminAssignmentItem[];
        memberships?: AdminMembershipItem[];
        mentors?: AdminMentorOption[];
        students?: AdminStudentOption[];
      };
      if (json.institutions) setInstitutions(json.institutions);
      if (json.assignments) setAssignments(json.assignments);
      if (json.memberships) setMemberships(json.memberships);
      if (json.mentors) setMentors(json.mentors);
      if (json.students) setStudents(json.students);
    }
    setInstLoading(false);
  }, []);

  const loadCatalog = useCallback(async () => {
    const res = await fetch("/api/admin/catalog", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as {
        occupations?: AdminOccupationItem[];
        competencies?: AdminCompetencyItem[];
        opportunities?: AdminOpportunityItem[];
      };
      if (json.occupations) setOccupations(json.occupations);
      if (json.competencies) setCompetencies(json.competencies);
      if (json.opportunities) setOpportunities(json.opportunities);
    }
    setCatalogLoading(false);
  }, []);

  const loadAuditLogs = useCallback(
    async (opts?: { q?: string; action?: string; resource?: string; limit?: number }) => {
      const params = new URLSearchParams();
      const q = opts?.q ?? auditSearch;
      const act = opts?.action ?? auditActionFilter;
      const resName = opts?.resource ?? auditResourceFilter;
      const lim = opts?.limit ?? auditLimit;
      if (q.trim()) params.set("q", q.trim());
      if (act && act !== "ALL") params.set("action", act);
      if (resName && resName !== "ALL") params.set("resource", resName);
      params.set("limit", String(lim));

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { logs?: AdminAuditLogItem[] };
        if (json.logs) setAuditLogs(json.logs);
      }
      setAuditLoading(false);
    },
    [auditActionFilter, auditLimit, auditResourceFilter, auditSearch]
  );

  // Initial mount bootstrap
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ok = await loadOverview();
      if (!ok || cancelled) return;
      await Promise.all([loadUsers(), loadInstitutions(), loadCatalog(), loadAuditLogs()]);
    })();
    return () => {
      cancelled = true;
    };
  }, [loadOverview, loadUsers, loadInstitutions, loadCatalog, loadAuditLogs]);

  async function handleRunMaintenance(action: AdminMaintenanceAction) {
    setMaintenanceBusy(action);
    setMaintenanceFeedback(null);
    try {
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        details?: Record<string, unknown>;
        error?: string;
      };
      if (!res.ok || !json.success) {
        setMaintenanceFeedback(json.error || t("Gagal menjalankan tugas pemeliharaan.", "Maintenance task failed."));
      } else {
        setMaintenanceFeedback(
          `${action} ${t("selesai dieksekusi", "completed")}: ${JSON.stringify(json.details ?? {})}`
        );
        await Promise.all([loadOverview(), loadAuditLogs()]);
      }
    } catch {
      setMaintenanceFeedback(t("Kesalahan jaringan saat menjalankan pemeliharaan.", "Network error."));
    } finally {
      setMaintenanceBusy(null);
    }
  }

  function handleSelectTab(next: AdminTab) {
    setActiveTab(next);
    if (next === "users") {
      setUsersLoading(true);
      void loadUsers();
    } else if (next === "institutions") {
      setInstLoading(true);
      void loadInstitutions();
    } else if (next === "catalog") {
      setCatalogLoading(true);
      void loadCatalog();
    } else if (next === "audit") {
      setAuditLoading(true);
      void loadAuditLogs();
    } else {
      void loadOverview();
    }
  }

  if (authState === "checking") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="w-7 h-7 animate-spin text-[#93C5FD]" />
        <p className="text-xs font-medium text-white/70">
          {t("Memverifikasi hak akses Platform Admin...", "Verifying Platform Admin clearance...")}
        </p>
      </div>
    );
  }

  if (authState === "unauthenticated" || authState === "forbidden") {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="rounded-3xl border border-rose-400/30 bg-[#0F1B33]/90 backdrop-blur-xl p-8 text-center text-white space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/30 text-rose-200 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">
            {authState === "unauthenticated"
              ? t("Autentikasi Diperlukan", "Authentication Required")
              : t("Akses Terbatas — Khusus Platform Admin", "Restricted Access — Platform Admin Only")}
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            {authState === "unauthenticated"
              ? t(
                  "Silakan masuk menggunakan akun Platform Admin untuk membuka Pusat Kendali KUTUB.",
                  "Sign in with an authorized Platform Admin account to open the KUTUB Control Center."
                )
              : t(
                  "Akun Anda saat ini tidak memiliki peran PLATFORM_ADMIN. Permintaan ke halaman dan API admin diblokir otomatis.",
                  "Your current role does not hold PLATFORM_ADMIN privileges. Admin endpoints fail closed."
                )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={authState === "unauthenticated" ? "/login?next=/admin" : "/dashboard"}
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-bold text-[#09111F]"
            >
              <ArrowLeft className="w-4 h-4" />
              {authState === "unauthenticated"
                ? t("Masuk Sekarang", "Sign In")
                : t("Kembali ke Dashboard", "Back to Dashboard")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; badge?: number; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: t("Ringkasan & Telemetri", "Overview & Telemetry"), icon: Activity },
    { id: "users", label: t("Akun & RBAC", "Users & RBAC"), badge: stats?.totalUsers, icon: Users },
    {
      id: "institutions",
      label: t("Institusi & Mentor", "Institutions & Mentors"),
      badge: stats?.totalInstitutions,
      icon: Building2,
    },
    {
      id: "catalog",
      label: t("Katalog & Peluang", "Catalog & Opportunities"),
      badge: stats ? stats.totalOccupations + stats.totalOpportunities : undefined,
      icon: Compass,
    },
    { id: "audit", label: t("Audit Log", "Audit Trail"), badge: auditLogs.length || undefined, icon: FileText },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 text-white">
      {/* Top Header Banner */}
      <header className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Platform Governance · RBAC Protected
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t("Pusat Kendali Admin Platform KUTUB", "KUTUB Platform Admin Control Center")}
          </h1>
          <p className="text-xs sm:text-sm text-white/70 max-w-3xl">
            {t(
              "Kelola tata kelola akun & role, kemitraan institusi, penugasan mentor, master katalog O*NET/SKKNI, peluang, pemeliharaan database, serta audit keamanan.",
              "Govern user roles, partner institutions, mentor-mentee pairings, O*NET/SKKNI catalogs, opportunities, system health, and security audits."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white/90"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#93C5FD]" />
            {t("Workspace", "Student View")}
          </Link>
          <button
            type="button"
            onClick={() => {
              void loadOverview();
              if (activeTab === "users") void loadUsers();
              if (activeTab === "institutions") void loadInstitutions();
              if (activeTab === "catalog") void loadCatalog();
              if (activeTab === "audit") void loadAuditLogs();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-bold text-[#09111F] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t("Segarkan Semua", "Refresh All")}
          </button>
        </div>
      </header>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: t("Total Pengguna", "Total Users"),
            val: stats?.totalUsers ?? "--",
            sub: `${stats?.totalStudents ?? 0} ${t("siswa", "students")} · ${stats?.totalMentors ?? 0} mentor`,
          },
          {
            label: t("Institusi Mitra", "Partner Institutions"),
            val: stats?.totalInstitutions ?? "--",
            sub: `${extended?.activeAssignments ?? 0} ${t("bimbingan aktif", "active pairings")}`,
          },
          {
            label: t("Okupasi & SKKNI", "Occupations & Skills"),
            val: stats ? `${stats.totalOccupations} / ${stats.totalCompetencies}` : "--",
            sub: t("Standar O*NET & KBJI", "O*NET & KBJI taxonomy"),
          },
          {
            label: t("Peluang Karier", "Opportunities"),
            val: stats?.totalOpportunities ?? "--",
            sub: `${extended?.activeOpportunities ?? 0} ${t("aktif", "active")}`,
          },
          {
            label: t("Asesmen & IDP", "Assessments & IDPs"),
            val: stats ? `${stats.totalAssessments} / ${stats.totalIdps}` : "--",
            sub: `${extended?.evaluatedAttempts ?? 0} ${t("riwayat selesai", "evaluated")}`,
          },
          {
            label: t("Bukti & Pesan Kori", "Evidences & Kori AI"),
            val: stats ? `${stats.totalEvidences} / ${stats.totalAiMessages}` : "--",
            sub: `${extended?.pendingEvidences ?? 0} ${t("antre review", "pending review")}`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-4"
          >
            <p className="text-[11px] font-medium text-white/60 truncate">{kpi.label}</p>
            <p className="text-xl font-bold text-white font-mono mt-1">{kpi.val}</p>
            <p className="text-[10px] text-[#93C5FD] mt-1 truncate">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <nav
        aria-label={t("Navigasi tab admin", "Admin workspace tabs")}
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? "bg-[#EFF6FF] text-[#09111F] border-white shadow-md"
                  : "bg-[#0F1B33]/80 text-white/80 border-white/14 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && (
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${
                    active ? "bg-[#09111F]/15 text-[#09111F]" : "bg-white/10 text-white/70"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {activeTab === "overview" && (
        <AdminOverviewTab
          language={language}
          stats={stats}
          extended={extended}
          systemStatus={systemStatus}
          maintenanceBusy={maintenanceBusy}
          maintenanceFeedback={maintenanceFeedback}
          onRunMaintenance={handleRunMaintenance}
          onNavigateTab={(next) => handleSelectTab(next)}
          onRefreshTelemetry={() => void loadOverview()}
        />
      )}

      {activeTab === "users" && (
        <AdminUsersTab
          language={language}
          currentUserId={currentUserId}
          users={users}
          totalFiltered={usersTotalFiltered}
          roleCounts={roleCounts}
          institutions={institutions}
          loading={usersLoading}
          roleFilter={userRoleFilter}
          verifiedFilter={userVerifiedFilter}
          searchQuery={userSearch}
          onChangeRoleFilter={(role) => {
            setUserRoleFilter(role);
            setUsersLoading(true);
            void loadUsers({ role });
          }}
          onChangeVerifiedFilter={(verified) => {
            setUserVerifiedFilter(verified);
            setUsersLoading(true);
            void loadUsers({ verified });
          }}
          onChangeSearch={(q) => {
            setUserSearch(q);
            setUsersLoading(true);
            void loadUsers({ q });
          }}
          onRefresh={async () => {
            await Promise.all([loadUsers(), loadOverview(), loadInstitutions()]);
          }}
        />
      )}

      {activeTab === "institutions" && (
        <AdminInstitutionsTab
          language={language}
          institutions={institutions}
          assignments={assignments}
          memberships={memberships}
          mentors={mentors}
          students={students}
          allUsers={users}
          loading={instLoading}
          onRefresh={async () => {
            await Promise.all([loadInstitutions(), loadUsers(), loadOverview()]);
          }}
        />
      )}

      {activeTab === "catalog" && (
        <AdminCatalogTab
          language={language}
          occupations={occupations}
          competencies={competencies}
          opportunities={opportunities}
          loading={catalogLoading}
          onRefresh={async () => {
            await Promise.all([loadCatalog(), loadOverview()]);
          }}
        />
      )}

      {activeTab === "audit" && (
        <AdminAuditTab
          language={language}
          logs={auditLogs}
          loading={auditLoading}
          actionFilter={auditActionFilter}
          resourceFilter={auditResourceFilter}
          searchQuery={auditSearch}
          limit={auditLimit}
          onChangeActionFilter={(action) => {
            setAuditActionFilter(action);
            setAuditLoading(true);
            void loadAuditLogs({ action });
          }}
          onChangeResourceFilter={(resource) => {
            setAuditResourceFilter(resource);
            setAuditLoading(true);
            void loadAuditLogs({ resource });
          }}
          onChangeSearch={(q) => {
            setAuditSearch(q);
            setAuditLoading(true);
            void loadAuditLogs({ q });
          }}
          onChangeLimit={(lim) => {
            setAuditLimit(lim);
            setAuditLoading(true);
            void loadAuditLogs({ limit: lim });
          }}
          onRefresh={() => {
            setAuditLoading(true);
            void loadAuditLogs();
          }}
        />
      )}
    </div>
  );
}
