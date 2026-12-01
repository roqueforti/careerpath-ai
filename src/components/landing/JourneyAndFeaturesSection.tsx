"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass,
  Target,
  GraduationCap,
  FileCheck,
  Briefcase,
  ChevronRight,
  ArrowRight,
  Award,
  TrendingUp,
  Workflow,
  Map,
  Lock,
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
      badgeClass: "bg-amber-50 text-amber-800 border-amber-300/80 dark:bg-amber-950/50 dark:text-amber-300",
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
      badgeClass: "bg-stone-100 text-stone-800 border-stone-300 dark:bg-stone-800 dark:text-stone-200",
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
      badgeClass: "bg-red-50 text-red-800 border-red-300/80 dark:bg-red-950/50 dark:text-red-300",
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
      badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-300/80 dark:bg-emerald-950/50 dark:text-emerald-300",
      actionHref: "/portfolio",
      actionLabel: t("Buka Digital Skill Passport", "Open Digital Skill Passport"),
    },
  ];

  const activeStage =
    journeyStages.find((item) => item.code === selectedLevel) ?? journeyStages[0];

  const officialModules = [
    {
      code: "01 // ASSESS",
      title: "ASSESS",
      subtitle: t("Asesmen Minat, Potensi & Kompetensi", "Interest, Potential & Competency Assessment"),
      desc: t(
        "Kuesioner psikometri Holland RIASEC dan inventori kompetensi untuk memetakan kecenderungan serta kekuatan personal secara objektif.",
        "Holland RIASEC psychometric questionnaires and competency inventories that measure personal inclinations and baseline strengths."
      ),
      href: "/assessments",
      cta: t("Buka Modul ASSESS", "Open ASSESS Module"),
      icon: Target,
    },
    {
      code: "02 // MAP",
      title: "MAP",
      subtitle: t("Rekomendasi Karier & Jalur Studi", "Career & Study Pathway Recommendation"),
      desc: t(
        "Menghubungkan profil asesmen ke katalog profesi O*NET & KBJI lengkap dengan penjelasan kecocokan, jalur studi, dan target karier.",
        "Connects assessment outcomes to O*NET & KBJI career profiles with explainable fit rationale, study paths, and career goal setting."
      ),
      href: "/career-map",
      cta: t("Buka Modul MAP", "Open MAP Module"),
      icon: Map,
    },
    {
      code: "03 // DEVELOP",
      title: "DEVELOP",
      subtitle: t("IDP, Skill Gap & Rencana Pelatihan", "IDP, Skill Gap & Training Management"),
      desc: t(
        "Menyusun Individual Development Plan terstruktur berdasarkan kesenjangan keahlian terhadap target karier serta memantau progres aktivitas.",
        "Builds structured Individual Development Plans from target skill gaps while monitoring activity status and mentor feedback."
      ),
      href: "/development-plans",
      cta: t("Buka Modul DEVELOP", "Open DEVELOP Module"),
      icon: GraduationCap,
    },
    {
      code: "04 // PROVE",
      title: "PROVE",
      subtitle: t("Skill Passport & Portofolio Kompetensi", "Skill Passport & Competency Evidence"),
      desc: t(
        "Mendokumentasikan proyek, sertifikat, pengalaman organisasi, dan bukti kompetensi yang siap diverifikasi oleh mentor.",
        "Documents projects, certificates, experiences, and structured competency evidence ready for human mentor validation."
      ),
      href: "/portfolio",
      cta: t("Buka Modul PROVE", "Open PROVE Module"),
      icon: FileCheck,
    },
    {
      code: "05 // MATCH",
      title: "MATCH",
      subtitle: t("Kurasi Magang, Beasiswa & Lowongan", "Internships, Scholarships & Job Matching"),
      desc: t(
        "Mencocokkan kesiapan profil MAP dan bukti portofolio PROVE dengan peluang magang, beasiswa, pelatihan, dan karier secara transparan.",
        "Matches your MAP career profile and PROVE evidence against curated internships, scholarships, training, and job openings."
      ),
      href: "/opportunities",
      cta: t("Buka Modul MATCH", "Open MATCH Module"),
      icon: Briefcase,
    },
  ];

  return (
    <>
      {/* ========================================================= */}
      {/* 4. CAREER JOURNEY (L1 - L4 MATURITY FRAMEWORK)            */}
      {/* ========================================================= */}
      <section
        id="career-journey"
        className="bg-white dark:bg-zinc-950 border-y border-zinc-200/90 dark:border-zinc-800 py-14 sm:py-20 scroll-mt-16"
      >
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold uppercase tracking-wider">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>{t("Kerangka Perjalanan Karier", "Career Journey Framework")}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">
                {t(
                  "4 Tahapan Kematangan Karier dari SMP hingga Mahasiswa Akhir",
                  "4 Career Journey Stages from Secondary School to Final Year"
                )}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {t(
                  "Setiap jenjang memiliki fokus pembinaan berbeda namun saling terhubung dalam satu rekam jejak progres kompetensi.",
                  "Each educational stage focuses on distinct milestones while remaining connected inside one unified competency record."
                )}
              </p>
            </div>

            {/* Mandatory Maturity Principle Callout */}
            <div className="lg:max-w-md rounded-2xl border border-red-200/80 dark:border-red-900 bg-red-50/70 dark:bg-red-950/30 p-4 flex items-start gap-3">
              <Award className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {t(
                  "Prinsip Career Maturity: Kematangan karier diukur berdasarkan bukti progres personal, penyelesaian asesmen, rencana IDP, dan portofolio tervalidasi — bukan berdasarkan usia atau jenjang pendidikan semata.",
                  "Career Maturity Principle: Career maturity is measured by personal progress and verified evidence—assessments, IDP completion, and validated portfolios—not age or grade level alone."
                )}
              </p>
            </div>
          </div>

          {/* 4 Interactive Stage Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {journeyStages.map((item) => {
              const selected = selectedLevel === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setSelectedLevel(item.code)}
                  className={`text-left p-5 sm:p-6 rounded-3xl border transition-all flex flex-col justify-between gap-4 cursor-pointer flutter-press ${
                    selected
                      ? "bg-zinc-950 text-white border-zinc-950 shadow-lg dark:bg-zinc-900 dark:border-red-600"
                      : "bg-zinc-50/80 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:border-red-400"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${item.badgeClass}`}
                      >
                        {item.code} · {item.stage}
                      </span>
                      <span
                        className={`text-xs font-extrabold ${
                          selected ? "text-red-400" : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {item.audience}
                      </span>
                    </div>

                    <h3
                      className={`text-lg font-black ${
                        selected ? "text-white" : "text-zinc-950 dark:text-white"
                      }`}
                    >
                      {item.stage} — {item.audience}
                    </h3>

                    <p
                      className={`text-xs leading-relaxed ${
                        selected ? "text-zinc-300" : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      <strong className={selected ? "text-white" : "text-zinc-900 dark:text-zinc-200"}>
                        {t("Fokus: ", "Focus: ")}
                      </strong>
                      {item.focus}
                    </p>
                  </div>

                  <div
                    className={`pt-3 border-t text-[11px] font-medium flex items-center justify-between ${
                      selected
                        ? "border-zinc-800 text-red-300"
                        : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500"
                    }`}
                  >
                    <span>{t("Lihat detail bukti progres", "Inspect progress evidence")}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Evidence Summary Bar */}
          <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                {activeStage.code} · {activeStage.stage} ({activeStage.audience})
              </div>
              <div className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white">
                {t("Indikator Bukti Progres: ", "Progress Evidence Indicator: ")}
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {activeStage.evidence}
                </span>
              </div>
            </div>
            <Link
              href={guardProtectedHref(activeStage.actionHref, isAuthenticated)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 hover:bg-red-700 px-5 py-3 text-xs font-bold text-white shadow-xs transition-colors flutter-press"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 opacity-90" />}
              <span>{activeStage.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. MAIN FEATURES (THE 5 OFFICIAL MODULES)                 */}
      {/* ========================================================= */}
      <section
        id="features"
        className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12 scroll-mt-16"
      >
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider">
            <Workflow className="h-3.5 w-3.5 text-red-600" />
            <span>{t("5 Modul Resmi CareerPath", "5 Official CareerPath Modules")}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">
            {t(
              "Ekosistem Terpadu: ASSESS, MAP, DEVELOP, PROVE, MATCH",
              "Integrated Lifecycle: ASSESS, MAP, DEVELOP, PROVE, MATCH"
            )}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-medium">
            {t(
              "Lima modul inti bekerja secara berkesinambungan—hasil asesmen mendorong rekomendasi peta karier, membentuk rencana aksi pengembangan, didokumentasikan sebagai bukti portofolio, hingga membuka pencocokan peluang.",
              "Five core modules operate as one closed loop: assessment results drive career mapping, generate development plans, accumulate validated evidence, and unlock relevant opportunities."
            )}
          </p>
        </div>

        {/* 5 Official Module Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {officialModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 hover:border-red-500/60 shadow-2xs transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-black text-red-600 bg-red-50 dark:bg-red-950/60 px-2.5 py-1 rounded-lg">
                      {mod.code}
                    </span>
                    <Icon className="h-5 w-5 text-red-600 shrink-0" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-zinc-950 dark:text-white">{mod.title}</h3>
                    <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {mod.subtitle}
                    </p>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <Link
                  href={guardProtectedHref(mod.href, isAuthenticated)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline pt-1"
                >
                  {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                  <span>{mod.cta}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Interactive Career Explorer Graph */}
        <div id="explorer" className="pt-4 space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-600">
                <Compass className="h-3.5 w-3.5" />
                <span>{t("Pratinjau Alur Interaktif", "Interactive Pathway Preview")}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white tracking-tight mt-1">
                {t(
                  "Simulasi Visual Relasi Minat, Peta Karier & Skill Passport",
                  "Interactive Map of Interests, Careers & Skill Passport"
                )}
              </h3>
            </div>
            <Link
              href={guardProtectedHref("/career-map", isAuthenticated)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
            >
              {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
              <span>{t("Buka Katalog Okupasi Lengkap", "Browse Full Occupation Catalog")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <CareerExplorerGraph requireAuthForInteraction={!isAuthenticated} />
        </div>

        {/* Live Database Featured Occupations */}
        {featuredOccupations.length > 0 && (
          <div className="pt-2 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-600">
                  {t("Data Katalog Langsung dari Database", "Live Database Occupation Catalog")}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white tracking-tight mt-1">
                  {t("Contoh Profesi Terstandar O*NET & KBJI", "Sample Standardized Occupations")}
                </h3>
              </div>
              <Link
                href={guardProtectedHref("/career-map", isAuthenticated)}
                className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1.5"
              >
                {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                <span>{t("Lihat Semua Okupasi", "View All Occupations")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {featuredOccupations.map((occ) => (
                <Link
                  key={occ.id}
                  href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                  className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-red-600 hover:shadow-md transition-all group space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 truncate">
                      {occ.onetCode ? `O*NET ${occ.onetCode}` : occ.category}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-600 shrink-0">
                      {occ.outlook.replace("_", " ")}
                    </span>
                  </div>
                  <h4 className="font-black text-base text-zinc-950 dark:text-white group-hover:text-red-600 transition-colors">
                    {occ.title}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {occ.description}
                  </p>
                  {occ.salaryRange && (
                    <div className="pt-1 text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                      {occ.salaryRange}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
