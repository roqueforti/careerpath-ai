"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Target,
  GraduationCap,
  FileCheck,
  Briefcase,
  ChevronRight,
  ArrowRight,
  TrendingUp,
  Workflow,
  Map,
  Lock,
  CheckCircle2,
} from "lucide-react";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicOccupationPreview } from "@/lib/services/public-content.service";
import {
  Reveal,
  AnimatedBarFill,
  AnimatedCounter,
} from "@/components/landing/MotionPrimitives";

export function JourneyAndFeaturesSection({
  featuredOccupations,
  isAuthenticated = false,
}: {
  featuredOccupations: PublicOccupationPreview[];
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const [selectedLevel, setSelectedLevel] = useState<"L1" | "L2" | "L3" | "L4">("L1");
  const [activeFeatureTab, setActiveFeatureTab] = useState<string>("assess");

  const journeyStages = [
    {
      code: "L1" as const,
      stage: "EXPLORE",
      audience: "SMP / MTs",
      focus: t("Minat, potensi, pengenalan profesi", "Interests, potential, profession discovery"),
      evidence: t(
        "Penyelesaian asesmen minat awal & eksplorasi ragam profesi",
        "Completion of baseline interest assessment & career exploration"
      ),
      badgeClass: "bg-[#FAF4E0] text-[#9A4200] border-[#F9CBAB]",
      actionHref: "/assessments",
      actionLabel: t("Mulai Eksplorasi Asesmen", "Start Exploration Assessment"),
    },
    {
      code: "L2" as const,
      stage: "PLAN",
      audience: "SMA / SMK / MA",
      focus: t("Pilihan studi lanjut & target karier", "Study pathway selection & career target"),
      evidence: t(
        "Penetapan target profesi di MAP & rencana belajar awal",
        "Target occupation selection in MAP & initial study plan"
      ),
      badgeClass: "bg-[#DCF3FA] text-[#085E70] border-[#9BD7F5]",
      actionHref: "/career-map",
      actionLabel: t("Susun Target di Peta Karier", "Plan Target in Career Map"),
    },
    {
      code: "L3" as const,
      stage: "DEVELOP",
      audience: t("Mahasiswa", "University Students"),
      focus: t("Skill gap, proyek terapan, & magang", "Skill gaps, applied projects, & internships"),
      evidence: t(
        "Progres milestone IDP aktif & dokumentasi karya proyek",
        "Active IDP milestone progress & documented project artifacts"
      ),
      badgeClass: "bg-[#E2F6F1] text-[#085E70] border-[#8EC8F8]",
      actionHref: "/development-plans",
      actionLabel: t("Kelola Rencana Aksi (IDP)", "Manage Development Plan (IDP)"),
    },
    {
      code: "L4" as const,
      stage: "TRANSITION",
      audience: t("Mahasiswa Akhir", "Final-Year Students"),
      focus: t("Portofolio tervalidasi, seleksi, & kesiapan kerja", "Validated portfolio, selection, & work readiness"),
      evidence: t(
        "Skill Passport tervalidasi mentor & pencocokan peluang MATCH",
        "Mentor-validated Skill Passport & MATCH opportunity eligibility"
      ),
      badgeClass: "bg-[#E5F6E5] text-[#146B3A] border-[#9FD9A5]",
      actionHref: "/portfolio",
      actionLabel: t("Buka Digital Skill Passport", "Open Digital Skill Passport"),
    },
  ];

  const activeStage =
    journeyStages.find((item) => item.code === selectedLevel) ?? journeyStages[0];

  const anchorTabs = [
    { id: "assess", label: t("01. Asesmen Minat", "01. ASSESS"), href: "#assess" },
    { id: "map", label: t("02. Peta Karier", "02. MAP"), href: "#map" },
    { id: "develop", label: t("03. Rencana IDP", "03. DEVELOP"), href: "#develop" },
    { id: "prove", label: t("04. Skill Passport", "04. PROVE"), href: "#prove" },
    { id: "match", label: t("05. Peluang Match", "05. MATCH"), href: "#match" },
  ];

  const miniFrames = [
    { label: "ASSESS", code: "RIASEC", accentBg: "bg-[#DCF3FA]", accentBar: "bg-[#0C788E]" },
    { label: "MAP", code: "O*NET", accentBg: "bg-[#E8F0FE]", accentBar: "bg-[#1471D4]" },
    { label: "DEVELOP", code: "IDP", accentBg: "bg-[#FFF1E3]", accentBar: "bg-[#C84D00]" },
    { label: "PROVE", code: "PASSPORT", accentBg: "bg-[#E2F6F1]", accentBar: "bg-[#0B6E5C]" },
    { label: "MATCH", code: "CAREER FIT", accentBg: "bg-[#EEF4FF]", accentBar: "bg-[#2750D6]" },
  ];

  return (
    <>
      {/* 4. QWYSE OVERVIEW STRIP + MINIATURE CSS FRAMES + ANCHOR TAB BAR */}
      <section className="bg-white border-y border-[#E4E7EC] pt-14 sm:pt-20 scroll-mt-16" id="features">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <Reveal variant="clip-up">
            <div className="space-y-3 max-w-3xl mx-auto">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9BD7F5] bg-[#DCF3FA] px-3.5 py-1 text-xs font-bold text-[#085E70]">
                <Workflow className="h-3.5 w-3.5" />
                <span>{t("Arsitektur 5 Modul CareerPath", "5 Core CareerPath Modules")}</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
                {t(
                  "Dari Pengenalan Minat hingga Validasi Bukti Kompetensi",
                  "From Interest Discovery to Verified Competency Proof"
                )}
              </h2>
              <p className="text-sm sm:text-base text-[#5E677B] leading-relaxed">
                {t(
                  "Setiap modul bekerja dalam satu siklus tertutup yang saling terhubung: hasil asesmen membentuk peta karier, mengarahkan rencana IDP, mendokumentasikan portofolio, hingga mencocokkan peluang nyata.",
                  "All five modules operate as one closed loop: assessment results drive career mapping, generate development plans, collect verified artifacts, and unlock eligible opportunities."
                )}
              </p>
            </div>
          </Reveal>

          {/* 5 Miniature CSS-drawn screen thumbnails matching the 5 modules */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-9 py-2">
            {miniFrames.map((frame, idx) => (
              <Reveal key={frame.label} variant="zoom-reveal" delayMs={idx * 75}>
                <div className="group flex flex-col items-center gap-2 cursor-default">
                  <div className="relative transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-1">
                    <div className={`w-[86px] h-[58px] rounded-[6px] border-[3px] border-[#2C313A] ${frame.accentBg} p-1.5 flex flex-col justify-between`}>
                      <div className={`h-1.5 w-8 group-hover:w-12 rounded-xs transition-all duration-300 ${frame.accentBar}`} />
                      <div className="space-y-1">
                        <div className="h-1 w-full rounded-xs bg-white/90" />
                        <div className="h-1 w-4/5 group-hover:w-full rounded-xs bg-white/80 transition-all duration-300" />
                      </div>
                      <div className="text-[8px] font-bold tracking-wider text-[#24262D] text-right">
                        {frame.code}
                      </div>
                    </div>
                    <div className="mx-auto w-24 h-1.5 rounded-b-sm bg-[#CFD3DB]" />
                  </div>
                  <span className="text-[11px] font-bold text-[#2C313A] group-hover:text-[#085E70] transition-colors">
                    {frame.label}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Anchor-Linked Segmented Tab Strip (scroll-clean on mobile, equal 5-col on sm+) */}
          <div className="pt-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#556277] mb-3">
              {t("Jelajahi Fitur CareerPath", "Explore CareerPath Features")}
            </p>
            <div className="flex overflow-x-auto no-scrollbar sm:grid sm:grid-cols-5 items-stretch rounded-t-[12px] border border-b-0 border-[#D9E8F2] bg-[#EDF6FB]">
              {anchorTabs.map((tab) => {
                const active = activeFeatureTab === tab.id;
                return (
                  <a
                    key={tab.id}
                    href={tab.href}
                    onClick={() => setActiveFeatureTab(tab.id)}
                    className={`whitespace-nowrap shrink-0 px-4 sm:px-3 py-3 text-xs font-bold text-center transition-colors border-b-2 ${
                      active
                        ? "bg-white text-[#085E70] border-[#C84D00]"
                        : "text-[#556277] border-transparent hover:text-[#1F2633] hover:bg-white/70"
                    }`}
                  >
                    {tab.label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURE BAND 1 — ASSESS */}
      <section id="assess" className="bg-white py-14 sm:py-20 border-b border-[#E4E7EC] scroll-mt-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-4">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-[#DCF3FA] border border-[#9BD7F5] p-1 pr-4 text-sm font-semibold text-[#1F2633]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#085E70]">
                <Target className="h-4 w-4" />
              </span>
              <span>ASSESS · {t("Asesmen Minat & Kompetensi", "Interest & Competency Assessment")}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
              {t("Ukur Minat Holland RIASEC Secara Objektif", "Measure Holland RIASEC Interests Objectively")}
            </h3>
          </div>

          <Reveal variant="perspective-lift">
            <div className="qwyse-flat-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[minmax(0,452fr)_minmax(0,508fr)] gap-8 lg:gap-12 items-center">
              <div className="space-y-5">
                <h4 className="text-xl sm:text-2xl font-bold text-[#24262D]">
                  {t("Skoring Deterministik & Terdokumentasi", "Deterministic Psychometric Scoring")}
                </h4>
                <ul className="divide-y divide-[#E4E7EC] text-sm text-[#333333]">
                  <li className="py-3 flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0F7680] shrink-0 mt-0.5" />
                    <span>{t("Kuesioner terstruktur mencakup 6 dimensi Realistic, Investigative, Artistic, Social, Enterprising, Conventional.", "Structured inventory across 6 Holland RIASEC dimensions.")}</span>
                  </li>
                  <li className="py-3 flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0F7680] shrink-0 mt-0.5" />
                    <span>{t("Penyimpanan progres jawaban otomatis & riwayat asesmen per akun.", "Automatic answer persistence and attempt history per account.")}</span>
                  </li>
                  <li className="py-3 flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0F7680] shrink-0 mt-0.5" />
                    <span>{t("Output skor langsung tersambung ke kalkulasi rekomendasi profesi MAP.", "Scores flow directly into downstream MAP occupation recommendations.")}</span>
                  </li>
                </ul>
                <Link
                  href={guardProtectedHref("/assessments", isAuthenticated)}
                  className="group flutter-press min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#0C788E] hover:bg-[#0A6375] px-6 py-2.5 text-xs font-bold text-white transition-all"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <span>{t("Buka Modul ASSESS", "Open ASSESS Module")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="rounded-2xl border border-[#E4E7EC] bg-[#F2F5FA] p-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#24262D]">
                  <span>Holland RIASEC Snapshot</span>
                  <span className="rounded-md bg-[#DCF3FA] text-[#085E70] px-2 py-0.5">6 Dimensi</span>
                </div>
                <div className="space-y-2.5">
                  {[
                    { code: "I", name: "Investigative", width: "w-[88%]", color: "bg-[#0C788E]" },
                    { code: "E", name: "Enterprising", width: "w-[74%]", color: "bg-[#1471D4]" },
                    { code: "R", name: "Realistic", width: "w-[68%]", color: "bg-[#C84D00]" },
                    { code: "S", name: "Social", width: "w-[55%]", color: "bg-[#0E2954]" },
                  ].map((dim, idx) => (
                    <div key={dim.code} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-[#2C313A]">
                        <span>{dim.code} · {dim.name}</span>
                        <span className="text-[#0F7680]">Terukur</span>
                      </div>
                      <AnimatedBarFill widthClass={dim.width} delayMs={idx * 115} barClass={dim.color} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. CAREER JOURNEY L1-L4 (Ruangguru Ice-Sky Band #EDF6FB) */}
      <section id="career-journey" className="bg-[#EDF6FB] py-14 sm:py-20 border-b border-[#D9E8F2] scroll-mt-16 overflow-x-clip">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#9BD7F5] px-3.5 py-1 text-xs font-bold text-[#085E70]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{t("Kerangka Perjalanan Karier L1-L4", "Career Journey L1-L4 Framework")}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#1F2633] tracking-tight">
              {t(
                "4 Tahapan Kematangan dari SMP hingga Mahasiswa Akhir",
                "4 Maturity Stages from Secondary School to Final Year"
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {journeyStages.map((item, idx) => {
              const selected = selectedLevel === item.code;
              return (
                <Reveal key={item.code} variant="zoom-reveal" delayMs={idx * 75}>
                  <button
                    type="button"
                    onClick={() => setSelectedLevel(item.code)}
                    className={`w-full h-full text-left p-5 rounded-[20px] border transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                      selected
                        ? "bg-gradient-to-br from-[#2750D6] via-[#1471D4] to-[#0C7388] text-white border-[#1471D4] shadow-md ring-2 ring-[#1471D4]/25"
                        : "bg-white text-[#1F2633] border-[#D9E8F2] hover:border-[#0C788E] hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${item.badgeClass}`}>
                          {item.code} · {item.stage}
                        </span>
                        <span className={`text-[11px] font-bold ${selected ? "text-[#FFF0A8]" : "text-[#556277]"}`}>
                          {item.audience}
                        </span>
                      </div>
                      <h3 className={`text-base font-bold ${selected ? "text-white" : "text-[#1F2633]"}`}>
                        {item.stage}
                      </h3>
                      <p className={`text-xs leading-relaxed ${selected ? "text-white/90" : "text-[#556277]"}`}>
                        {item.focus}
                      </p>
                    </div>
                    <div className={`pt-2 border-t text-[11px] font-semibold flex items-center justify-between ${
                      selected ? "border-white/25 text-[#7DF0E6]" : "border-[#D9E8F2] text-[#085E70]"
                    }`}>
                      <span>{t("Lihat indikator bukti", "View evidence milestone")}</span>
                      <ChevronRight className={`h-3.5 w-3.5 transition-transform ${selected ? "translate-x-0.5" : ""}`} />
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <div
            key={activeStage.code}
            className="animate-stageSwitch rounded-[20px] border border-[#CBE7F5] bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#085E70]">
                {activeStage.code} · {activeStage.stage} ({activeStage.audience})
              </div>
              <p className="text-sm font-bold text-[#1F2633]">
                {t("Indikator Bukti Progres: ", "Progress Evidence Indicator: ")}
                <span className="font-normal text-[#556277]">{activeStage.evidence}</span>
              </p>
            </div>
            <Link
              href={guardProtectedHref(activeStage.actionHref, isAuthenticated)}
              className="group flutter-press shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#C84D00] hover:bg-[#AE4200] px-5 py-2.5 text-xs font-bold text-white transition-all"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
              <span>{activeStage.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. MAP + EXPLORER & FEATURED OCCUPATIONS (#FFFFFF) */}
      <section id="map" className="bg-white py-14 sm:py-20 border-b border-[#E4E7EC] scroll-mt-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-4">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-[#DCF3FA] border border-[#9BD7F5] p-1 pr-4 text-sm font-semibold text-[#1F2633]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#085E70]">
                <Map className="h-4 w-4" />
              </span>
              <span>MAP · {t("Peta Karier & Jalur Studi", "Career & Study Pathway Map")}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
              {t("Pemetaan Profesi O*NET & KBJI dengan Penjelasan Terukur", "Explainable O*NET & KBJI Occupation Mapping")}
            </h3>
          </div>

          <Reveal variant="blur-clear">
            <CareerExplorerGraph requireAuthForInteraction={!isAuthenticated} />
          </Reveal>

          {featuredOccupations.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F7680]">
                    {t("Katalog Okupasi Langsung dari Database", "Live Database Occupation Catalog")}
                  </span>
                  <h4 className="text-lg sm:text-xl font-bold text-[#24262D]">
                    {t("Contoh Profesi Terstandar O*NET & KBJI", "Sample Standardized Occupations")}
                  </h4>
                </div>
                <Link
                  href={guardProtectedHref("/career-map", isAuthenticated)}
                  className="group text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                  <span>{t("Lihat Semua Okupasi", "View All Occupations")}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredOccupations.map((occ, idx) => (
                  <Reveal key={occ.id} variant="clip-up" delayMs={idx * 75}>
                    <Link
                      href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                      className="block h-full p-5 rounded-2xl bg-[#F6F7F9] border border-[#E4E7EC] hover:border-[#0F7680] hover:bg-white hover:-translate-y-1 transition-all group space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-white border border-[#E4E7EC] text-[#2C313A] truncate">
                          {occ.onetCode ? `O*NET ${occ.onetCode}` : occ.category}
                        </span>
                        <span className="text-[11px] font-bold text-[#0F7680] shrink-0">
                          {occ.outlook.replace("_", " ")}
                        </span>
                      </div>
                      <h5 className="font-bold text-sm text-[#24262D] group-hover:text-[#0F7680] transition-colors">
                        {occ.title}
                      </h5>
                      <p className="text-xs text-[#5E677B] line-clamp-2">{occ.description}</p>
                      {occ.salaryRange && (
                        <div className="text-[11px] font-semibold text-[#2C313A]">{occ.salaryRange}</div>
                      )}
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. DEVELOP, PROVE & MATCH ALTERNATING SPLIT SECTIONS (Ruangguru Soft Sky #EDF6FB) */}
      <section id="develop" className="bg-[#EDF6FB] py-14 sm:py-20 border-b border-[#D9E8F2] scroll-mt-20 overflow-x-clip">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* DEVELOP & PROVE Asymmetric Split */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,508fr)_minmax(0,452fr)] gap-8 lg:gap-12 items-center">
            <Reveal variant="slide-left">
              <div className="qwyse-flat-card p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#085E70]">
                    <GraduationCap className="h-4 w-4" />
                    <span>DEVELOP · IDP &amp; Skill Gap</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#556277]">3-Tier Evidence Link</span>
                </div>
                <div className="divide-y divide-[#E4E7EC] text-xs">
                  <Reveal variant="zoom-reveal" delayMs={80}>
                    <div className="py-3 flex items-center justify-between gap-2">
                      <span className="font-bold text-[#24262D]">1. Analisis Skill Gap Otomatis</span>
                      <span className="rounded bg-[#DCF3FA] px-2.5 py-0.5 text-[11px] font-bold text-[#085E70]">MAP Target</span>
                    </div>
                  </Reveal>
                  <Reveal variant="zoom-reveal" delayMs={180}>
                    <div className="py-3 flex items-center justify-between gap-2">
                      <span className="font-bold text-[#24262D]">2. Rencana Aksi &amp; Milestone IDP</span>
                      <span className="rounded bg-[#FFF1E3] px-2.5 py-0.5 text-[11px] font-bold text-[#9E3B00]">Terjadwal</span>
                    </div>
                  </Reveal>
                  <Reveal variant="zoom-reveal" delayMs={280}>
                    <div className="py-3 flex items-center justify-between gap-2">
                      <span className="font-bold text-[#24262D]">3. Unggah Karya ke PROVE Passport</span>
                      <span className="rounded bg-[#E5F6E5] px-2.5 py-0.5 text-[11px] font-bold text-[#115E32]">Tervalidasi</span>
                    </div>
                  </Reveal>
                </div>
              </div>
            </Reveal>

            <Reveal variant="slide-right" delayMs={90}>
              <div className="space-y-4" id="prove">
                <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#9BD7F5] px-3.5 py-1 text-xs font-bold text-[#085E70]">
                  <FileCheck className="h-3.5 w-3.5" />
                  <span>DEVELOP &amp; PROVE</span>
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#24262D] tracking-tight">
                  {t(
                    "Tutup Kesenjangan Keahlian dan Buktikan Lewat Skill Passport",
                    "Close Skill Gaps and Verify Evidence in Skill Passport"
                  )}
                </h3>
                <p className="text-sm text-[#5E677B] leading-relaxed">
                  {t(
                    "Setiap aktivitas IDP yang selesai dapat langsung dilampirkan artefak bukti proyek maupun sertifikatnya ke portofolio PROVE untuk ditinjau oleh mentor terotorisasi.",
                    "Completed IDP activities connect directly to verifiable PROVE project artifacts and certificates reviewed by authorized mentors."
                  )}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href={guardProtectedHref("/development-plans", isAuthenticated)}
                    className="flutter-press min-h-[42px] inline-flex items-center gap-2 rounded-full bg-[#0C788E] hover:bg-[#0A6375] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                    <span>{t("Buka Modul DEVELOP", "Open DEVELOP")}</span>
                  </Link>
                  <Link
                    href={guardProtectedHref("/portfolio", isAuthenticated)}
                    className="flutter-press min-h-[42px] inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#DCF3FA] border border-[#C4D7E5] px-5 py-2.5 text-xs font-bold text-[#1F2633] transition-colors"
                  >
                    {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#0C788E]" />}
                    <span>{t("Buka Skill Passport (PROVE)", "Open PROVE")}</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          {/* MATCH Highlight Split (Flattened metrics layout — zero 3-layer box nesting) */}
          <Reveal variant="perspective-lift">
            <div id="match" className="qwyse-flat-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[minmax(0,452fr)_minmax(0,508fr)] gap-8 items-center scroll-mt-20">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#DCF3FA] border border-[#9BD7F5] px-3.5 py-1 text-xs font-bold text-[#085E70]">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>MATCH · {t("Peluang Magang, Beasiswa & Karier", "Curated Opportunities")}</span>
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#24262D] tracking-tight">
                  {t("Pencocokan Peluang dengan Skor Transparan", "Transparent Eligibility Matching")}
                </h3>
                <p className="text-sm text-[#556277] leading-relaxed">
                  {t(
                    "Sistem mengevaluasi kesesuaian peluang berdasarkan 4 faktor deterministik: bukti kompetensi tervalidasi (45%), kesesuaian jenjang (25%), keselarasan target karier (20%), dan kesiapan portofolio (10%).",
                    "Evaluates opportunity fit transparently using 4 deterministic criteria: verified competency evidence (45%), education fit (25%), goal alignment (20%), and portfolio readiness (10%)."
                  )}
                </p>
                <Link
                  href={guardProtectedHref("/opportunities", isAuthenticated)}
                  className="group flutter-press min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#C84D00] hover:bg-[#AE4200] px-6 py-2.5 text-xs font-bold text-white transition-all"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <span>{t("Jelajahi Modul MATCH", "Explore MATCH Module")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="space-y-3 text-xs">
                <div className="font-bold text-[#1F2633] uppercase tracking-wider text-[11px]">Bobot Metodologi MATCH</div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-xl bg-[#F4FAFD] border border-[#CBE7F5] hover:border-[#0C788E] p-4 transition-colors">
                    <div className="text-2xl font-extrabold text-[#085E70]">
                      <AnimatedCounter value={45} suffix="%" />
                    </div>
                    <div className="text-xs font-semibold text-[#556277] mt-0.5">Bukti Kompetensi</div>
                  </div>
                  <div className="rounded-xl bg-[#EEF4FF] border border-[#C7DAFD] hover:border-[#1471D4] p-4 transition-colors">
                    <div className="text-2xl font-extrabold text-[#0B569E]">
                      <AnimatedCounter value={25} suffix="%" />
                    </div>
                    <div className="text-xs font-semibold text-[#556277] mt-0.5">Kesesuaian Jenjang</div>
                  </div>
                  <div className="rounded-xl bg-[#FFF6EC] border border-[#FAD1A7] hover:border-[#C84D00] p-4 transition-colors">
                    <div className="text-2xl font-extrabold text-[#9E3B00]">
                      <AnimatedCounter value={20} suffix="%" />
                    </div>
                    <div className="text-xs font-semibold text-[#556277] mt-0.5">Target Karier MAP</div>
                  </div>
                  <div className="rounded-xl bg-[#F2F5FA] border border-[#CFD8E5] hover:border-[#0E2954] p-4 transition-colors">
                    <div className="text-2xl font-extrabold text-[#0E2954]">
                      <AnimatedCounter value={10} suffix="%" />
                    </div>
                    <div className="text-xs font-semibold text-[#556277] mt-0.5">Kesiapan Portofolio</div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
