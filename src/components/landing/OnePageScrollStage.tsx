"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Layers,
  Target,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type {
  PublicOccupationPreview,
  PublicPlatformStats,
} from "@/lib/services/public-content.service";
import {
  IllustrationConcentricRiasec,
  IllustrationHeroStudents,
  IllustrationMentorPair,
  IllustrationPipelineTile,
  IllustrationPortfolioTrophy,
} from "@/components/ui/KutubIllustrations";

const MATURITY_LEVELS = [
  {
    code: "L1",
    band: "0–29 pts",
    titleId: "Deskripsi Level 1 — Dasar",
    titleEn: "Level 1 — Exploration Basics",
    stageId: "Pelajar SMP/MTs atau Orientasi Awal",
    stageEn: "Junior High or Initial Orientation",
    descId:
      "Kamu mulai mengenali minat dan bakat dasar, serta mencoba berbagai hal baru tanpa tekanan memilih terlalu cepat.",
    descEn:
      "Initial discovery phase to map Holland RIASEC traits, recognize natural strengths, and explore broad modern career families.",
    recsId: [
      "Eksplorasi lebih banyak aktivitas & asesmen RIASEC",
      "Pelajari bidang profesi yang menarik bagimu",
      "Diskusikan arah awal bersama Kori",
    ],
    recsEn: [
      "Explore more activities & complete your first RIASEC quiz",
      "Study career fields aligned with your curiosity",
      "Ask Kori for introductory major or track recommendations",
    ],
  },
  {
    code: "L2",
    band: "30–59 pts",
    titleId: "Deskripsi Level 2 — Perencanaan",
    titleEn: "Level 2 — Pathway Planning",
    stageId: "Pelajar SMA/SMK/MA atau Mahasiswa Baru",
    stageEn: "High School / Vocational or Freshman",
    descId:
      "Menyelaraskan hasil asesmen minat dengan target okupasi spesifik berdasarkan standar O*NET v31.0 dan KBJI.",
    descEn:
      "Aligning psychometric scores with specific O*NET v31.0 & KBJI occupations while identifying clear skill gaps to close.",
    recsId: [
      "Tetapkan 1 target profesi utama pada Peta Eksplorasi",
      "Bandingkan skor keahlianmu terhadap standar SKKNI & O*NET",
      "Susun target Jangka Pendek (1–3 bulan) pada Rencana Aksi IDP",
    ],
    recsEn: [
      "Pin 1 primary target occupation in the Exploration Map",
      "Benchmark current proficiency against SKKNI & O*NET requirements",
      "Create Short-Term (1–3 month) milestones inside Action Plan IDP",
    ],
  },
  {
    code: "L3",
    band: "60–84 pts",
    titleId: "Deskripsi Level 3 — Pengembangan",
    titleEn: "Level 3 — Competency Building",
    stageId: "Mahasiswa Aktif & Pembangun Portofolio",
    stageEn: "Active College Student & Portfolio Builder",
    descId:
      "Fokus pada eksekusi proyek terapan, penyelesaian target mingguan IDP, dan pengarsipan bukti karya ke Skill Passport.",
    descEn:
      "Execution phase centered on applied projects, finishing IDP milestones, and archiving verified artifacts inside Skill Passport.",
    recsId: [
      "Selesaikan minimal 60% milestone Rencana Aksi IDP",
      "Unggah bukti proyek GitHub atau sertifikat ke Skill Passport",
      "Ajukan tinjauan portofolio kepada mentor melalui Portal Mentor",
    ],
    recsEn: [
      "Complete at least 60% of Action Plan IDP milestones",
      "Upload project links or certificates into Skill Passport",
      "Request structured mentor feedback through the Mentor Portal",
    ],
  },
  {
    code: "L4",
    band: "85–100 pts",
    titleId: "Deskripsi Level 4 — Siap Karier",
    titleEn: "Level 4 — Career & Opportunity Ready",
    stageId: "Mahasiswa Akhir & Calon Profesional",
    stageEn: "Final-Year Student & Job-Ready Candidate",
    descId:
      "Rencana belajar tuntas, bukti kompetensi tervalidasi pembimbing, dan profil siap melamar magang maupun beasiswa.",
    descEn:
      "Highest readiness tier where IDP goals are met, Skill Passport carries mentor validation, and your profile matches live roles.",
    recsId: [
      "Pastikan minimal 2 bukti Skill Passport berstatus Mentor-Validated",
      "Latihan simulasi wawancara STAR bersama Kori untuk target spesifik",
      "Aktifkan kecocokan magang & beasiswa di Peluang Karier",
    ],
    recsEn: [
      "Ensure at least 2 Skill Passport items hold Mentor-Validated status",
      "Practice structured STAR interviews with Kori for your target role",
      "Apply to matched internships and scholarships in Opportunities",
    ],
  },
] as const;

const READINESS_SEGMENTS = [
  {
    step: "01",
    labelId: "Minat Dominan: Investigatif",
    labelEn: "Dominant Interest: Investigative",
    subId: "Asesmen Holland RIASEC",
    subEn: "Holland RIASEC Assessment",
    pct: 90,
    color: "#2563EB",
  },
  {
    step: "02",
    labelId: "Tingkat Kesiapan: 72%",
    labelEn: "Readiness Level: 72%",
    subId: "Pemetaan O*NET, IDP & Skill Passport",
    subEn: "O*NET, IDP & Skill Passport Sync",
    pct: 72,
    color: "#0D9488",
  },
] as const;

export function OnePageScrollStage({
  stats,
  featuredOccupations,
  isAuthenticated,
}: {
  stats: PublicPlatformStats;
  featuredOccupations: PublicOccupationPreview[];
  isAuthenticated: boolean;
}) {
  const { language, t } = useLanguage();
  const [activeMaturityIdx, setActiveMaturityIdx] = useState(0);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(1);

  const selectedLevel = MATURITY_LEVELS[activeMaturityIdx];
  const selectedSegment = READINESS_SEGMENTS[activeSegmentIdx];

  const primaryCtaHref = isAuthenticated ? "/dashboard" : "/register";
  const primaryCtaLabel = isAuthenticated
    ? t("Buka Dashboard", "Open Dashboard")
    : t("Mulai Sekarang", "Get Started");

  const pipelineModules = [
    {
      stage: 1 as const,
      code: "ASSESS",
      href: guardProtectedHref("/assessments", isAuthenticated),
      titleId: "Kenali Diri",
      titleEn: "Know Yourself",
      descId: "Asesmen minat & kepribadian Holland RIASEC.",
      descEn: "Holland RIASEC interest & trait profiling.",
    },
    {
      stage: 2 as const,
      code: "MAP",
      href: guardProtectedHref("/career-map", isAuthenticated),
      titleId: "Eksplorasi Karier",
      titleEn: "Explore Careers",
      descId: "Jelajahi profesi baku O*NET v31.0 & KBJI.",
      descEn: "Compare O*NET v31.0 & KBJI careers.",
    },
    {
      stage: 3 as const,
      code: "DEVELOP",
      href: guardProtectedHref("/development-plans", isAuthenticated),
      titleId: "Rencanakan Langkah",
      titleEn: "Plan Action Steps",
      descId: "Rencana belajar jangka pendek hingga panjang.",
      descEn: "Short, medium & long-term IDP milestones.",
    },
    {
      stage: 4 as const,
      code: "PROVE",
      href: guardProtectedHref("/portfolio", isAuthenticated),
      titleId: "Bangun Portofolio",
      titleEn: "Build Portfolio",
      descId: "Arsip bukti karya & Skill Passport tervalidasi.",
      descEn: "Verified Skill Passport credentials.",
    },
    {
      stage: 5 as const,
      code: "MATCH",
      href: guardProtectedHref("/opportunities", isAuthenticated),
      titleId: "Raih Tujuan",
      titleEn: "Reach Goals",
      descId: "Magang, beasiswa & karier sesuai kesiapan.",
      descEn: "Scholarships, internships & job fit.",
    },
  ];

  return (
    <div className="w-full overflow-x-clip">
      {/* 01. LANDING HERO (mirrors Reference Frame 1) */}
      <section
        id="sec-hero"
        className="relative overflow-hidden bg-gradient-to-br from-[#EAF2FF] via-[#F2F7FF] to-[#DBEAFE]/80 scroll-mt-16"
      >
        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#172554] leading-[1.1]">
                {t("Temukan Arah,", "Discover Direction,")}
                <br />
                {t("Rancang Masa Depanmu", "Design Your Future")}
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-lg">
                {t(
                  "Kenali potensi diri, jelajahi pilihan karier, dan susun rencana langkahmu bersama KUTUB.",
                  "Identify your Holland RIASEC strengths, explore verified careers, and plan actionable milestones with KUTUB."
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href={primaryCtaHref}
                  className="h-12 px-7 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <span>{primaryCtaLabel}</span>
                </Link>
                <a
                  href="#sec-mission"
                  className="h-12 px-6 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#EFF6FF] text-[#172554] text-sm font-semibold inline-flex items-center gap-2 shadow-2xs transition-colors"
                >
                  <span>{t("Pelajari Lebih Lanjut", "Learn More")}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative kutub-notebook p-3 sm:p-4 border-l-4 border-l-[#2563EB]">
                <div className="kutub-tape mx-auto -mt-5 mb-2 h-4 w-28 rounded-md" aria-hidden="true" />
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="kutub-sticky px-3 py-1 text-xs font-bold inline-flex items-center gap-1.5">
                    <span>Catatan Cita-Citaku &amp; Pekerjaan</span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-[#2563EB]">
                    O*NET · KBJI · SKKNI
                  </span>
                </div>
                <IllustrationHeroStudents className="w-full h-auto rounded-2xl" />
              </div>
            </div>
          </div>

          {/* 4-column feature strip mirroring Frame 1 bottom bar */}
          <div className="mt-12 rounded-2xl bg-white border border-[#DCE7F7] shadow-[0_8px_24px_-12px_rgba(37,99,235,0.12)] px-4 py-3.5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: Target, labelId: "Analisis Minat", labelEn: "Interest Analysis" },
              { icon: Compass, labelId: "Eksplorasi Karier", labelEn: "Career Exploration" },
              { icon: Layers, labelId: "Rencana Aksi", labelEn: "Action Roadmap" },
              { icon: Users, labelId: "Didukung Mentor", labelEn: "Mentor Supported" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.labelEn}
                  className="flex items-center justify-center sm:justify-start gap-3 px-3 py-2 rounded-xl hover:bg-[#EFF6FF]/60 transition-colors"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] shrink-0">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#172554]">
                    {t(item.labelId, item.labelEn)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Soft white curved divider at base */}
        <svg viewBox="0 0 1440 48" fill="none" className="w-full h-8 sm:h-12 block text-[#EEF5FE]" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 C360 48 1080 48 1440 0 L1440 48 L0 48 Z" fill="currentColor" />
        </svg>
      </section>

      {/* 02. MINAT & LINGKAR KESIAPAN (mirrors Reference Frame 2) */}
      <section id="sec-mission" className="py-12 sm:py-16 bg-[#EEF5FE] scroll-mt-16">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#172554]">
              {t("Minat & Lingkar Kesiapan", "Interests & Readiness Ring")}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              {t(
                "Kenali minatmu dan lihat seberapa siap kamu untuk menghadapi dunia karier.",
                "Understand your core interests and measure how ready you are for your next career stage."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex justify-center">
              <div className="rounded-3xl bg-white/80 border border-[#DCE7F7] p-8 shadow-sm">
                <IllustrationConcentricRiasec
                  activeColor={selectedSegment.color}
                  className="w-60 h-60 sm:w-64 sm:h-64"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-[#DCE7F7] bg-white p-7 sm:p-8 shadow-[0_12px_32px_-12px_rgba(37,99,235,0.14)] space-y-5">
                <h3 className="text-lg font-extrabold text-[#172554]">
                  {t("Ringkasan Hasil", "Result Summary")}
                </h3>

                <div className="space-y-3">
                  {READINESS_SEGMENTS.map((seg, idx) => {
                    const active = idx === activeSegmentIdx;
                    return (
                      <button
                        key={seg.step}
                        type="button"
                        onClick={() => setActiveSegmentIdx(idx)}
                        className={`w-full text-left rounded-2xl border p-4 transition-all flex items-center gap-4 cursor-pointer ${
                          active
                            ? "border-[#2563EB]/40 bg-[#EFF6FF] shadow-2xs"
                            : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white"
                        }`}
                      >
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-white shrink-0 font-bold text-sm"
                          style={{ backgroundColor: seg.color }}
                        >
                          {idx === 0 ? "I" : `${seg.pct}%`}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#172554]">
                            {t(seg.labelId, seg.labelEn)}
                          </div>
                          <div className="text-xs text-[#64748B]">
                            {t(seg.subId, seg.subEn)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <Link
                  href={guardProtectedHref("/assessments", isAuthenticated)}
                  className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>{t("Lihat Detail →", "View Details →")}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. MODUL PIPELINE (mirrors Reference Frame 3) */}
      <section id="sec-pipeline" className="py-12 sm:py-16 bg-white border-y border-[#DCE7F7] scroll-mt-16">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#172554]">
              {t("Modul Pipeline", "Career Development Pipeline")}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              {t(
                "Jelajahi jalur karier dan temukan langkah pengembangan yang paling sesuai untukmu.",
                "Follow a connected five-step learning journey from discovery to career readiness."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {pipelineModules.map((mod, idx) => (
              <div key={mod.code} className="relative flex items-stretch gap-2">
                <Link
                  href={mod.href}
                  className="flex-1 group rounded-2xl border border-[#DCE7F7] bg-[#F8FAFF] hover:bg-white p-4 shadow-2xs hover:shadow-md hover:border-[#2563EB] transition-all flex flex-col justify-between text-center space-y-3"
                >
                  <IllustrationPipelineTile stage={mod.stage} className="w-full h-24 rounded-xl" />
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#172554] group-hover:text-[#2563EB] transition-colors">
                      {t(mod.titleId, mod.titleEn)}
                    </div>
                    <p className="text-xs text-[#64748B] leading-snug">
                      {t(mod.descId, mod.descEn)}
                    </p>
                  </div>
                </Link>
                {idx < pipelineModules.length - 1 && (
                  <div className="hidden lg:flex items-center justify-center shrink-0 text-[#60A5FA]" aria-hidden="true">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center pt-1">
            <Link
              href={guardProtectedHref("/career-map", isAuthenticated)}
              className="h-11 px-7 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <span>{t("Mulai Eksplorasi", "Start Exploring")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 04. DETAIL KEMATANGAN L1-L4 (mirrors Reference Frame 4) */}
      <section id="sec-maturity" className="py-12 sm:py-16 bg-[#EEF5FE] scroll-mt-16">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#172554]">
              {t("Kematangan Level 1 – 4", "Maturity Levels 1 – 4")}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              {t(
                "Lihat detail tingkat kematangan kariermu beserta rekomendasi langkah di setiap level.",
                "Inspect your career maturity stage along with actionable recommendations per tier."
              )}
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap justify-center gap-2.5">
              {MATURITY_LEVELS.map((lvl, idx) => {
                const active = idx === activeMaturityIdx;
                return (
                  <button
                    key={lvl.code}
                    type="button"
                    onClick={() => setActiveMaturityIdx(idx)}
                    className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-[#2563EB] text-white shadow-sm"
                        : "bg-white text-[#475569] border border-[#DCE7F7] hover:bg-[#EFF6FF]"
                    }`}
                  >
                    {lvl.code}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-[#DCE7F7] bg-white p-7 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
                    {selectedLevel.band}
                  </span>
                  <span className="text-xs font-medium text-[#64748B]">
                    {t(selectedLevel.stageId, selectedLevel.stageEn)}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[#172554]">
                  {t(selectedLevel.titleId, selectedLevel.titleEn)}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {t(selectedLevel.descId, selectedLevel.descEn)}
                </p>
              </div>

              <div className="rounded-3xl border border-[#DCE7F7] bg-white p-7 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-[#172554]">
                    {t("Rekomendasi", "Recommendations")}
                  </h3>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0D9488]">
                    <Award className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <ul className="space-y-3">
                  {(language === "id" ? selectedLevel.recsId : selectedLevel.recsEn).map(
                    (rec, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#334155]">
                        <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>
          </div>

          {featuredOccupations.length > 0 && (
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {t(
                    `${stats.competenciesCount}+ Standar Okupasi & Kompetensi O*NET`,
                    `${stats.competenciesCount}+ Standardized O*NET Roles`
                  )}
                </span>
                <Link
                  href={guardProtectedHref("/career-map", isAuthenticated)}
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  <span>{t("Lihat seluruh peta", "Explore map")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {featuredOccupations.slice(0, 3).map((occ) => (
                  <Link
                    key={occ.id}
                    href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                    className="rounded-2xl border border-[#DCE7F7] bg-white hover:border-[#2563EB] p-4 shadow-2xs transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#64748B]">
                      <span>{occ.onetCode || "O*NET"}</span>
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-sans font-semibold text-[#2563EB]">
                        {occ.kbjiCode ? `KBJI ${occ.kbjiCode}` : occ.category}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#172554]">{occ.title}</div>
                    <p className="text-xs text-[#64748B] line-clamp-2">{occ.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 05. EKOSISTEM MENTOR (mirrors Reference Frame 5) */}
      <section id="sec-ecosystem" className="py-12 sm:py-16 bg-white border-y border-[#DCE7F7] scroll-mt-16">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#172554]">
              {t("Ekosistem Mentor", "Mentoring Ecosystem")}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              {t(
                "Belajar dan bertumbuh bersama guru BK, dosen, alumni, dan praktisi industri terpercaya.",
                "Learn and grow alongside verified school counselors, advisors, and industry mentors."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#DCE7F7] bg-[#DCEBFE]/40 p-3 shadow-sm">
                <IllustrationMentorPair className="w-full h-auto rounded-2xl" />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-4">
                {[
                  t("Konsultasi karier terarah bersama pembimbing", "Guided career consultation with real advisors"),
                  t("Tips pengembangan diri & tinjauan IDP berkala", "Personal growth tips & scheduled IDP feedback"),
                  t("Sharing pengalaman langsung & validasi portofolio", "Real experience sharing & portfolio validation"),
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#DCE7F7] bg-[#F8FAFF] px-5 py-4"
                  >
                    <CheckCircle2 className="h-5 w-5 text-[#2563EB] shrink-0" />
                    <span className="text-sm font-semibold text-[#172554]">{point}</span>
                  </div>
                ))}
              </div>

              <Link
                href={guardProtectedHref("/mentoring", isAuthenticated)}
                className="h-11 px-7 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
              >
                <span>{t("Jelajahi Mentor →", "Explore Mentors →")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 06. CLOSING / PORTFOLIO (mirrors Reference Frame 6) */}
      <section id="sec-portfolio" className="py-12 sm:py-16 bg-gradient-to-b from-[#EEF5FE] to-[#E4EEFD] scroll-mt-16">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#172554]">
              {t("Portofolio Kariermu", "Your Career Portfolio")}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              {t(
                "Simpan perjalanan perkembanganmu dan bagikan pencapaian kompetensi yang telah teruji.",
                "Document your learning journey and share verified proof of readiness."
              )}
            </p>
          </div>

          <div className="rounded-3xl border border-[#DCE7F7] bg-white p-6 sm:p-10 shadow-[0_14px_36px_-14px_rgba(37,99,235,0.16)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <IllustrationPortfolioTrophy className="w-full h-auto rounded-2xl" />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3.5">
                {[
                  t("Ringkasan hasil asesmen Holland RIASEC & kecocokan profesi", "Holland RIASEC summary & occupation alignment"),
                  t("Rencana aksi pribadi & progres target belajar IDP", "Personal action plan & IDP completion history"),
                  t("Pencapaian proyek & sertifikat berstatus tervalidasi", "Projects & certificates verified inside Skill Passport"),
                ].map((line, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm font-semibold text-[#172554]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0D9488] shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={guardProtectedHref("/portfolio", isAuthenticated)}
                  className="h-11 px-7 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <span>{t("Lihat Portofolio →", "View Portfolio →")}</span>
                </Link>
                <Link
                  href="/architecture"
                  className="h-11 px-5 rounded-xl border border-[#DCE7F7] bg-[#F8FAFF] hover:bg-[#EFF6FF] text-[#172554] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>{t("Arsitektur Sistem", "System Architecture")}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
