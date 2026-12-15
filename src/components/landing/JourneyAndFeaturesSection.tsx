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
      badgeClass: "bg-[#E0EEFA] text-[#0F7680] border-[#B0D8F9]",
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
      badgeClass: "bg-[#DEF3F5] text-[#0F7680] border-[#8EC8F8]",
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
    { label: "ASSESS", code: "RIASEC", accentBg: "bg-[#E0EEFA]", accentBar: "bg-[#0F7680]" },
    { label: "MAP", code: "O*NET", accentBg: "bg-[#DEF3F5]", accentBar: "bg-[#1480D8]" },
    { label: "DEVELOP", code: "IDP", accentBg: "bg-[#FAF4E0]", accentBar: "bg-[#C94E00]" },
    { label: "PROVE", code: "PASSPORT", accentBg: "bg-[#E5F6E5]", accentBar: "bg-[#0F7680]" },
  ];

  return (
    <>
      {/* 4. QWYSE OVERVIEW STRIP + MINIATURE CSS FRAMES + ANCHOR TAB BAR */}
      <section className="bg-white border-y border-[#E4E7EC] pt-14 sm:pt-20 scroll-mt-16" id="features">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="space-y-3 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B0D8F9] bg-[#E0EEFA] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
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

          {/* 4 Miniature CSS-drawn screen thumbnails inspired by qwyse.com */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 py-2">
            {miniFrames.map((frame) => (
              <div key={frame.label} className="flex flex-col items-center gap-2">
                <div className="relative">
                  <div className={`w-[86px] h-[58px] rounded-[6px] border-[3px] border-[#2C313A] ${frame.accentBg} p-1.5 flex flex-col justify-between`}>
                    <div className={`h-1.5 w-10 rounded-xs ${frame.accentBar}`} />
                    <div className="space-y-1">
                      <div className="h-1 w-full rounded-xs bg-white/90" />
                      <div className="h-1 w-4/5 rounded-xs bg-white/80" />
                    </div>
                    <div className="text-[8px] font-bold tracking-wider text-[#24262D] text-right">
                      {frame.code}
                    </div>
                  </div>
                  <div className="mx-auto w-24 h-1.5 rounded-b-sm bg-[#CFD3DB]" />
                </div>
                <span className="text-[11px] font-bold text-[#2C313A]">{frame.label}</span>
              </div>
            ))}
          </div>

          {/* Qwyse Anchor-Linked Segmented Tab Strip */}
          <div className="pt-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E677B] mb-3">
              {t("Jelajahi Fitur CareerPath", "Explore CareerPath Features")}
            </p>
            <div className="flex flex-wrap sm:flex-nowrap items-stretch justify-center rounded-t-[10px] border border-b-0 border-[#E4E7EC] bg-[#F6F7F9] overflow-hidden">
              {anchorTabs.map((tab) => {
                const active = activeFeatureTab === tab.id;
                return (
                  <a
                    key={tab.id}
                    href={tab.href}
                    onClick={() => setActiveFeatureTab(tab.id)}
                    className={`flex-1 min-w-[140px] px-3 py-3 text-xs font-bold text-center transition-colors border-b-2 ${
                      active
                        ? "bg-[#E0EEFA] text-[#1480D8] border-[#1480D8]"
                        : "text-[#5E677B] border-transparent hover:text-[#24262D] hover:bg-white/70"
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

      {/* 5. FEATURE BAND 1 — ASSESS (Light Surface #FFFFFF, Asymmetric 452fr/508fr Split) */}
      <section id="assess" className="bg-white py-14 sm:py-20 border-b border-[#E4E7EC] scroll-mt-20">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-4">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-[#E0EEFA] border border-[#B0D8F9] p-1 pr-4 text-sm font-semibold text-[#24262D]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DEF3F5] text-[#0F7680]">
                <Target className="h-4 w-4" />
              </span>
              <span>ASSESS · {t("Asesmen Minat & Kompetensi", "Interest & Competency Assessment")}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
              {t("Ukur Minat Holland RIASEC Secara Objektif", "Measure Holland RIASEC Interests Objectively")}
            </h3>
          </div>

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
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] px-6 py-2.5 text-xs font-bold text-white transition-colors"
              >
                {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                <span>{t("Buka Modul ASSESS", "Open ASSESS Module")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E4E7EC] bg-[#F2F5FA] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#24262D]">
                <span>Holland RIASEC Snapshot</span>
                <span className="rounded-md bg-[#E0EEFA] text-[#0F7680] px-2 py-0.5">6 Dimensi</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { code: "I", name: "Investigative", width: "w-[88%]" },
                  { code: "E", name: "Enterprising", width: "w-[74%]" },
                  { code: "R", name: "Realistic", width: "w-[68%]" },
                  { code: "S", name: "Social", width: "w-[55%]" },
                ].map((dim) => (
                  <div key={dim.code} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-[#2C313A]">
                      <span>{dim.code} · {dim.name}</span>
                      <span className="text-[#0F7680]">Terukur</span>
                    </div>
                    <div className="h-2 rounded-full bg-white border border-[#E4E7EC] overflow-hidden">
                      <div className={`h-full rounded-full bg-[#0F7680] ${dim.width}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CAREER JOURNEY L1-L4 & FEATURE BAND 2 — MAP (Alternating Neutral Band #F2F5FA) */}
      <section id="career-journey" className="bg-[#F2F5FA] py-14 sm:py-20 border-b border-[#E4E7EC] scroll-mt-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#CFD3DB] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{t("Kerangka Perjalanan Karier L1-L4", "Career Journey L1-L4 Framework")}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
              {t(
                "4 Tahapan Kematangan dari SMP hingga Mahasiswa Akhir",
                "4 Maturity Stages from Secondary School to Final Year"
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {journeyStages.map((item) => {
              const selected = selectedLevel === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setSelectedLevel(item.code)}
                  className={`text-left p-5 rounded-[20px] border transition-colors flex flex-col justify-between gap-4 cursor-pointer ${
                    selected
                      ? "bg-[#0A2540] text-white border-[#0A2540]"
                      : "bg-white text-[#24262D] border-[#E4E7EC] hover:border-[#0F7680]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${item.badgeClass}`}>
                        {item.code} · {item.stage}
                      </span>
                      <span className={`text-[11px] font-bold ${selected ? "text-[#5EEAD4]" : "text-[#5E677B]"}`}>
                        {item.audience}
                      </span>
                    </div>
                    <h3 className={`text-base font-bold ${selected ? "text-white" : "text-[#24262D]"}`}>
                      {item.stage}
                    </h3>
                    <p className={`text-xs leading-relaxed ${selected ? "text-slate-200" : "text-[#5E677B]"}`}>
                      {item.focus}
                    </p>
                  </div>
                  <div className={`pt-2 border-t text-[11px] font-semibold flex items-center justify-between ${
                    selected ? "border-[#163A5C] text-[#5EEAD4]" : "border-[#E4E7EC] text-[#0F7680]"
                  }`}>
                    <span>{t("Lihat indikator bukti", "View evidence milestone")}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[20px] border border-[#CFD3DB] bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F7680]">
                {activeStage.code} · {activeStage.stage} ({activeStage.audience})
              </div>
              <p className="text-sm font-bold text-[#24262D]">
                {t("Indikator Bukti Progres: ", "Progress Evidence Indicator: ")}
                <span className="font-normal text-[#5E677B]">{activeStage.evidence}</span>
              </p>
            </div>
            <Link
              href={guardProtectedHref(activeStage.actionHref, isAuthenticated)}
              className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] px-5 py-2.5 text-xs font-bold text-white transition-colors"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
              <span>{activeStage.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. MAP + EXPLORER & FEATURED OCCUPATIONS (#FFFFFF) */}
      <section id="map" className="bg-white py-14 sm:py-20 border-b border-[#E4E7EC] scroll-mt-20">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-4">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-[#E0EEFA] border border-[#B0D8F9] p-1 pr-4 text-sm font-semibold text-[#24262D]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DEF3F5] text-[#0F7680]">
                <Map className="h-4 w-4" />
              </span>
              <span>MAP · {t("Peta Karier & Jalur Studi", "Career & Study Pathway Map")}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
              {t("Pemetaan Profesi O*NET & KBJI dengan Penjelasan Terukur", "Explainable O*NET & KBJI Occupation Mapping")}
            </h3>
          </div>

          <div className="qwyse-flat-card p-5 sm:p-8">
            <CareerExplorerGraph requireAuthForInteraction={!isAuthenticated} />
          </div>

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
                  className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                  <span>{t("Lihat Semua Okupasi", "View All Occupations")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredOccupations.map((occ) => (
                  <Link
                    key={occ.id}
                    href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                    className="p-5 rounded-2xl bg-[#F6F7F9] border border-[#E4E7EC] hover:border-[#0F7680] transition-colors group space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-white border border-[#E4E7EC] text-[#2C313A] truncate">
                        {occ.onetCode ? `O*NET ${occ.onetCode}` : occ.category}
                      </span>
                      <span className="text-[11px] font-bold text-[#0F7680] shrink-0">
                        {occ.outlook.replace("_", " ")}
                      </span>
                    </div>
                    <h5 className="font-bold text-sm text-[#24262D] group-hover:text-[#0F7680]">
                      {occ.title}
                    </h5>
                    <p className="text-xs text-[#5E677B] line-clamp-2">{occ.description}</p>
                    {occ.salaryRange && (
                      <div className="text-[11px] font-semibold text-[#2C313A]">{occ.salaryRange}</div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. DEVELOP, PROVE & MATCH ALTERNATING SPLIT SECTIONS (#F2F5FA -> #FFFFFF) */}
      <section id="develop" className="bg-[#F2F5FA] py-14 sm:py-20 border-b border-[#E4E7EC] scroll-mt-20">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* DEVELOP & PROVE Asymmetric Split */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,508fr)_minmax(0,452fr)] gap-8 lg:gap-12 items-center">
            <div className="qwyse-flat-card p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F7680]">
                  <GraduationCap className="h-4 w-4" />
                  <span>DEVELOP · IDP &amp; Skill Gap</span>
                </span>
                <span className="text-[11px] font-semibold text-[#5E677B]">3-Tier Evidence Link</span>
              </div>
              <div className="divide-y divide-[#E4E7EC] text-xs">
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="font-bold text-[#24262D]">1. Analisis Skill Gap Otomatis</span>
                  <span className="rounded bg-[#E0EEFA] px-2 py-0.5 text-[11px] font-semibold text-[#0F7680]">MAP Target</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="font-bold text-[#24262D]">2. Rencana Aksi &amp; Milestone IDP</span>
                  <span className="rounded bg-[#FAF4E0] px-2 py-0.5 text-[11px] font-semibold text-[#C94E00]">Terjadwal</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="font-bold text-[#24262D]">3. Unggah Karya ke PROVE Passport</span>
                  <span className="rounded bg-[#E5F6E5] px-2 py-0.5 text-[11px] font-semibold text-[#146B3A]">Tervalidasi</span>
                </div>
              </div>
            </div>

            <div className="space-y-4" id="prove">
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#CFD3DB] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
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
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <span>{t("Buka Modul DEVELOP", "Open DEVELOP")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/portfolio", isAuthenticated)}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-[10px] bg-white hover:bg-[#E0EEFA] border border-[#CFD3DB] px-5 py-2.5 text-xs font-bold text-[#24262D] transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#0F7680]" />}
                  <span>{t("Buka Skill Passport (PROVE)", "Open PROVE")}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* MATCH Highlight Split */}
          <div id="match" className="qwyse-flat-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[minmax(0,452fr)_minmax(0,508fr)] gap-8 items-center scroll-mt-20">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E0EEFA] border border-[#B0D8F9] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
                <Briefcase className="h-3.5 w-3.5" />
                <span>MATCH · {t("Peluang Magang, Beasiswa & Karier", "Curated Opportunities")}</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#24262D] tracking-tight">
                {t("Pencocokan Peluang dengan Skor Transparan", "Transparent Eligibility Matching")}
              </h3>
              <p className="text-sm text-[#5E677B] leading-relaxed">
                {t(
                  "Sistem mengevaluasi kesesuaian peluang berdasarkan 4 faktor deterministik: bukti kompetensi tervalidasi (45%), kesesuaian jenjang (25%), keselarasan target karier (20%), dan kesiapan portofolio (10%).",
                  "Evaluates opportunity fit transparently using 4 deterministic criteria: verified competency evidence (45%), education fit (25%), goal alignment (20%), and portfolio readiness (10%)."
                )}
              </p>
              <Link
                href={guardProtectedHref("/opportunities", isAuthenticated)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] bg-[#F26D0F] hover:bg-[#DF620B] px-5 py-2.5 text-xs font-bold text-[#0A2540] transition-colors"
              >
                {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                <span>{t("Jelajahi Modul MATCH", "Explore MATCH Module")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E4E7EC] bg-[#F6F7F9] p-5 space-y-3 text-xs">
              <div className="font-bold text-[#24262D]">Bobot Metodologi MATCH</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white border border-[#E4E7EC] p-3">
                  <div className="text-lg font-bold text-[#0F7680]">45%</div>
                  <div className="text-[11px] font-semibold text-[#5E677B]">Bukti Kompetensi</div>
                </div>
                <div className="rounded-xl bg-white border border-[#E4E7EC] p-3">
                  <div className="text-lg font-bold text-[#1480D8]">25%</div>
                  <div className="text-[11px] font-semibold text-[#5E677B]">Kesesuaian Jenjang</div>
                </div>
                <div className="rounded-xl bg-white border border-[#E4E7EC] p-3">
                  <div className="text-lg font-bold text-[#C94E00]">20%</div>
                  <div className="text-[11px] font-semibold text-[#5E677B]">Target Karier MAP</div>
                </div>
                <div className="rounded-xl bg-white border border-[#E4E7EC] p-3">
                  <div className="text-lg font-bold text-[#0A2540]">10%</div>
                  <div className="text-[11px] font-semibold text-[#5E677B]">Kesiapan Portofolio</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
