"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Bell,
  RefreshCw,
  AlertCircle,
  Clock,
} from "lucide-react";
import {
  Briefcase as PhBriefcase,
  Compass as PhCompass,
  GraduationCap as PhGraduationCap,
  MapTrifold as PhMapTrifold,
  Medal as PhMedal,
  Robot as PhRobot,
  SealCheck as PhSealCheck,
  Target as PhTarget,
  TrendUp as PhTrendUp,
  UserCheck as PhUserCheck,
} from "@phosphor-icons/react";
import { MaturityBadge } from "@/components/MaturityBadge";
import { KoriLoadingView } from "@/components/KoriMascot";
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
      <KoriLoadingView
        title={t("Kori sedang memuat Dashboard Karier…", "Kori is loading your Career Dashboard…")}
        subtitle={t("Menghitung skor kematangan, progres IDP, dan Skill Passport.", "Syncing maturity, IDP, and Skill Passport.")}
      />
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] mx-auto max-w-3xl px-4 py-20 text-center space-y-4 text-[#172033]">
        <AlertCircle className="h-10 w-10 text-[#2563EB] mx-auto" aria-hidden="true" />
        <h1 className="text-xl font-bold text-[#172033]">
          {t("Data Dashboard Belum Dapat Dimuat", "Unable to Load Dashboard")}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          {error || t("Silakan muat ulang atau masuk kembali.", "Please retry or sign in again.")}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => loadDashboard(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t("Coba Muat Ulang", "Retry")}</span>
          </button>
          <Link
            href="/login"
            className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] transition-colors"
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
      icon: PhTarget,
    },
    {
      code: "02",
      name: "MAP",
      desc: t("Peta Profesi & Jalur Studi", "Career & Study Map"),
      href: "/career-map",
      icon: PhMapTrifold,
    },
    {
      code: "03",
      name: "DEVELOP",
      desc: t("IDP & Skill Gap", "IDP & Skill Gaps"),
      href: "/development-plans",
      icon: PhGraduationCap,
    },
    {
      code: "04",
      name: "PROVE",
      desc: t("Skill Passport & Portofolio", "Skill Passport & Proof"),
      href: "/portfolio",
      icon: PhSealCheck,
    },
    {
      code: "05",
      name: "MATCH",
      desc: t("Magang, Beasiswa & Kerja", "Opportunities & Matching"),
      href: "/opportunities",
      icon: PhBriefcase,
    },
    {
      code: "AI",
      name: "AI Career Mentor",
      desc: t("Konsultasi Kontekstual 24/7", "24/7 Guided Mentoring"),
      href: "/ai-mentor",
      icon: PhRobot,
    },
  ];

  return (
    <div className="min-h-screen text-[#172033] font-sans pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-5">
        {/* 1. Compact Welcome Header */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="relative h-12 w-12 sm:h-14 sm:w-14 rounded-2xl overflow-hidden bg-[#2563EB] text-white flex items-center justify-center font-extrabold text-lg shrink-0 shadow-xs">
              {d.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={d.avatarUrl}
                  alt={d.studentName}
                  width={56}
                  height={56}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials || "KT"}</span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCE7F7] px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                  <PhCompass weight="duotone" className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{d.careerStage}</span>
                </span>
                <span className="rounded-full bg-white border border-[#DCE7F7] px-2.5 py-0.5 text-[11px] font-bold text-[#475569]">
                  {d.educationLevel}
                </span>
                <MaturityBadge stage={d.careerMaturity} />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
                {t("Halo", "Hello")}, {d.studentName}!
              </h1>

              <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-snug">
                {d.schoolName
                  ? `${d.schoolName}${d.studyProgram ? ` · ${d.studyProgram}` : ""}${
                      d.graduationYear ? ` (${d.graduationYear})` : ""
                    } — `
                  : ""}
                {d.careerAspiration
                  ? t(`Target Aspirasi: ${d.careerAspiration}`, `Aspiration: ${d.careerAspiration}`)
                  : t(
                      "Ringkasan kesiapan karier dan langkah prioritasmu hari ini.",
                      "Your career readiness overview and today's priority steps."
                    )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7F7] bg-white px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#F4F8FF] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#2563EB] ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>{refreshing ? t("Menyinkronkan…", "Syncing…") : t("Muat Ulang", "Refresh")}</span>
            </button>

            <Link
              href={!d.onboardingCompleted ? "/onboarding" : "/profile"}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <PhUserCheck weight="duotone" className="h-4 w-4" aria-hidden="true" />
              <span>
                {!d.onboardingCompleted
                  ? t("Lanjutkan Onboarding", "Resume Onboarding")
                  : t("Kelola Profil", "Edit Profile")}
              </span>
            </Link>
          </div>
        </section>

        {/* Pinned School-Notebook Note: Cita-Citaku & Target Pekerjaan */}
        <section className="kutub-notebook border-l-4 border-l-[#2563EB] px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span className="kutub-sticky px-2.5 py-1 text-xs font-bold shrink-0">
              {t("Cita-Citaku", "My Dream Goal")}
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#172554] truncate">
              {d.careerAspiration || t("Belum ditulis di Buku Karier", "Not written yet")}
            </span>
            <span className="hidden sm:inline text-[#CBD5E1]">|</span>
            <span className="text-xs text-[#64748B]">
              {t("Target Pekerjaan:", "Target Job:")}{" "}
              <strong className="text-[#2563EB]">
                {d.targetCareerTitle || t("Belum dipilih di Peta Pekerjaan", "Explore jobs in Career Map")}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <Link href="/profile" className="font-semibold text-[#64748B] hover:text-[#172554]">
              {t("Tulis Cita-cita →", "Edit Aspiration →")}
            </Link>
            <Link href="/career-map" className="font-bold text-[#2563EB] hover:underline">
              {t("Cari Pekerjaan →", "Explore Jobs →")}
            </Link>
          </div>
        </section>

        {/* 2. Primary Dense 12-Col Bento Dashboard */}
        {(() => {
          const score = Math.min(100, Math.max(0, d.careerMaturityScore));
          const progressValue = Math.max(score, d.profileCompletion > 0 ? Math.round((score + d.profileCompletion) / 2) : score);
          const primaryCta = d.recommendedActivities[0]?.href || "/assessments";
          const breakdownRows = [
            {
              label: t("Asesmen RIASEC", "RIASEC Assessment"),
              pts: d.maturityBreakdown.assessmentPoints,
              max: 20,
              href: "/assessments",
            },
            {
              label: t("Target Karier", "Career Target"),
              pts: d.maturityBreakdown.targetCareerPoints,
              max: 20,
              href: "/career-map",
            },
            {
              label: t("Progres IDP", "IDP Milestones"),
              pts: d.maturityBreakdown.idpPoints,
              max: 30,
              href: "/development-plans",
            },
            {
              label: t("Bukti Karya", "Verified Proof"),
              pts: d.maturityBreakdown.evidencePoints,
              max: 30,
              href: "/portfolio",
            },
          ];

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT COLUMN (7 cols): Readiness Progress + 4 Core Module KPIs + Quick Modules */}
              <div className="lg:col-span-7 space-y-5">
                <section className="kutub-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-lg font-bold text-[#172554]">
                          {t("Progres Profil Karier", "Career Readiness Overview")}
                        </h2>
                        <MaturityBadge stage={d.careerMaturity} />
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {t(
                          `Kematangan L1–L4 (${score}/100) · Kelengkapan profil ${d.profileCompletion}% · Stage ${d.careerStage} (${journeyPercent}%)`,
                          `L1–L4 Maturity (${score}/100) · Profile completeness ${d.profileCompletion}% · Stage ${d.careerStage} (${journeyPercent}%)`
                        )}
                      </p>
                    </div>

                    <Link
                      href={primaryCta}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors shadow-xs"
                    >
                      <span>{t("Lanjutkan", "Continue")}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  {/* Balanced Percentage + Bar */}
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-extrabold text-[#172554] tabular-nums shrink-0">
                      {progressValue}%
                    </span>
                    <div className="flex-1 space-y-1">
                      <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0D9488] transition-[width] duration-500"
                          style={{ width: `${Math.min(100, Math.max(6, progressValue))}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B]">
                        <span>{score >= 85 ? t("Siap Transisi Karier", "Transition Ready") : t("Progres menuju L4 Ready", "Progress toward L4 Ready")}</span>
                        <span className="font-mono text-[#172554] font-semibold">{score}/100 pts</span>
                      </div>
                    </div>
                  </div>

                  {/* L1-L4 Band Visual */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#EDF3FC]">
                    {maturityLevels.map((lvl) => {
                      const active = d.careerMaturity === lvl.stage;
                      return (
                        <div
                          key={lvl.tier}
                          className={`rounded-xl border px-3 py-2 space-y-0.5 transition-colors ${
                            active
                              ? "border-[#2563EB] bg-[#EFF6FF]"
                              : "border-[#DCE7F7] bg-[#F4F8FF]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-[11px] font-bold ${active ? "text-[#2563EB]" : "text-[#172554]"}`}>
                              {lvl.tier}
                            </span>
                            <span className="text-[11px] font-mono text-[#64748B] tabular-nums">{lvl.range}</span>
                          </div>
                          <p className="text-[11px] font-medium text-[#64748B] line-clamp-1">{lvl.criteria}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* 4 Pillar Contribution Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {breakdownRows.map((item) => {
                      const pct = Math.min(100, Math.round((item.pts / item.max) * 100));
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          className="group rounded-xl bg-[#F4F8FF] hover:bg-[#EFF6FF] border border-[#DCE7F7] hover:border-[#2563EB]/50 px-3 py-2 space-y-1.5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1 text-xs">
                            <span className="font-semibold text-[#172554] group-hover:text-[#2563EB] truncate">
                              {item.label}
                            </span>
                            <span className="font-mono font-bold text-[#172033] tabular-nums shrink-0">
                              {item.pts}/{item.max}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#DCE7F7] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#2563EB] transition-[width] duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* 4 Essential Status KPI Tiles Visible Above the Fold */}
                <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <Link href="/assessments" className="kutub-card p-4 flex flex-col justify-between gap-2.5 hover:border-[#2563EB] transition-colors group">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#64748B]">{t("Asesmen", "Assessment")}</span>
                      <span className="h-7 w-7 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                        <PhTarget weight="duotone" className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#172554] leading-tight">
                        {d.assessmentCompleted ? t("Selesai", "Done") : t("Belum", "Pending")}
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5 truncate group-hover:text-[#2563EB] transition-colors">
                        {d.assessmentCompleted ? `${d.assessmentCount} hasil · ${d.hollandSummary || "RIASEC"}` : t("Ambil tes RIASEC", "Take RIASEC test")}
                      </p>
                    </div>
                  </Link>

                  <Link href="/career-map" className="kutub-card p-4 flex flex-col justify-between gap-2.5 hover:border-[#2563EB] transition-colors group">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#64748B]">{t("Profil & Target", "Profile")}</span>
                      <span className="h-7 w-7 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                        <PhUserCheck weight="duotone" className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#172554] leading-tight tabular-nums">
                        {d.profileCompletion}%
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5 truncate group-hover:text-[#2563EB] transition-colors">
                        {d.targetCareerTitle || t("Belum pilih target", "Set career target")}
                      </p>
                    </div>
                  </Link>

                  <Link href="/development-plans" className="kutub-card p-4 flex flex-col justify-between gap-2.5 hover:border-[#2563EB] transition-colors group">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#64748B]">{t("Rencana IDP", "Action Plan")}</span>
                      <span className="h-7 w-7 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-[#0D9488] flex items-center justify-center shrink-0">
                        <PhTrendUp weight="duotone" className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#172554] leading-tight tabular-nums">
                        {d.activeIdp ? `${d.activeIdp.progressPercentage}%` : "0%"}
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5 truncate group-hover:text-[#2563EB] transition-colors">
                        {d.activeIdp ? `${d.activeIdp.completedCount}/${d.activeIdp.activityCount} aktif` : t("Susun target IDP", "Create IDP roadmap")}
                      </p>
                    </div>
                  </Link>

                  <Link href="/portfolio" className="kutub-card p-4 flex flex-col justify-between gap-2.5 hover:border-[#2563EB] transition-colors group">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#64748B]">Skill Passport</span>
                      <span className="h-7 w-7 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center shrink-0">
                        <PhSealCheck weight="duotone" className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#172554] leading-tight tabular-nums">
                        {d.evidenceFilesCount} {t("Bukti", "Items")}
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5 truncate group-hover:text-[#2563EB] transition-colors">
                        {d.portfolioItemsCount} karya · {d.validatedEvidenceCount} valid
                      </p>
                    </div>
                  </Link>
                </section>

                {/* Quick Access Core Modules */}
                <section className="kutub-card p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#172554]">
                      {t("Akses Cepat Modul KUTUB", "Core KUTUB Modules")}
                    </h2>
                    <span className="text-xs text-[#64748B]">
                      {t("6 Alur Terintegrasi", "6 Integrated Flows")}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {quickAccessItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:bg-white hover:border-[#2563EB] p-3.5 transition-all group flex items-center gap-3"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#DCE7F7] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                            <Icon weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[10px] font-mono font-bold text-[#2563EB]">{item.code}</div>
                            <div className="text-xs font-bold text-[#172554] truncate group-hover:text-[#2563EB]">
                              {item.name}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN (5 cols): Langkah Berikutnya + Aktivitas & Notifikasi */}
              <div className="lg:col-span-5 space-y-4">
                <section className="kutub-notebook border-l-4 border-l-[#0D9488] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3 border-b border-[#EDF3FC] pb-2.5">
                    <div>
                      <h2 className="text-base font-bold text-[#172554]">
                        {t("Langkah Berikutnya", "Recommended Next Actions")}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        {t("Prioritas aktivitas yang disarankan saat ini.", "Recommended priority actions for you.")}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-1 text-xs font-bold text-[#2563EB] tabular-nums shrink-0">
                      {d.recommendedActivities.length} {t("Aksi", "Actions")}
                    </span>
                  </div>

                  {d.recommendedActivities.length > 0 ? (
                    <div className="space-y-2.5">
                      {d.recommendedActivities.slice(0, 4).map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] p-3 flex items-center justify-between gap-3 hover:border-[#2563EB]/50 transition-colors"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono font-bold text-[#2563EB]">
                                {rec.pillar}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  rec.priority === "HIGH"
                                    ? "bg-[#FEF3C7] text-[#D97706]"
                                    : "bg-white text-[#475569] border border-[#DCE7F7]"
                                }`}
                              >
                                {rec.priority}
                              </span>
                            </div>
                            <h3 className="text-sm font-bold text-[#172554] truncate">{rec.title}</h3>
                            <p className="text-xs text-[#64748B] line-clamp-1">{rec.description}</p>
                          </div>

                          <Link
                            href={rec.href}
                            className="shrink-0 inline-flex items-center justify-center gap-1 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                          >
                            <span>{rec.ctaLabel || t("Mulai", "Start")}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F8FF] px-4 py-3.5 flex items-center gap-3 text-xs text-[#64748B]">
                      <CheckCircle2 className="h-5 w-5 text-[#0D9488] shrink-0" aria-hidden="true" />
                      <span>{t("Seluruh tonggak utama karier saat ini sudah terpenuhi.", "All major milestones are currently complete.")}</span>
                    </div>
                  )}
                </section>

                <section className="kutub-card p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#EDF3FC] pb-2.5">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                      <h2 className="text-base font-bold text-[#172554]">
                        {t("Aktivitas & Notifikasi", "Recent Activities")}
                      </h2>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#64748B] tabular-nums">
                      {d.pendingTasksCount} {t("Tugas", "Tasks")}
                    </span>
                  </div>

                  {d.recentNotifications.length > 0 ? (
                    <div className="space-y-2">
                      {d.recentNotifications.slice(0, 3).map((notif) => (
                        <div
                          key={notif.id}
                          className={`rounded-xl border p-3 space-y-1 transition-colors ${
                            notif.isRead
                              ? "border-[#DCE7F7] bg-[#F4F8FF]"
                              : "border-[#BFDBFE] bg-[#EFF6FF]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-[#172554]">{notif.title}</span>
                            {!notif.isRead && (
                              <button
                                type="button"
                                onClick={() => handleMarkNotificationRead(notif.id)}
                                className="text-[11px] font-semibold text-[#2563EB] hover:underline shrink-0 cursor-pointer"
                              >
                                {t("Tandai Baca", "Mark Read")}
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-[#475569] leading-snug line-clamp-2">{notif.message}</p>
                          <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                              })}
                            </span>
                            {notif.linkUrl && (
                              <Link href={notif.linkUrl} className="font-bold text-[#2563EB] hover:underline">
                                {t("Buka →", "Open →")}
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-3.5 py-3 flex items-center gap-3 text-xs text-[#64748B]">
                      <span className="h-8 w-8 rounded-lg bg-white border border-[#DCE7F7] text-[#2563EB] flex items-center justify-center shrink-0">
                        <Bell className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="leading-snug">
                        {t(
                          "Belum ada notifikasi baru. Tinjauan mentor dan tugas bimbingan tampil di sini.",
                          "No new notifications yet. Mentor reviews and tasks appear here."
                        )}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#EDF3FC] flex items-center justify-between text-xs">
                    <Link href="/opportunities" className="font-semibold text-[#64748B] hover:text-[#2563EB]">
                      {t("Peluang Karier →", "Opportunities →")}
                    </Link>
                    <Link href="/mentoring" className="font-semibold text-[#2563EB] hover:underline">
                      {t("Portal Mentor →", "Mentor Portal →")}
                    </Link>
                  </div>
                </section>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
