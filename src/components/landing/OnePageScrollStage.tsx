"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import {
  Briefcase as PhBriefcase,
  Compass as PhCompass,
  GraduationCap as PhGraduationCap,
  MapTrifold as PhMapTrifold,
  SealCheck as PhSealCheck,
  Target as PhTarget,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type {
  PublicOccupationPreview,
  PublicPlatformStats,
} from "@/lib/services/public-content.service";
import { KoriCompanionBanner } from "@/components/KoriMascot";
import {
  IllustrationHeroStudents,
  IllustrationMentorPair,
  IllustrationPortfolioTrophy,
} from "@/components/ui/KutubIllustrations";

const MATURITY_LEVELS = [
  {
    code: "L1",
    band: "0–29 pts",
    titleId: "L1 · Eksplorasi Minat (Explore)",
    titleEn: "L1 · Interest Discovery (Explore)",
    stageId: "Pelajar SMP/MTs atau Orientasi Awal",
    stageEn: "Junior High or Initial Orientation",
    descId:
      "Tahap awal untuk mengenali pola kepribadian karier Holland RIASEC, memahami kekuatan diri, dan mengenal ragam bidang profesi modern tanpa tekanan memilih terlalu cepat.",
    descEn:
      "Initial discovery phase to map Holland RIASEC traits, recognize natural strengths, and explore broad modern career families with zero pressure.",
    recsId: [
      "Selesaikan Asesmen Minat RIASEC pertama untuk membaca kode 3 hurufmu",
      "Jelajahi minimal 3 rumpun profesi di Peta Eksplorasi",
      "Tanyakan rekomendasi jurusan atau bidang awal bersama Kori",
    ],
    recsEn: [
      "Complete your first RIASEC interest assessment to unlock your 3-letter code",
      "Explore at least 3 occupation clusters inside the Career Map",
      "Ask Kori for introductory major or track recommendations",
    ],
  },
  {
    code: "L2",
    band: "30–59 pts",
    titleId: "L2 · Perencanaan Jalur (Plan)",
    titleEn: "L2 · Pathway Planning (Plan)",
    stageId: "Pelajar SMA/SMK/MA atau Mahasiswa Baru",
    stageEn: "High School / Vocational or Freshman",
    descId:
      "Tahap menyelaraskan hasil asesmen minat dengan target okupasi spesifik berdasarkan standar O*NET v31.0 dan KBJI, lalu memetakan kompetensi yang masih perlu dibangun.",
    descEn:
      "Stage focused on aligning psychometric scores with specific O*NET v31.0 & KBJI occupations while identifying clear skill gaps to close.",
    recsId: [
      "Tetapkan 1 target profesi utama pada Peta Eksplorasi",
      "Bandingkan skor keahlianmu saat ini terhadap standar SKKNI & O*NET",
      "Mulai susun langkah Jangka Pendek (1–3 bulan) pada Rencana Aksi IDP",
    ],
    recsEn: [
      "Pin 1 primary target occupation in the Exploration Map",
      "Benchmark your current proficiency against SKKNI & O*NET requirements",
      "Create your Short-Term (1–3 month) milestones inside Action Plan IDP",
    ],
  },
  {
    code: "L3",
    band: "60–84 pts",
    titleId: "L3 · Pengembangan Kompetensi (Develop)",
    titleEn: "L3 · Competency Building (Develop)",
    stageId: "Mahasiswa Aktif & Pembangun Portofolio",
    stageEn: "Active College Student & Portfolio Builder",
    descId:
      "Fokus utama pada eksekusi proyek terapan, penyelesaian target belajar mingguan IDP, dan pengumpulan sertifikat maupun bukti karya nyata ke dalam Skill Passport.",
    descEn:
      "Execution phase centered on completing applied projects, finishing IDP learning milestones, and archiving verified artifacts inside Skill Passport.",
    recsId: [
      "Selesaikan minimal 60% milestone Rencana Aksi IDP",
      "Unggah bukti proyek GitHub, studi kasus, atau sertifikat ke Skill Passport",
      "Ajukan tinjauan portofolio kepada mentor melalui Portal Mentor",
    ],
    recsEn: [
      "Complete at least 60% of your Action Plan IDP milestones",
      "Upload project links, case studies, or certificates into Skill Passport",
      "Request structured mentor feedback through the Mentor Portal",
    ],
  },
  {
    code: "L4",
    band: "85–100 pts",
    titleId: "L4 · Siap Karier & Peluang (Ready)",
    titleEn: "L4 · Career & Opportunity Ready (Ready)",
    stageId: "Mahasiswa Akhir & Calon Profesional",
    stageEn: "Final-Year Student & Job-Ready Candidate",
    descId:
      "Tingkat kematangan tertinggi saat rencana belajar tuntas, bukti kompetensi telah divalidasi pembimbing, dan profil siap dicocokkan ke program magang, beasiswa, serta rekrutmen.",
    descEn:
      "Highest readiness tier where IDP goals are met, Skill Passport artifacts carry mentor validation, and your profile matches live scholarships and internships.",
    recsId: [
      "Pastikan minimal 2 bukti Skill Passport berstatus Mentor-Validated",
      "Latihan simulasi wawancara STAR bersama Kori untuk target spesifik",
      "Aktifkan kecocokan peluang magang & beasiswa di modul Peluang Karier",
    ],
    recsEn: [
      "Ensure at least 2 Skill Passport items hold Mentor-Validated status",
      "Practice structured STAR interviews with Kori for your target role",
      "Apply to matched internships and scholarships in Career Opportunities",
    ],
  },
] as const;

const READINESS_SEGMENTS = [
  {
    step: "01",
    labelId: "Asesmen Minat RIASEC",
    labelEn: "RIASEC Interest Profile",
    pct: 90,
    color: "#2563EB",
    summaryId: "Mengukur kecenderungan alami R-I-A-S-E-C secara psikometri.",
    summaryEn: "Measures psychometric R-I-A-S-E-C career tendencies.",
  },
  {
    step: "02",
    labelId: "Pemetaan Target Profesi",
    labelEn: "Occupation Alignment",
    pct: 78,
    color: "#0D9488",
    summaryId: "Menghubungkan minat ke okupasi resmi O*NET & KBJI.",
    summaryEn: "Maps traits to verified O*NET & KBJI occupations.",
  },
  {
    step: "03",
    labelId: "Eksekusi Rencana IDP",
    labelEn: "IDP Action Milestones",
    pct: 64,
    color: "#60A5FA",
    summaryId: "Mengubah kesenjangan skill menjadi target belajar terstruktur.",
    summaryEn: "Turns skill gaps into measurable learning milestones.",
  },
  {
    step: "04",
    labelId: "Portofolio & Validasi",
    labelEn: "Skill Passport Evidence",
    pct: 56,
    color: "#D97706",
    summaryId: "Mengarsipkan proyek & sertifikat terverifikasi pembimbing.",
    summaryEn: "Documents projects & certificates validated by mentors.",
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
      num: "01",
      code: "ASSESS",
      href: guardProtectedHref("/assessments", isAuthenticated),
      icon: PhTarget,
      titleId: "Kenali Diri",
      titleEn: "Discover Strengths",
      descId: "Ukur minat Holland RIASEC dan ketahui profil kepribadian belajarmu secara terarah.",
      descEn: "Measure Holland RIASEC tendencies with structured educational interpretation.",
      colorBg: "bg-[#EFF6FF]",
      colorText: "text-[#2563EB]",
    },
    {
      num: "02",
      code: "MAP",
      href: guardProtectedHref("/career-map", isAuthenticated),
      icon: PhMapTrifold,
      titleId: "Eksplorasi Karier",
      titleEn: "Explore Careers",
      descId: "Bandingkan kecocokan profesi dari standar O*NET v31.0, KBJI, dan jalur studi lanjut.",
      descEn: "Compare occupation fit grounded in O*NET v31.0, KBJI, and academic tracks.",
      colorBg: "bg-[#CCFBF1]",
      colorText: "text-[#0D9488]",
    },
    {
      num: "03",
      code: "DEVELOP",
      href: guardProtectedHref("/development-plans", isAuthenticated),
      icon: PhGraduationCap,
      titleId: "Rencanakan Langkah",
      titleEn: "Plan Action Steps",
      descId: "Susun target Jangka Pendek, Menengah, dan Panjang lewat Individual Development Plan.",
      descEn: "Turn competency gaps into Short, Medium, and Long-Term IDP milestones.",
      colorBg: "bg-[#DBEAFE]",
      colorText: "text-[#1E40AF]",
    },
    {
      num: "04",
      code: "PROVE",
      href: guardProtectedHref("/portfolio", isAuthenticated),
      icon: PhSealCheck,
      titleId: "Bangun Portofolio",
      titleEn: "Build Portfolio",
      descId: "Kumpulkan bukti karya, proyek, dan sertifikat terverifikasi dalam Skill Passport.",
      descEn: "Showcase projects, competency scores, and mentor-verified credentials.",
      colorBg: "bg-[#FEF3C7]",
      colorText: "text-[#D97706]",
    },
    {
      num: "05",
      code: "MATCH",
      href: guardProtectedHref("/opportunities", isAuthenticated),
      icon: PhBriefcase,
      titleId: "Raih Peluang",
      titleEn: "Unlock Opportunities",
      descId: "Temukan magang, beasiswa, dan peluang kerja yang selaras dengan kesiapanmu.",
      descEn: "Match directly with internships, scholarships, and verified career openings.",
      colorBg: "bg-[#E0E7FF]",
      colorText: "text-[#172554]",
    },
  ];

  // SVG Donut ring coordinates
  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const overallReadiness = 72;
  const ringOffset = ringCircumference * (1 - overallReadiness / 100);

  return (
    <div className="w-full overflow-x-clip">
      {/* 01. LANDING HERO */}
      <section
        id="sec-hero"
        className="relative overflow-hidden bg-gradient-to-b from-[#EFF6FF]/90 via-[#F8FAFC] to-[#F8FAFC] border-b border-[#E2E8F0] scroll-mt-16"
      >
        <div
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#DBEAFE]/60 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DBEAFE] px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] shadow-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t(
                    "Platform Pengembangan Karier Pelajar Indonesia",
                    "Modern Educational Career Platform for Students"
                  )}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[#172554] leading-[1.12]">
                {t("Temukan Arah, Rancang Masa Depanmu", "Discover Direction, Design Your Future")}
              </h1>

              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
                {t(
                  "Kenali potensi dirimu melalui asesmen minat RIASEC, bandingkan kecocokan profesi standar O*NET & KBJI, dan susun rencana langkah terukur bersama KUTUB.",
                  "Identify your Holland RIASEC strengths, explore verified O*NET & KBJI occupations, build an actionable IDP roadmap, and grow with trusted mentors."
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={primaryCtaHref}
                  className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#sec-mission"
                  className="h-11 px-5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] text-[#172033] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>{t("Pelajari Lebih Lanjut", "Learn How It Works")}</span>
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                {[
                  { icon: Target, labelId: "Analisis Minat", labelEn: "Interest Quiz" },
                  { icon: Compass, labelId: "Eksplorasi Karier", labelEn: "Career Map" },
                  { icon: Layers, labelId: "Rencana Aksi", labelEn: "Action IDP" },
                  { icon: Users, labelId: "Didukung Mentor", labelEn: "Mentor Guided" },
                ].map((pill) => {
                  const Icon = pill.icon;
                  return (
                    <div
                      key={pill.labelEn}
                      className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs font-semibold text-[#172033] shadow-2xs"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] shrink-0">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate">{t(pill.labelId, pill.labelEn)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                      {t("Ekosistem Terstandar Nasional", "Nationally Standardized Ecosystem")}
                    </div>
                    <div className="text-sm font-bold text-[#172033] mt-0.5">
                      {t("Dari Pengenalan Minat hingga Portofolio Nyata", "From Interest Discovery to Verified Portfolio")}
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-[#CCFBF1] px-2.5 py-1 text-[11px] font-bold text-[#0D9488] shrink-0">
                    L1 – L4 Ready
                  </span>
                </div>

                <IllustrationHeroStudents className="w-full h-56 sm:h-64 rounded-2xl" />

                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                    <div className="text-lg font-extrabold text-[#172554]">
                      {stats.occupationsCount}+
                    </div>
                    <div className="text-[11px] font-medium text-[#64748B]">
                      {t("Okupasi O*NET & KBJI", "O*NET & KBJI Roles")}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                    <div className="text-lg font-extrabold text-[#2563EB]">
                      {stats.competenciesCount}+
                    </div>
                    <div className="text-[11px] font-medium text-[#64748B]">
                      {t("Unit Kompetensi SKKNI", "SKKNI Skill Units")}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                    <div className="text-lg font-extrabold text-[#0D9488]">
                      {stats.opportunitiesCount}+
                    </div>
                    <div className="text-[11px] font-medium text-[#64748B]">
                      {t("Peluang & Beasiswa", "Live Opportunities")}
                    </div>
                  </div>
                </div>
              </div>

              <KoriCompanionBanner
                badge="Kori · Career Companion"
                message={t(
                  "Hai! Aku Kori. Yuk mulai dari asesmen minat RIASEC supaya kita bisa memetakan profesi yang paling cocok untukmu.",
                  "Hi! I'm Kori. Start with a quick RIASEC assessment so we can map careers tailored to your interests."
                )}
                step={2}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02. MINAT & LINGKAR KESIAPAN */}
      <section id="sec-mission" className="py-16 sm:py-20 bg-white border-b border-[#E2E8F0] scroll-mt-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
              02 · {t("Pemetaan Potensi", "Potential Mapping")}
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172033]">
              {t("Minat & Lingkar Kesiapan", "Interests & Readiness Ring")}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {t(
                "Kenali kecenderungan minatmu secara objektif dan pantau sejauh mana kesiapanmu menghadapi dunia studi maupun dunia kerja.",
                "Understand your psychometric tendencies clearly and track your readiness progress across each milestone."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-8">
              <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
                <svg className="h-44 w-44 -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
                  <circle
                    cx="80"
                    cy="80"
                    r={ringRadius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="16"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={ringRadius}
                    fill="none"
                    stroke={selectedSegment.color}
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={
                      ringCircumference * (1 - selectedSegment.pct / 100)
                    }
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-extrabold text-[#172033]">
                    {selectedSegment.pct}%
                  </span>
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    {t("Tahap", "Stage")} {selectedSegment.step}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {t("Pilih Komponen Lingkar Kesiapan:", "Select Readiness Component:")}
                </div>
                <div className="space-y-2">
                  {READINESS_SEGMENTS.map((seg, idx) => {
                    const active = idx === activeSegmentIdx;
                    return (
                      <button
                        key={seg.step}
                        type="button"
                        onClick={() => setActiveSegmentIdx(idx)}
                        className={`w-full text-left rounded-2xl border px-4 py-3 transition-all cursor-pointer ${
                          active
                            ? "border-[#2563EB] bg-white shadow-xs"
                            : "border-[#E2E8F0] bg-white/70 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: seg.color }}
                            />
                            <span className="text-xs font-bold text-[#172033]">
                              {seg.step} · {t(seg.labelId, seg.labelEn)}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-[#2563EB]">
                            {seg.pct}%
                          </span>
                        </div>
                        {active && (
                          <p className="mt-1.5 pl-5 text-xs text-[#64748B]">
                            {t(seg.summaryId, seg.summaryEn)}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 flex flex-col justify-between shadow-xs space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#172033]">
                    {t("Ringkasan Hasil Evaluasi", "Evaluation Summary")}
                  </h3>
                  <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    Holland RIASEC
                  </span>
                </div>

                <div className="rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] p-4 flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white shrink-0">
                    <PhCompass weight="duotone" className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#1E40AF]">
                      {t("Minat Dominan Contoh", "Sample Dominant Trait")}
                    </div>
                    <div className="text-sm font-bold text-[#172033]">
                      {t("Investigatif (I) · Analitis & Riset", "Investigative (I) · Analytical")}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488] text-white shrink-0">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#64748B]">
                      {t("Skor Kesiapan Terpadu", "Composite Readiness Score")}
                    </div>
                    <div className="text-sm font-bold text-[#172033]">
                      {overallReadiness}% — {t("Tahap L3 (Sedang Berkembang)", "Stage L3 (Developing)")}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t(
                    "Setiap hasil asesmen selalu disertai penjelasan makna skor serta rekomendasi pekerjaan O*NET & langkah belajar yang dapat langsung dijalankan.",
                    "Every score includes plain-language interpretation paired with aligned O*NET careers and next action steps."
                  )}
                </p>
              </div>

              <Link
                href={guardProtectedHref("/assessments", isAuthenticated)}
                className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>{t("Lihat Detail & Mulai Asesmen", "View Details & Take Assessment")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 03. MODUL PIPELINE */}
      <section id="sec-pipeline" className="py-16 sm:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0] scroll-mt-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                03 · {t("Alur Pembelajaran", "Sequential Learning Journey")}
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172033]">
                {t("Modul Pipeline Pengembangan Karier", "Integrated Career Development Pipeline")}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B]">
                {t(
                  "Lima tahap berurutan yang saling terhubung: dari mengenali minat hingga siap melamar peluang nyata.",
                  "Five structured stages connecting self-discovery to real-world opportunities."
                )}
              </p>
            </div>

            <Link
              href={guardProtectedHref("/career-map", isAuthenticated)}
              className="h-10 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center gap-2 self-start md:self-auto transition-colors shrink-0"
            >
              <span>{t("Mulai Eksplorasi", "Start Exploring")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {pipelineModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.code}
                  href={mod.href}
                  className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs hover:border-[#2563EB] hover:shadow-md transition-all flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${mod.colorBg} ${mod.colorText}`}
                      >
                        <Icon weight="duotone" className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#94A3B8]">
                        {mod.num} · {mod.code}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#172033] group-hover:text-[#2563EB] transition-colors">
                      {t(mod.titleId, mod.titleEn)}
                    </h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">
                      {t(mod.descId, mod.descEn)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                    <span>{t("Buka modul", "Open module")}</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04. DETAIL KEMATANGAN L1-L4 & FEATURED OCCUPATIONS */}
      <section id="sec-maturity" className="py-16 sm:py-20 bg-white border-b border-[#E2E8F0] scroll-mt-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                04 · {t("Kerangka Kemajuan Siswa", "Career Maturity Model")}
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172033]">
                {t("Detail Kematangan Level L1–L4", "Maturity Readiness Levels L1–L4")}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B]">
                {t(
                  "Pilih tiap tingkat kematangan untuk melihat arti skor dan rekomendasi langkah konkret yang perlu diambil.",
                  "Switch between readiness tiers to understand your progress band and recommended actions."
                )}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap gap-2">
              {MATURITY_LEVELS.map((lvl, idx) => {
                const active = idx === activeMaturityIdx;
                return (
                  <button
                    key={lvl.code}
                    type="button"
                    onClick={() => setActiveMaturityIdx(idx)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      active
                        ? "bg-[#2563EB] text-white shadow-xs"
                        : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#EFF6FF]"
                    }`}
                  >
                    <span>{lvl.code}</span>
                    <span className={active ? "text-[#DBEAFE]" : "text-[#94A3B8]"}>
                      ({lvl.band})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
                    {selectedLevel.band}
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    {t(selectedLevel.stageId, selectedLevel.stageEn)}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#172033]">
                  {t(selectedLevel.titleId, selectedLevel.titleEn)}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {t(selectedLevel.descId, selectedLevel.descEn)}
                </p>
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#172033]">
                  <GraduationCap className="h-4 w-4 text-[#0D9488]" />
                  <span>{t("Rekomendasi Langkah Berikutnya", "Recommended Next Actions")}</span>
                </div>
                <ul className="space-y-2.5">
                  {(language === "id" ? selectedLevel.recsId : selectedLevel.recsEn).map(
                    (rec, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#334155]">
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
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#172033]">
                  {t("Contoh Okupasi Terstandar O*NET & KBJI", "Sample Standardized O*NET & KBJI Careers")}
                </h3>
                <Link
                  href={guardProtectedHref("/career-map", isAuthenticated)}
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  <span>{t("Lihat seluruh peta", "Explore full map")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {featuredOccupations.slice(0, 3).map((occ) => (
                  <Link
                    key={occ.id}
                    href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#2563EB] p-4 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#64748B]">
                      <span>{occ.onetCode || "O*NET"}</span>
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-sans font-semibold text-[#2563EB]">
                        {occ.kbjiCode ? `KBJI ${occ.kbjiCode}` : occ.category}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#172033]">{occ.title}</div>
                    <p className="text-xs text-[#64748B] line-clamp-2">{occ.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 05. EKOSISTEM MENTOR */}
      <section id="sec-ecosystem" className="py-16 sm:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0] scroll-mt-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
                <IllustrationMentorPair className="w-full h-64 rounded-2xl" />
                <div className="rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] px-4 py-3 flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0" />
                  <span className="text-xs font-semibold text-[#172554]">
                    {t(
                      "Guru BK, Dosen Pembimbing & Praktisi Industri Terverifikasi",
                      "Verified School Counselors, Academic Advisors & Industry Mentors"
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                  05 · {t("Pendampingan Manusia", "Human-in-the-Loop Guidance")}
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172033]">
                  {t("Ekosistem Bimbingan & Mentor", "Trusted Mentoring Ecosystem")}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                  {t(
                    "Belajar dan bertumbuh bersama pembimbing nyata. Kecerdasan buatan membantu memetakan data, sementara mentor memberikan validasi dan kebijaksanaan keputusan karier.",
                    "Grow alongside real educators and mentors. AI organizes your career data while experienced advisors guide critical study and career choices."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: Users,
                    titleId: "Konsultasi Karier",
                    titleEn: "Career Consultation",
                    descId: "Diskusi arah studi dan target profesi secara terarah.",
                    descEn: "Structured threads on majors and career choices.",
                  },
                  {
                    icon: MapPin,
                    titleId: "Tinjauan IDP",
                    titleEn: "IDP Milestone Review",
                    descId: "Umpan balik langsung atas target belajar mingguan.",
                    descEn: "Direct advisor sign-off on monthly milestones.",
                  },
                  {
                    icon: FileCheck2,
                    titleId: "Validasi Karya",
                    titleEn: "Artifact Validation",
                    descId: "Pengesahan resmi sertifikat & proyek Skill Passport.",
                    descEn: "Official endorsement for Skill Passport evidence.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.titleEn}
                      className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="text-xs font-bold text-[#172033]">
                        {t(item.titleId, item.titleEn)}
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {t(item.descId, item.descEn)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>{t("Jelajahi Portal Mentor", "Explore Mentor Portal")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06. CLOSING / PORTFOLIO */}
      <section id="sec-portfolio" className="py-16 sm:py-20 bg-white scroll-mt-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="rounded-3xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F8FAFC] p-6 sm:p-10 lg:p-12 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center rounded-full bg-white border border-[#DBEAFE] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                  06 · {t("Portofolio Kompetensi", "Verified Career Portfolio")}
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172554]">
                  {t(
                    "Simpan Perjalananmu & Buktikan Kesiapan Karier",
                    "Document Your Growth & Prove Career Readiness"
                  )}
                </h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
                  {t(
                    "Satukan hasil asesmen RIASEC, progres Rencana Aksi IDP, dan bukti proyek nyata ke dalam satu Skill Passport yang mudah diverifikasi oleh pembimbing maupun penyedia beasiswa.",
                    "Unify your RIASEC outcomes, IDP completion track, and verified projects inside a single Skill Passport trusted by counselors and scholarship panels."
                  )}
                </p>

                <ul className="space-y-2.5">
                  {[
                    t("Ringkasan hasil asesmen Holland RIASEC & target profesi", "Holland RIASEC profile summary & aligned career goals"),
                    t("Rekam jejak penyelesaian Rencana Aksi IDP", "Verifiable Individual Development Plan completion track"),
                    t("Sertifikat & portofolio karya berstatus Mentor-Validated", "Projects & credentials stamped as Mentor-Validated"),
                  ].map((line, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#172033]">
                      <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={guardProtectedHref("/portfolio", isAuthenticated)}
                    className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <Award className="h-4 w-4" />
                    <span>{t("Lihat Skill Passport", "View Skill Passport")}</span>
                  </Link>
                  <Link
                    href="/architecture"
                    className="h-11 px-5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#172033] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <span>{t("Arsitektur Sistem", "System Architecture")}</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <IllustrationPortfolioTrophy className="w-full h-64 rounded-2xl border border-[#DBEAFE] bg-white p-2 shadow-xs" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
