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
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";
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
  const [avatarFailed, setAvatarFailed] = useState(false);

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
      <div className="min-h-screen bg-[#09111F] mx-auto max-w-3xl px-4 py-20 text-center space-y-4 text-white">
        <AlertCircle className="h-10 w-10 text-[#93C5FD] mx-auto" aria-hidden="true" />
        <h1 className="text-xl font-bold text-white">
          {t("Data Dashboard Belum Dapat Dimuat", "Unable to Load Dashboard")}
        </h1>
        <p className="text-xs sm:text-sm text-white/65">
          {error || t("Silakan muat ulang atau masuk kembali.", "Please retry or sign in again.")}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => loadDashboard(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F] cursor-pointer transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t("Coba Muat Ulang", "Retry")}</span>
          </button>
          <Link
            href="/login"
            className="rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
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
    <div className="min-h-screen bg-[#09111F] text-white font-sans pb-24 lg:pb-12 selection:bg-[#0640E5] selection:text-white">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 space-y-8">
        <KoriCompanionBanner
          badge={`Kori · ${d.careerStage}`}
          step={d.careerMaturity === "READY" ? 6 : 3}
          message={
            d.assessmentCompleted
              ? t(
                  "Keren! Potensimu sudah terbaca. Yuk tutup celah skill lewat IDP dan kumpulkan bukti proyek biar siap dilirik mentor & perekrut.",
                  "Nice! Your strengths are mapped. Close your skill gaps in IDP and ship portfolio proof for mentors and employers."
                )
              : t(
                  "Halo! Yuk mulai cek minat 5 menit dulu biar Kori bisa bukakan jalur masuk ke karier yang paling pas buatmu.",
                  "Hi! Take the 5-minute interest check so Kori can map the clearest path into your target career."
                )
          }
        />

        <section className="relative overflow-hidden rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-2xl overflow-hidden bg-[#09111F] text-white flex items-center justify-center font-extrabold text-xl shrink-0 border border-white/20">
                {d.avatarUrl && !avatarFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={d.avatarUrl}
                    alt={d.studentName}
                    width={80}
                    height={80}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials || "CP"}</span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/35 border border-[#93C5FD]/35 px-3 py-0.5 text-[11px] font-bold text-[#DBEAFE]">
                    <PhCompass weight="duotone" className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
                    <span>Career Stage: {d.careerStage}</span>
                  </span>
                  <span className="rounded-full bg-white/10 border border-white/16 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {d.educationLevel}
                  </span>
                  <MaturityBadge stage={d.careerMaturity} />
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {getPersonalizedGreeting(t)}, {d.studentName}
                </h1>

                <p className="text-xs sm:text-sm text-white/75 max-w-2xl leading-relaxed">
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
                className="inline-flex items-center gap-2 rounded-full border border-white/22 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/18 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-[#93C5FD] ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                <span>{refreshing ? t("Menyinkronkan…", "Syncing…") : t("Muat Ulang Data", "Refresh")}</span>
              </button>

              <Link
                href={!d.onboardingCompleted ? "/onboarding" : "/profile"}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F] transition-colors"
              >
                <PhUserCheck weight="duotone" className="h-4 w-4" aria-hidden="true" />
                <span>
                  {!d.onboardingCompleted
                    ? t("Lanjutkan Onboarding", "Resume Onboarding")
                    : t("Kelola Profil", "Edit Profile")}
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Visual Career-Entry Milestone Strip */}
        <section className="rounded-3xl border border-white/14 bg-[#0D182C]/90 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#93C5FD]">
                {t("Peta Jalan Masuk Industri", "Your Career-Entry Track")}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white">
                {d.targetCareerTitle
                  ? t(`Menuju Peran: ${d.targetCareerTitle}`, `Path Toward: ${d.targetCareerTitle}`)
                  : t("4 Langkah Menuju Karier Impianmu", "4 Steps Toward Your Dream Role")}
              </h2>
            </div>
            <span className="rounded-full bg-[#0640E5]/30 border border-[#93C5FD]/30 px-3 py-1 text-xs font-mono font-bold text-[#FDE68A]">
              {d.careerMaturityScore}% {t("siap masuk", "ready")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                num: "01",
                title: t("Kenali Minat", "Discover Fit"),
                done: d.assessmentCompleted,
                status: d.assessmentCompleted
                  ? d.hollandSummary || t("Profil selesai", "Fit mapped")
                  : t("Mulai tes 5 menit", "Take 5-min test"),
                href: "/assessments",
              },
              {
                num: "02",
                title: t("Kunci Target Peran", "Lock Target Role"),
                done: Boolean(d.targetCareerTitle),
                status: d.targetCareerTitle || t("Pilih 1 peran tujuan", "Pick 1 target role"),
                href: "/career-map",
              },
              {
                num: "03",
                title: t("Karya & Skill Gap", "Skills & Portfolio"),
                done: d.evidenceFilesCount > 0 || (d.activeIdp?.progressPercentage ?? 0) >= 50,
                status:
                  d.evidenceFilesCount > 0
                    ? `${d.evidenceFilesCount} ${t("bukti karya", "proofs")} · ${d.activeIdp?.progressPercentage ?? 0}% IDP`
                    : `${d.activeIdp?.progressPercentage ?? 0}% IDP`,
                href: "/portfolio",
              },
              {
                num: "04",
                title: t("Validasi & Peluang", "Mentor & Entry Roles"),
                done: d.validatedEvidenceCount > 0,
                status:
                  d.validatedEvidenceCount > 0
                    ? t("Siap lamar peluang", "Ready for roles")
                    : t("Cek lowongan & magang", "Browse opportunities"),
                href: "/opportunities",
              },
            ].map((step) => (
              <Link
                key={step.num}
                href={step.href}
                className={`group rounded-2xl border p-4 flex items-start justify-between gap-3 transition-all ${
                  step.done
                    ? "bg-[#0640E5]/20 border-[#93C5FD]/40 hover:bg-[#0640E5]/28"
                    : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-6 w-6 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                        step.done
                          ? "bg-emerald-400 text-[#09111F]"
                          : "bg-white/12 text-[#FDE68A]"
                      }`}
                    >
                      {step.done ? "✓" : step.num}
                    </span>
                    <span className="text-xs font-bold text-white truncate">{step.title}</span>
                  </div>
                  <div className="text-[11px] text-white/70 truncate pl-8">{step.status}</div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-white/50 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. CAREER JOURNEY & 3. CAREER MATURITY (L1 - L4)          */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: Stepped Vertical Career Route */}
          <section className="lg:col-span-6 rounded-3xl border border-white/14 bg-[#0D182C]/90 backdrop-blur-xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                  <PhCompass weight="duotone" className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                  <span>{t("Perjalanan Karier", "Career Journey")}</span>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {t("Tahapan Karier Saat Ini", "Current Journey Stage")}
                </h2>
              </div>
              <div className="text-right shrink-0">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-mono font-bold text-[#09111F]">
                  <span>0{(activeJourneyIdx >= 0 ? activeJourneyIdx : 0) + 1}/04</span>
                  <span>·</span>
                  <span>{d.careerStage}</span>
                </div>
                <div className="mt-1 text-[11px] font-mono text-white/55 tabular-nums">
                  {journeyPercent}% {t("lintasan", "route")}
                </div>
              </div>
            </div>

            <div className="relative flex-1 flex flex-col justify-between space-y-2.5">
              {journeyStages.map((stage, idx) => {
                const isCurrent = stage.code === d.careerStage;
                const isPassed = activeJourneyIdx > idx;
                const isLast = idx === journeyStages.length - 1;
                return (
                  <div key={stage.code} className="relative flex items-stretch gap-3.5">
                    {/* Vertical connected spine */}
                    <div className="relative flex flex-col items-center w-7 shrink-0 pt-2">
                      <span
                        className={`relative z-10 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition-all ${
                          isCurrent
                            ? "bg-[#FDE68A] text-[#09111F] border-[#FDE68A] ring-4 ring-[#FDE68A]/20"
                            : isPassed
                            ? "bg-[#0640E5] text-white border-[#93C5FD]/60"
                            : "bg-[#09111F] text-white/45 border-white/20"
                        }`}
                      >
                        {isPassed ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          `0${idx + 1}`
                        )}
                      </span>
                      {!isLast && (
                        <span
                          className={`mt-1 w-0.5 flex-1 min-h-[18px] rounded-full ${
                            isPassed
                              ? "bg-[#5B83F6]"
                              : isCurrent
                              ? "bg-gradient-to-b from-[#FDE68A]/70 to-white/15"
                              : "border-l border-dashed border-white/20"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    {/* Horizontal milestone bar */}
                    <div
                      className={`flex-1 rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                        isCurrent
                          ? "bg-gradient-to-r from-[#0640E5]/36 to-[#0F1B33] border-[#93C5FD]/55 shadow-[0_10px_28px_rgba(6,64,229,0.22)]"
                          : isPassed
                          ? "bg-white/[0.045] border-[#93C5FD]/22"
                          : "bg-white/[0.025] border-white/10"
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-bold tracking-wide ${
                              isCurrent
                                ? "text-white"
                                : isPassed
                                ? "text-white/90"
                                : "text-white/60"
                            }`}
                          >
                            {stage.title}
                          </span>
                          <span className="text-[11px] font-medium text-white/50">
                            · {stage.subtitle}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] leading-snug ${
                            isCurrent ? "text-[#DBEAFE]/90" : "text-white/55"
                          }`}
                        >
                          {stage.desc}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isCurrent
                            ? "bg-[#FDE68A] text-[#09111F]"
                            : isPassed
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                            : "bg-white/8 text-white/50 border border-white/10"
                        }`}
                      >
                        {isCurrent
                          ? t("Aktif", "Active")
                          : isPassed
                          ? t("Selesai", "Done")
                          : t("Berikutnya", "Next")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Card 2: Quantitative L1-L4 Maturity Calibration & Score Breakdown */}
          {(() => {
            const score = Math.min(100, Math.max(0, d.careerMaturityScore));
            const r = 30;
            const c = 2 * Math.PI * r;
            const arc = (score / 100) * c;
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
              <section className="lg:col-span-6 rounded-3xl border border-white/14 bg-[#0D182C]/90 backdrop-blur-xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                      <PhTrendUp weight="duotone" className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                      <span>{t("Kematangan Karier", "Career Maturity")}</span>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-xl font-bold text-white tracking-tight">
                        {t("Indikator L1–L4", "L1–L4 Calibration")}
                      </h2>
                      <MaturityBadge stage={d.careerMaturity} />
                    </div>
                    <p className="text-[11px] text-white/60">
                      {t(
                        "Dihitung deterministik dari asesmen, target, IDP, dan bukti tervalidasi.",
                        "Computed deterministically from tests, target, IDP, and verified proof."
                      )}
                    </p>
                  </div>

                  {/* Radial Maturity Meter */}
                  <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
                    <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                      <circle cx="36" cy="36" r={r} stroke="rgba(255,255,255,0.12)" strokeWidth="5.5" />
                      <circle
                        cx="36"
                        cy="36"
                        r={r}
                        stroke={score >= 85 ? "#34D399" : "#FDE68A"}
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        strokeDasharray={c}
                        strokeDashoffset={c - arc}
                        style={{ transition: "stroke-dashoffset 600ms ease-out" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                      <span className="font-mono text-lg font-extrabold text-white tabular-nums">
                        {score}
                      </span>
                      <span className="font-mono text-[10px] text-white/45 mt-0.5">/100</span>
                    </div>
                  </div>
                </div>

                {/* Segmented L1-L4 Threshold Scale */}
                <div className="space-y-2.5">
                  <div className="relative h-2 rounded-full bg-white/8 overflow-hidden flex gap-0.5">
                    {maturityLevels.map((lvl, i) => {
                      const active = d.careerMaturity === lvl.stage;
                      const widthClass = i < 2 ? "w-[30%]" : i === 2 ? "w-[25%]" : "w-[15%]";
                      return (
                        <div
                          key={lvl.tier}
                          className={`${widthClass} h-full rounded-full transition-colors ${
                            active
                              ? "bg-[#FDE68A]"
                              : score >= Number(lvl.range.split("–")[0])
                              ? "bg-[#5B83F6]/70"
                              : "bg-white/10"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {maturityLevels.map((lvl) => {
                      const active = d.careerMaturity === lvl.stage;
                      return (
                        <div
                          key={lvl.tier}
                          className={`rounded-xl border px-3 py-2.5 space-y-1 transition-colors ${
                            active
                              ? "border-[#FDE68A]/55 bg-[#FDE68A]/10"
                              : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[11px] font-bold ${
                                active ? "text-[#FDE68A]" : "text-white/85"
                              }`}
                            >
                              {lvl.tier}
                            </span>
                            <span className="text-[10px] font-mono text-white/55 tabular-nums">
                              {lvl.range}
                            </span>
                          </div>
                          <div className="text-[10px] font-medium text-white/75 line-clamp-2 leading-snug">
                            {lvl.criteria}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4 Weighted Contribution Meters with direct deep-links */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
                  {breakdownRows.map((item) => {
                    const pct = Math.min(100, Math.round((item.pts / item.max) * 100));
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="group rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#93C5FD]/35 px-3.5 py-2.5 space-y-1.5 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-white/80 group-hover:text-white transition-colors">
                            {item.label}
                          </span>
                          <span className="font-mono font-bold text-white tabular-nums">
                            {item.pts}
                            <span className="text-white/45 font-normal">/{item.max}</span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#5B83F6] to-[#FDE68A] transition-[width] duration-500"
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
        </div>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {t("Ringkasan Progres Nyata", "Progress Overview")}
            </h2>
            <span className="text-xs font-medium text-white/55">
              {t("Seluruh angka dihitung dari catatan database pribadi Anda", "All metrics computed from your live database records")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-2xl border border-white/14 bg-gradient-to-br from-[#132447]/90 via-[#0F1B33]/88 to-[#09111F]/92 backdrop-blur-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-white/70">
                <span>{t("Asesmen Minat", "Assessments")}</span>
                <span className="kutub-icon-badge h-8 w-8 text-[#93C5FD]">
                  <PhTarget weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white">
                {d.assessmentCompleted ? t("Selesai", "Completed") : t("Belum Ada", "Pending")}
              </div>
              <p className="text-[11px] text-white/60 line-clamp-2">
                {d.assessmentCompleted
                  ? `${d.assessmentCount} hasil · ${d.hollandSummary || "RIASEC"}`
                  : t("Belum ada percobaan asesmen tercatat.", "No assessment attempts recorded yet.")}
              </p>
            </div>

            <div className="rounded-2xl border border-white/14 bg-gradient-to-br from-[#132447]/90 via-[#0F1B33]/88 to-[#09111F]/92 backdrop-blur-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-white/70">
                <span>{t("Kelengkapan Profil", "Career Profile")}</span>
                <span className="kutub-icon-badge h-8 w-8 text-[#93C5FD]">
                  <PhUserCheck weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white tabular-nums">
                {d.profileCompletion}%
              </div>
              <p className="text-[11px] text-white/60 line-clamp-2">
                {d.targetCareerTitle
                  ? t(`Target: ${d.targetCareerTitle}`, `Target: ${d.targetCareerTitle}`)
                  : t("Target okupasi belum ditentukan.", "No target occupation set yet.")}
              </p>
            </div>

            <div className="rounded-2xl border border-white/14 bg-gradient-to-br from-[#132447]/90 via-[#0F1B33]/88 to-[#09111F]/92 backdrop-blur-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-white/70">
                <span>{t("Progres IDP", "IDP Progress")}</span>
                <span className="kutub-icon-badge h-8 w-8 text-[#93C5FD]">
                  <PhTrendUp weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white tabular-nums">
                {d.activeIdp ? `${d.activeIdp.progressPercentage}%` : "0%"}
              </div>
              <p className="text-[11px] text-white/60 line-clamp-2">
                {d.activeIdp
                  ? `${d.activeIdp.completedCount}/${d.activeIdp.activityCount} aktivitas · ${d.activeIdp.title}`
                  : t("Belum memiliki rencana pengembangan aktif.", "No active development plan yet.")}
              </p>
            </div>

            <div className="rounded-2xl border border-white/14 bg-gradient-to-br from-[#132447]/90 via-[#0F1B33]/88 to-[#09111F]/92 backdrop-blur-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-white/70">
                <span>{t("Bukti Portofolio", "Portfolio Evidence")}</span>
                <span className="kutub-icon-badge h-8 w-8 text-[#93C5FD]">
                  <PhSealCheck weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white tabular-nums">
                {d.evidenceFilesCount} {t("Bukti", "Files")}
              </div>
              <p className="text-[11px] text-white/60">
                {d.portfolioItemsCount} item karya · {d.validatedEvidenceCount} tervalidasi mentor
              </p>
            </div>

            <div className="rounded-2xl border border-[#93C5FD]/35 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/26 to-[#0B1736]/65 backdrop-blur-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#93C5FD]">
                <span>{t("Kesiapan Karier", "Career Readiness")}</span>
                <span className="kutub-icon-badge h-8 w-8 text-[#FDE68A]">
                  <PhMedal weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white tabular-nums">
                {d.careerMaturityScore}/100
              </div>
              <p className="text-[11px] text-white/75">
                {d.skillGapCount > 0
                  ? `${d.skillGapCount} skill gap teridentifikasi`
                  : d.skillPassportCounts.mentorValidated > 0
                  ? `${d.skillPassportCounts.mentorValidated} kompetensi Tier-3`
                  : t("Kumpulkan bukti untuk naik ke tier siap.", "Add evidence to advance readiness.")}
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-7 rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-bold text-[#93C5FD]">
                  {t("Langkah Berikutnya yang Disarankan", "Recommended Next Steps")}
                </span>
                <h2 className="text-xl font-bold text-white mt-0.5">
                  {t("Rekomendasi Aktivitas Personal", "Recommended Activities")}
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-white/60 tabular-nums">
                {d.recommendedActivities.length} Aksi
              </span>
            </div>

            {d.recommendedActivities.length > 0 ? (
              <div className="space-y-3">
                {d.recommendedActivities.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-white/12 bg-white/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#93C5FD]/40 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#0640E5]/30 text-[#DBEAFE] border border-[#93C5FD]/30">
                          {rec.pillar}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            rec.priority === "HIGH"
                              ? "bg-amber-500/20 text-[#FDE68A] border border-amber-400/30"
                              : "bg-white/10 text-white/70 border border-white/14"
                          }`}
                        >
                          {rec.priority}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white">
                        {rec.title}
                      </h3>
                      <p className="text-xs text-white/70 leading-relaxed">
                        {rec.description}
                      </p>
                      <p className="text-[11px] text-white/50">{rec.reason}</p>
                    </div>

                    <Link
                      href={rec.href}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-semibold text-[#09111F] transition-colors"
                    >
                      <span>{rec.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/18 p-8 text-center text-xs text-white/60">
                <CheckCircle2 className="h-7 w-7 text-[#93C5FD] mx-auto mb-2" aria-hidden="true" />
                {t("Seluruh tonggak utama karier saat ini sudah terpenuhi.", "All major milestones are currently complete.")}
              </div>
            )}
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#93C5FD]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-white">
                    {t("Notifikasi Akun & Progres", "Notifications")}
                  </h2>
                </div>
                <span className="font-mono text-xs font-bold text-white/60 tabular-nums">
                  {d.pendingTasksCount} {t("Tugas", "Tasks")}
                </span>
              </div>

              {d.recentNotifications.length > 0 ? (
                <div className="space-y-3">
                  {d.recentNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`rounded-2xl border p-3.5 space-y-1.5 transition-colors ${
                        notif.isRead
                          ? "border-white/10 bg-white/5"
                          : "border-[#93C5FD]/35 bg-[#0640E5]/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-white">
                          {notif.title}
                        </span>
                        {!notif.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkNotificationRead(notif.id)}
                            className="text-[11px] font-bold text-[#93C5FD] hover:text-white hover:underline shrink-0 cursor-pointer"
                          >
                            {t("Tandai Baca", "Mark Read")}
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-white/70 leading-relaxed">
                        {notif.message}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-white/50 pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        {notif.linkUrl && (
                          <Link href={notif.linkUrl} className="font-bold text-[#93C5FD] hover:text-white hover:underline">
                            {t("Buka", "Open")}
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/18 p-8 text-center text-xs text-white/60">
                  <Bell className="h-6 w-6 text-white/45 mx-auto mb-2" aria-hidden="true" />
                  {t(
                    "Belum ada notifikasi baru. Aktivitas validasi mentor dan tugas bimbingan akan muncul di sini.",
                    "No new notifications yet. Mentor reviews and task updates will appear here."
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10">
              <Link
                href="/mentoring"
                className="flex items-center justify-between text-xs font-bold text-[#93C5FD] hover:text-white transition-colors"
              >
                <span>{t("Buka Portal Diskusi & Tugas Mentor", "Open Mentoring Portal")}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {t("Akses Cepat Modul Kutub", "Quick Access")}
            </h2>
            <span className="text-xs text-white/55">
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
                  className="rounded-2xl border border-white/14 bg-gradient-to-br from-[#132447]/90 via-[#0F1B33]/88 to-[#09111F]/92 backdrop-blur-xl p-4 hover:border-[#93C5FD]/50 transition-all group flex flex-col justify-between gap-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#0640E5]/30 border border-[#93C5FD]/30 text-[#DBEAFE]">
                      {item.code}
                    </span>
                    <span className="kutub-icon-badge h-8 w-8 text-[#93C5FD] group-hover:text-[#FDE68A] transition-colors">
                      <Icon weight="duotone" className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-[#93C5FD] transition-colors">
                      {item.name}
                    </div>
                    <p className="text-[11px] text-white/60 mt-0.5 line-clamp-2">{item.desc}</p>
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
