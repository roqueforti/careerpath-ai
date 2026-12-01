"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Target,
  Map,
  GraduationCap,
  FileCheck,
  Briefcase,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Award,
  Bell,
  RefreshCw,
  AlertCircle,
  Compass,
  TrendingUp,
  UserCheck,
  Clock,
} from "lucide-react";
import { MaturityBadge } from "@/components/MaturityBadge";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { StudentDashboardData } from "@/lib/services/analytics.service";

function getPersonalizedGreeting(t: (id: string, en: string) => string): string {
  const hour = new Date().getHours();
  if (hour < 11) return t("Selamat pagi", "Good morning");
  if (hour < 15) return t("Selamat siang", "Good afternoon");
  if (hour < 18) return t("Selamat sore", "Good evening");
  return t("Selamat malam", "Good evening");
}

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard(isManualRefresh = false) {
    if (isManualRefresh) setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login?error=unauthorized&next=/dashboard");
        return;
      }
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setError(
          errJson.error || t("Gagal memuat data dashboard.", "Failed to load dashboard data.")
        );
        return;
      }
      const json = await res.json();
      setData(json.dashboard);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(t("Terjadi gangguan koneksi saat memuat dashboard.", "Connection error while loading dashboard."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    async function initLoad() {
      try {
        const res = await fetch("/api/analytics/dashboard", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/login?error=unauthorized&next=/dashboard");
          return;
        }
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          setError(errJson.error || "Gagal memuat data dashboard.");
          return;
        }
        const json = await res.json();
        setData(json.dashboard);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError("Terjadi gangguan koneksi saat memuat dashboard.");
      } finally {
        setLoading(false);
      }
    }
    initLoad();
  }, [router]);

  async function handleMarkNotificationRead(notificationId: string) {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId }),
      });
      if (res.ok && data) {
        setData({
          ...data,
          recentNotifications: data.recentNotifications.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          ),
        });
      }
    } catch {
      // ignore transient error
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 text-center font-sans">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-zinc-300 border-t-red-600 mx-auto mb-4" />
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          {t("Memuat Dashboard Karier Personal...", "Loading Personalized Career Dashboard...")}
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-red-600 mx-auto" />
        <h1 className="text-xl font-black text-zinc-950 dark:text-white">
          {t("Data Dashboard Belum Dapat Dimuat", "Unable to Load Dashboard")}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          {error || t("Silakan muat ulang atau masuk kembali.", "Please retry or sign in again.")}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => loadDashboard(true)}
            className="inline-flex items-center gap-2 rounded-full bg-red-600 hover:bg-red-700 px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t("Coba Muat Ulang", "Retry")}</span>
          </button>
          <Link
            href="/login"
            className="rounded-full border border-zinc-200 px-5 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
          >
            {t("Masuk Akun", "Login")}
          </Link>
        </div>
      </div>
    );
  }

  const d = data;
  const initials = d.studentName
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const journeyStages: Array<{
    code: StudentDashboardData["careerStage"];
    title: string;
    subtitle: string;
    desc: string;
  }> = [
    {
      code: "EXPLORE",
      title: "EXPLORE",
      subtitle: "SMP / MTs",
      desc: t("Minat, potensi & pengenalan profesi", "Interests, potential & careers"),
    },
    {
      code: "PLAN",
      title: "PLAN",
      subtitle: "SMA / SMK / MA",
      desc: t("Pilihan studi lanjut & target karier", "Study options & target career"),
    },
    {
      code: "DEVELOP",
      title: "DEVELOP",
      subtitle: t("Mahasiswa", "University"),
      desc: t("Skill gap, proyek terapan & magang", "Skill gaps, projects & internships"),
    },
    {
      code: "TRANSITION",
      title: "TRANSITION",
      subtitle: t("Mahasiswa Akhir", "Final Year"),
      desc: t("Portofolio, seleksi & kesiapan kerja", "Portfolio, selection & job readiness"),
    },
  ];

  const activeJourneyIdx = journeyStages.findIndex((s) => s.code === d.careerStage);
  const journeyPercent = activeJourneyIdx >= 0 ? Math.round(((activeJourneyIdx + 1) / 4) * 100) : 25;

  const maturityLevels: Array<{
    tier: "L1" | "L2" | "L3" | "L4";
    stage: StudentDashboardData["careerMaturity"];
    label: string;
    range: string;
    criteria: string;
  }> = [
    {
      tier: "L1",
      stage: "EXPLORE",
      label: "L1 · EXPLORE",
      range: "0–29",
      criteria: t("Orientasi awal & onboarding profil", "Initial orientation & profile setup"),
    },
    {
      tier: "L2",
      stage: "PLAN",
      label: "L2 · PLAN",
      range: "30–59",
      criteria: t("Asesmen RIASEC & target karier terpasang", "Assessment completed & target set"),
    },
    {
      tier: "L3",
      stage: "DEVELOP",
      label: "L3 · DEVELOP",
      range: "60–84",
      criteria: t("IDP aktif berjalan & bukti karya terunggah", "Active IDP progress & portfolio proof"),
    },
    {
      tier: "L4",
      stage: "READY",
      label: "L4 · READY",
      range: "85–100",
      criteria: t("IDP tuntas & portofolio tervalidasi mentor", "Completed IDP & mentor-validated proof"),
    },
  ];

  const quickAccessItems = [
    {
      code: "01",
      name: "ASSESS",
      desc: t("Asesmen Minat & Kompetensi", "Interest & Competency Tests"),
      href: "/assessments",
      icon: Target,
    },
    {
      code: "02",
      name: "MAP",
      desc: t("Peta Profesi & Jalur Studi", "Career & Study Map"),
      href: "/career-map",
      icon: Map,
    },
    {
      code: "03",
      name: "DEVELOP",
      desc: t("IDP & Skill Gap", "IDP & Skill Gaps"),
      href: "/development-plans",
      icon: GraduationCap,
    },
    {
      code: "04",
      name: "PROVE",
      desc: t("Skill Passport & Portofolio", "Skill Passport & Proof"),
      href: "/portfolio",
      icon: FileCheck,
    },
    {
      code: "05",
      name: "MATCH",
      desc: t("Magang, Beasiswa & Kerja", "Opportunities & Matching"),
      href: "/opportunities",
      icon: Briefcase,
    },
    {
      code: "AI",
      name: "AI Career Mentor",
      desc: t("Konsultasi Kontekstual 24/7", "24/7 Guided Mentoring"),
      href: "/ai-mentor",
      icon: Sparkles,
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans pb-24 lg:pb-12 selection:bg-red-600 selection:text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 space-y-8">
        {/* ========================================================= */}
        {/* 1. WELCOME SECTION                                        */}
        {/* ========================================================= */}
        <section className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              {/* Profile Picture or Monogram Avatar */}
              <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-2xl overflow-hidden bg-zinc-950 text-white flex items-center justify-center font-black text-xl shrink-0 border border-zinc-200 dark:border-zinc-700 shadow-sm">
                {d.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={d.avatarUrl}
                    alt={d.studentName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials || "CP"}</span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 dark:bg-red-950/60 border border-red-200/70 dark:border-red-900 px-3 py-0.5 text-[11px] font-bold text-red-700 dark:text-red-300">
                    <Compass className="h-3.5 w-3.5" />
                    <span>Career Stage: {d.careerStage}</span>
                  </span>
                  <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                    {d.educationLevel}
                  </span>
                  <MaturityBadge stage={d.careerMaturity} />
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-zinc-950 dark:text-white tracking-tight">
                  {getPersonalizedGreeting(t)}, {d.studentName}
                </h1>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                  {d.schoolName
                    ? `${d.schoolName}${d.studyProgram ? ` · ${d.studyProgram}` : ""}${
                        d.graduationYear ? ` (${d.graduationYear})` : ""
                      }. `
                    : ""}
                  {d.careerAspiration
                    ? t(`Aspirasi: ${d.careerAspiration}`, `Aspiration: ${d.careerAspiration}`)
                    : t(
                        "Pantau progres asesmen, rencana pengembangan diri, portofolio Skill Passport, dan rekomendasi langkah karier Anda di sini.",
                        "Track your assessment progress, IDP milestones, Skill Passport evidence, and next career actions here."
                      )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => loadDashboard(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-red-600 ${refreshing ? "animate-spin" : ""}`} />
                <span>{refreshing ? t("Menyinkronkan...", "Syncing...") : t("Muat Ulang Data", "Refresh")}</span>
              </button>

              <Link
                href={!d.onboardingCompleted ? "/onboarding" : "/profile"}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-950 hover:bg-black dark:bg-white dark:text-zinc-950 px-5 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>
                  {!d.onboardingCompleted
                    ? t("Lanjutkan Onboarding", "Resume Onboarding")
                    : t("Kelola Profil", "Edit Profile")}
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. CAREER JOURNEY & 3. CAREER MATURITY (L1 - L4)          */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 2. Career Journey (6 cols) */}
          <section className="lg:col-span-6 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                  {t("Perjalanan Karier", "Career Journey")}
                </span>
                <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300">
                  {d.careerStage} ({journeyPercent}%)
                </span>
              </div>
              <h2 className="text-xl font-black text-zinc-950 dark:text-white tracking-tight">
                {t("Tahapan Karier Saat Ini", "Current Journey Stage")}
              </h2>
              <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-red-600 transition-all duration-500"
                  style={{ width: `${journeyPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {journeyStages.map((stage, idx) => {
                const isCurrent = stage.code === d.careerStage;
                const isPassed = activeJourneyIdx > idx;
                return (
                  <div
                    key={stage.code}
                    className={`rounded-2xl border p-4 space-y-1 transition-all ${
                      isCurrent
                        ? "border-red-600 bg-red-50/70 dark:bg-red-950/30 ring-1 ring-red-600"
                        : isPassed
                        ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20"
                        : "border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-zinc-950 dark:text-white">
                        {stage.title}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCurrent
                            ? "bg-red-600 text-white"
                            : isPassed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {isCurrent ? t("Aktif", "Current") : stage.subtitle}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400">{stage.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Career Maturity L1–L4 Evidence-Based (6 cols) */}
          <section className="lg:col-span-6 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                  {t("Kematangan Karier (Berbasis Bukti Progres)", "Career Maturity (Evidence-Based)")}
                </span>
                <span className="text-sm font-black text-zinc-950 dark:text-white">
                  {d.careerMaturityScore}/100
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-black text-zinc-950 dark:text-white tracking-tight">
                  {t("Indikator L1 – L4", "L1 – L4 Maturity Indicators")}
                </h2>
                <MaturityBadge stage={d.careerMaturity} />
              </div>
              <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${Math.min(100, d.careerMaturityScore)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {maturityLevels.map((lvl) => {
                const active = d.careerMaturity === lvl.stage;
                return (
                  <div
                    key={lvl.tier}
                    className={`rounded-2xl border p-3 space-y-1 ${
                      active
                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-red-600 dark:bg-zinc-800"
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    <div className="text-[11px] font-black">{lvl.label}</div>
                    <div className={`text-[10px] font-mono ${active ? "text-red-300" : "text-zinc-400"}`}>
                      {lvl.range} pts
                    </div>
                    <p className={`text-[10px] leading-snug ${active ? "text-zinc-300" : "text-zinc-500"}`}>
                      {lvl.criteria}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Deterministic Score Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px]">
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-2.5">
                <div className="text-zinc-500">Asesmen</div>
                <div className="font-black text-zinc-950 dark:text-white">
                  {d.maturityBreakdown.assessmentPoints}/20
                </div>
              </div>
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-2.5">
                <div className="text-zinc-500">Target Karier</div>
                <div className="font-black text-zinc-950 dark:text-white">
                  {d.maturityBreakdown.targetCareerPoints}/20
                </div>
              </div>
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-2.5">
                <div className="text-zinc-500">Progres IDP</div>
                <div className="font-black text-zinc-950 dark:text-white">
                  {d.maturityBreakdown.idpPoints}/30
                </div>
              </div>
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-2.5">
                <div className="text-zinc-500">Bukti Karya</div>
                <div className="font-black text-zinc-950 dark:text-white">
                  {d.maturityBreakdown.evidencePoints}/30
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ========================================================= */}
        {/* 4. PROGRESS OVERVIEW (ACTUAL DATABASE METRICS ONLY)       */}
        {/* ========================================================= */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight">
              {t("Ringkasan Progres Nyata", "Progress Overview")}
            </h2>
            <span className="text-[11px] font-medium text-zinc-500">
              {t("Seluruh angka dihitung dari catatan database pribadi Anda", "All metrics computed from your live database records")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Assessment Completion */}
            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                <span>{t("Asesmen Minat", "Assessments")}</span>
                <Target className="h-4 w-4 text-red-600" />
              </div>
              <div className="text-2xl font-black text-zinc-950 dark:text-white">
                {d.assessmentCompleted ? t("Selesai", "Completed") : t("Belum Ada", "Pending")}
              </div>
              <p className="text-[11px] text-zinc-500 line-clamp-2">
                {d.assessmentCompleted
                  ? `${d.assessmentCount} hasil · ${d.hollandSummary || "RIASEC"}`
                  : t("Belum ada percobaan asesmen tercatat.", "No assessment attempts recorded yet.")}
              </p>
            </div>

            {/* Career Profile Completion */}
            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                <span>{t("Kelengkapan Profil", "Career Profile")}</span>
                <UserCheck className="h-4 w-4 text-red-600" />
              </div>
              <div className="text-2xl font-black text-zinc-950 dark:text-white">
                {d.profileCompletion}%
              </div>
              <p className="text-[11px] text-zinc-500 line-clamp-2">
                {d.targetCareerTitle
                  ? t(`Target: ${d.targetCareerTitle}`, `Target: ${d.targetCareerTitle}`)
                  : t("Target okupasi belum ditentukan.", "No target occupation set yet.")}
              </p>
            </div>

            {/* IDP Progress */}
            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                <span>{t("Progres IDP", "IDP Progress")}</span>
                <TrendingUp className="h-4 w-4 text-red-600" />
              </div>
              <div className="text-2xl font-black text-zinc-950 dark:text-white">
                {d.activeIdp ? `${d.activeIdp.progressPercentage}%` : "0%"}
              </div>
              <p className="text-[11px] text-zinc-500 line-clamp-2">
                {d.activeIdp
                  ? `${d.activeIdp.completedCount}/${d.activeIdp.activityCount} aktivitas · ${d.activeIdp.title}`
                  : t("Belum memiliki rencana pengembangan aktif.", "No active development plan yet.")}
              </p>
            </div>

            {/* Portfolio Evidence */}
            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                <span>{t("Bukti Portofolio", "Portfolio Evidence")}</span>
                <FileCheck className="h-4 w-4 text-red-600" />
              </div>
              <div className="text-2xl font-black text-zinc-950 dark:text-white">
                {d.evidenceFilesCount} {t("Bukti", "Files")}
              </div>
              <p className="text-[11px] text-zinc-500">
                {d.portfolioItemsCount} item karya · {d.validatedEvidenceCount} tervalidasi mentor
              </p>
            </div>

            {/* Career Readiness */}
            <div className="rounded-2xl border border-red-200/80 dark:border-red-900 bg-red-50/40 dark:bg-red-950/20 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-red-700 dark:text-red-300">
                <span>{t("Kesiapan Karier", "Career Readiness")}</span>
                <Award className="h-4 w-4 text-red-600" />
              </div>
              <div className="text-2xl font-black text-zinc-950 dark:text-white">
                {d.careerMaturityScore}/100
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                {d.skillGapCount > 0
                  ? `${d.skillGapCount} skill gap teridentifikasi`
                  : d.skillPassportCounts.mentorValidated > 0
                  ? `${d.skillPassportCounts.mentorValidated} kompetensi Tier-3`
                  : t("Kumpulkan bukti untuk naik ke tier siap.", "Add evidence to advance readiness.")}
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 5. RECOMMENDED ACTIVITIES & 7. NOTIFICATIONS              */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 5. Recommended Activities (7 cols) */}
          <section className="lg:col-span-7 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                  {t("Langkah Berikutnya yang Disarankan", "Recommended Next Steps")}
                </span>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white mt-0.5">
                  {t("Rekomendasi Aktivitas Personal", "Recommended Activities")}
                </h2>
              </div>
              <span className="text-[11px] font-mono font-bold text-zinc-500">
                {d.recommendedActivities.length} AKSI
              </span>
            </div>

            {d.recommendedActivities.length > 0 ? (
              <div className="space-y-3">
                {d.recommendedActivities.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-red-400 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/60 text-red-600">
                          {rec.pillar}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            rec.priority === "HIGH"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
                          }`}
                        >
                          {rec.priority}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-zinc-950 dark:text-white">
                        {rec.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {rec.description}
                      </p>
                      <p className="text-[11px] text-zinc-500">{rec.reason}</p>
                    </div>

                    <Link
                      href={rec.href}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs font-bold text-white transition-colors"
                    >
                      <span>{rec.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-8 text-center text-xs text-zinc-500">
                <CheckCircle2 className="h-7 w-7 text-emerald-600 mx-auto mb-2" />
                {t("Seluruh tonggak utama karier saat ini sudah terpenuhi!", "All major milestones are currently complete!")}
              </div>
            )}
          </section>

          {/* 7. Notifications (5 cols) */}
          <section className="lg:col-span-5 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-red-600" />
                  <h2 className="text-lg font-black text-zinc-950 dark:text-white">
                    {t("Notifikasi Akun & Progres", "Notifications")}
                  </h2>
                </div>
                <span className="font-mono text-[11px] font-bold text-zinc-500">
                  {d.pendingTasksCount} {t("TUGAS", "TASKS")}
                </span>
              </div>

              {d.recentNotifications.length > 0 ? (
                <div className="space-y-3">
                  {d.recentNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`rounded-2xl border p-3.5 space-y-1.5 transition-colors ${
                        notif.isRead
                          ? "border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30"
                          : "border-red-200/80 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-zinc-950 dark:text-white">
                          {notif.title}
                        </span>
                        {!notif.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkNotificationRead(notif.id)}
                            className="text-[10px] font-bold text-red-600 hover:underline shrink-0 cursor-pointer"
                          >
                            {t("Tandai Baca", "Mark Read")}
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {notif.message}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        {notif.linkUrl && (
                          <Link href={notif.linkUrl} className="font-bold text-red-600 hover:underline">
                            {t("Buka", "Open")} →
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-8 text-center text-xs text-zinc-500">
                  <Bell className="h-6 w-6 text-zinc-300 mx-auto mb-2" />
                  {t(
                    "Belum ada notifikasi baru. Aktivitas validasi mentor dan tugas bimbingan akan muncul di sini.",
                    "No new notifications yet. Mentor reviews and task updates will appear here."
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <Link
                href="/mentoring"
                className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-200 hover:text-red-600 transition-colors"
              >
                <span>{t("Buka Portal Diskusi & Tugas Mentor", "Open Mentoring Portal")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>

        {/* ========================================================= */}
        {/* 6. QUICK ACCESS (ASSESS, MAP, DEVELOP, PROVE, MATCH, AI)  */}
        {/* ========================================================= */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight">
              {t("Akses Cepat Modul CareerPath", "Quick Access")}
            </h2>
            <span className="text-xs text-zinc-500">
              {t("5 Pilar Resmi + AI Career Mentor", "5 Official Modules + AI Career Mentor")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:border-red-600 hover:shadow-md transition-all group flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                      {item.code}
                    </span>
                    <Icon className="h-4 w-4 text-red-600 group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-zinc-950 dark:text-white group-hover:text-red-600 transition-colors">
                      {item.name}
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
