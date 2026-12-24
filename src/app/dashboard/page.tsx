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
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* 1. Clean Daylight Welcome Header (Frame 11) */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-1">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-2xl overflow-hidden bg-[#2563EB] text-white flex items-center justify-center font-extrabold text-lg shrink-0 shadow-xs">
              {d.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={d.avatarUrl}
                  alt={d.studentName}
                  width={64}
                  height={64}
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

              <h1 className="text-2xl sm:text-4xl font-bold text-[#172554] tracking-tight">
                {t("Halo", "Hello")}, {d.studentName}!
              </h1>

              <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-relaxed">
                {d.schoolName
                  ? `${d.schoolName}${d.studyProgram ? ` · ${d.studyProgram}` : ""}${
                      d.graduationYear ? ` (${d.graduationYear})` : ""
                    } — `
                  : ""}
                {d.careerAspiration
                  ? t(`Target Aspirasi: ${d.careerAspiration}`, `Aspiration: ${d.careerAspiration}`)
                  : t(
                      "Langkah kecil hari ini, untuk masa depan yang lebih besar.",
                      "Small consistent steps today, for a bigger future ahead."
                    )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7F7] bg-white px-4 py-2.5 text-xs font-semibold text-[#172033] hover:bg-[#F4F8FF] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#2563EB] ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>{refreshing ? t("Menyinkronkan…", "Syncing…") : t("Muat Ulang", "Refresh")}</span>
            </button>

            <Link
              href={!d.onboardingCompleted ? "/onboarding" : "/profile"}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white transition-colors"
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

        {/* 2. Career Progress & Recommended Next Steps (Frame 11 Signature Layout) */}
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
            <section className="kutub-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-[#172554]">
                        {t("Progres Profil Karier", "Career Profile Progress")}
                      </h2>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {t(
                          `Kematangan L1–L4 (${score}/100) · Kelengkapan profil ${d.profileCompletion}%`,
                          `L1–L4 Maturity (${score}/100) · Profile completeness ${d.profileCompletion}%`
                        )}
                      </p>
                    </div>
                    <MaturityBadge stage={d.careerMaturity} />
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#172554] tabular-nums">
                      {progressValue}%
                    </span>
                    <span className="text-xs font-semibold text-[#0D9488]">
                      {score >= 85
                        ? t("Siap Transisi Karier", "Career Transition Ready")
                        : t("Terus kembangkan langkahmu", "Keep building momentum")}
                    </span>
                  </div>

                  <div className="h-3 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0D9488] transition-[width] duration-500"
                      style={{ width: `${Math.min(100, Math.max(6, progressValue))}%` }}
                    />
                  </div>
                </div>

                <Link
                  href={primaryCta}
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-6 py-3 text-xs sm:text-sm font-semibold text-white transition-colors shadow-xs"
                >
                  <span>{t("Lanjutkan", "Continue")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Compact L1-L4 Band & 4 Pillars */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3 border-t border-[#EDF3FC]">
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
                        <span className="text-[10px] font-mono text-[#64748B] tabular-nums">{lvl.range}</span>
                      </div>
                      <p className="text-[10.5px] font-medium text-[#64748B] line-clamp-1">{lvl.criteria}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {breakdownRows.map((item) => {
                  const pct = Math.min(100, Math.round((item.pts / item.max) * 100));
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="group rounded-xl bg-[#F4F8FF] hover:bg-[#EFF6FF] border border-[#DCE7F7] hover:border-[#2563EB]/50 px-3 py-2.5 space-y-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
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
          );
        })()}

        {/* Langkah Berikutnya (Frame 11 Actionable Next Steps) */}
        <section className="kutub-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#172554]">
                {t("Langkah Berikutnya", "Recommended Next Actions")}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {t("Rekomendasi aktivitas prioritas berdasarkan progres kariermu saat ini.", "Priority actions matched to your current readiness stage.")}
              </p>
            </div>
            <span className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-1 text-xs font-bold text-[#2563EB] tabular-nums">
              {d.recommendedActivities.length} {t("Aksi", "Actions")}
            </span>
          </div>

          {d.recommendedActivities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {d.recommendedActivities.slice(0, 4).map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-[#DCE7F7] bg-[#F4F8FF] p-4 flex items-center justify-between gap-4 hover:border-[#2563EB]/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-[#DCE7F7] text-[#2563EB] shadow-2xs">
                      <PhTarget weight="duotone" className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-[#2563EB]">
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
                  </div>

                  <Link
                    href={rec.href}
                    className="shrink-0 inline-flex items-center justify-center gap-1 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <span>{rec.ctaLabel || t("Mulai", "Start")}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F4F8FF] p-8 text-center text-xs text-[#64748B]">
              <CheckCircle2 className="h-7 w-7 text-[#0D9488] mx-auto mb-2" aria-hidden="true" />
              {t("Seluruh tonggak utama karier saat ini sudah terpenuhi.", "All major milestones are currently complete.")}
            </div>
          )}
        </section>

        {/* 3. Concise Status & Upcoming Activities / Notifications Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 4 Essential Status Cards */}
          <section className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="kutub-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>{t("Status Asesmen", "Assessment Status")}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <PhTarget weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-xl font-extrabold text-[#172554]">
                {d.assessmentCompleted ? t("Sudah Selesai", "Completed") : t("Belum Diambil", "Not Started")}
              </div>
              <p className="text-xs text-[#64748B] line-clamp-2">
                {d.assessmentCompleted
                  ? `${d.assessmentCount} hasil · ${d.hollandSummary || "RIASEC"}`
                  : t("Ikuti asesmen RIASEC untuk mengetahui profil minatmu.", "Take the RIASEC test to discover your trait profile.")}
              </p>
            </div>

            <div className="kutub-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>{t("Kelengkapan Profil", "Profile Readiness")}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <PhUserCheck weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-xl font-extrabold text-[#172554] tabular-nums">
                {d.profileCompletion}%
              </div>
              <p className="text-xs text-[#64748B] line-clamp-2">
                {d.targetCareerTitle
                  ? t(`Target: ${d.targetCareerTitle}`, `Target: ${d.targetCareerTitle}`)
                  : t("Target okupasi belum ditentukan.", "No target occupation set yet.")}
              </p>
            </div>

            <div className="kutub-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>{t("Rencana Aksi IDP", "Action Plan IDP")}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0D9488]">
                  <PhTrendUp weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-xl font-extrabold text-[#172554] tabular-nums">
                {d.activeIdp ? `${d.activeIdp.progressPercentage}%` : "0%"}
              </div>
              <p className="text-xs text-[#64748B] line-clamp-2">
                {d.activeIdp
                  ? `${d.activeIdp.completedCount}/${d.activeIdp.activityCount} aktivitas · ${d.activeIdp.title}`
                  : t("Belum ada target rencana aksi aktif.", "No active IDP milestones yet.")}
              </p>
            </div>

            <div className="kutub-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>Skill Passport</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706]">
                  <PhSealCheck weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-xl font-extrabold text-[#172554] tabular-nums">
                {d.evidenceFilesCount} {t("Bukti", "Items")}
              </div>
              <p className="text-xs text-[#64748B]">
                {d.portfolioItemsCount} item karya · {d.validatedEvidenceCount} tervalidasi mentor
              </p>
            </div>
          </section>

          {/* Upcoming Activities & Notifications */}
          <section className="lg:col-span-5 kutub-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#EDF3FC] pb-3.5">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[#172554]">
                    {t("Aktivitas & Notifikasi", "Activities & Notifications")}
                  </h2>
                </div>
                <span className="font-mono text-xs font-bold text-[#64748B] tabular-nums">
                  {d.pendingTasksCount} {t("Tugas", "Tasks")}
                </span>
              </div>

              {d.recentNotifications.length > 0 ? (
                <div className="space-y-2.5">
                  {d.recentNotifications.slice(0, 4).map((notif) => (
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
                      <p className="text-[11px] text-[#475569] leading-relaxed">{notif.message}</p>
                      <div className="flex items-center justify-between text-[10px] text-[#64748B] pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        {notif.linkUrl && (
                          <Link href={notif.linkUrl} className="font-bold text-[#2563EB] hover:underline">
                            {t("Buka", "Open")}
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F8FF] p-7 text-center text-xs text-[#64748B]">
                  <Bell className="h-6 w-6 text-[#94A3B8] mx-auto mb-2" aria-hidden="true" />
                  {t(
                    "Belum ada notifikasi baru. Tinjauan mentor dan tugas bimbingan akan muncul di sini.",
                    "No new notifications yet. Mentor reviews and updates appear here."
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#EDF3FC] flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Stage: <strong className="text-[#172554]">{d.careerStage} ({journeyPercent}%)</strong></span>
              <Link
                href="/mentoring"
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                <span>{t("Portal Mentor", "Mentor Portal")}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        {/* 4. Quick Access Core Modules */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#172554] tracking-tight">
              {t("Akses Cepat Modul KUTUB", "Core KUTUB Modules")}
            </h2>
            <span className="text-xs text-[#64748B]">
              {t("5 Pilar Pengembangan + AI Career Companion", "5 Development Pillars + AI Companion")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="kutub-card p-4 hover:border-[#2563EB] transition-all group flex flex-col justify-between gap-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB]">
                      {item.code}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                      <Icon weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#172554] group-hover:text-[#2563EB] transition-colors">
                      {item.name}
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">{item.desc}</p>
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
