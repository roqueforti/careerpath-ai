"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  ArrowRight,
  Target,
  ShieldCheck,
  Database,
  Workflow,
  Compass,
  CheckCircle2,
  GraduationCap,
  Layers,
  Lock,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicPlatformStats } from "@/lib/services/public-content.service";

export function HeroAndAboutSection({
  stats,
  isAuthenticated = false,
}: {
  stats: PublicPlatformStats;
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();

  const valuePillars = [
    {
      icon: Compass,
      title: t("Terarah Lintas Jenjang (L1–L4)", "Cross-Stage Guidance (L1–L4)"),
      desc: t(
        "Mendampingi pelajar SMP/MTs, SMA/SMK/MA, mahasiswa, hingga mahasiswa akhir dalam satu kesinambungan rekam jejak.",
        "Guides junior high, senior/vocational high school, undergraduate, and final-year students in one continuous track."
      ),
    },
    {
      icon: Target,
      title: t("Standar O*NET v31.0 & KBJI", "O*NET v31.0 & KBJI Standards"),
      desc: t(
        "Pemetaan minat Holland RIASEC dan kesenjangan kompetensi dihitung secara deterministik terhadap taksonomi profesi baku.",
        "Holland RIASEC interests and skill gaps are computed deterministically against standardized occupation taxonomies."
      ),
    },
    {
      icon: CheckCircle2,
      title: t("Berbasis Bukti & Portofolio", "Evidence & Portfolio Driven"),
      desc: t(
        "Kemajuan karier dinilai lewat penyelesaian asesmen, rencana aksi IDP, dan artefak karya tervalidasi di Skill Passport.",
        "Career progress is measured through completed assessments, IDP actions, and validated work artifacts in Skill Passport."
      ),
    },
    {
      icon: ShieldCheck,
      title: t("Kolaborasi AI & Human Mentor", "AI + Human-in-the-Loop"),
      desc: t(
        "AI memberi refleksi cepat berbasis konteks profil, sementara guru, dosen, dan mentor industri memegang otoritas validasi.",
        "AI delivers profile-aware guidance anytime, while teachers, lecturers, and industry mentors hold final validation authority."
      ),
    },
  ];

  return (
    <>
      {/* ========================================================= */}
      {/* 2. HERO SECTION                                           */}
      {/* ========================================================= */}
      <section
        id="home"
        className="relative bg-gradient-to-b from-white via-red-50/30 to-[#fafafa] dark:from-zinc-950 dark:via-zinc-950 dark:to-[#09090b] border-b border-zinc-200/90 dark:border-zinc-800 py-10 sm:py-16 lg:py-20 scroll-mt-16"
      >
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600 text-white text-[11px] font-black uppercase tracking-wider shadow-xs">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t(
                    "Platform Bimbingan Karier Terpadu · AI-Assisted Mentoring",
                    "Integrated Career Guidance Platform · AI-Assisted Mentoring"
                  )}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-tight text-zinc-950 dark:text-white leading-[1.08]">
                {t(
                  "Temukan Potensi, Kembangkan Kompetensi, dan Siapkan ",
                  "Discover Your Potential, Develop Competencies, and Prepare for Your "
                )}
                <span className="text-red-600">
                  {t("Karier Masa Depanmu", "Future Career")}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl leading-relaxed font-medium">
                {t(
                  "CareerPath mendampingi siswa SMP/MTs, SMA/SMK/MA, mahasiswa, hingga mahasiswa akhir melalui asesmen minat terstruktur, pemetaan profesi standar O*NET & KBJI, Individual Development Plan (IDP), Skill Passport, serta bimbingan AI dan mentor manusia.",
                  "CareerPath guides secondary school and university students through structured assessments, O*NET & KBJI career mapping, Individual Development Plans (IDP), validated Skill Passports, and integrated AI + human mentoring."
                )}
              </p>

              {/* Primary & Secondary CTAs connected to real routes */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 flutter-press"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{t("Buka Dashboard", "Open Dashboard")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      href="/assessments"
                      className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-2xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-bold text-sm border border-zinc-200 dark:border-zinc-700 shadow-xs transition-all flex items-center gap-2 flutter-press"
                    >
                      <Target className="h-4 w-4 text-red-600" />
                      <span>{t("Buka Asesmen Minat", "Open Interest Assessments")}</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 flutter-press"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{t("Daftar Sekarang", "Register Now")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      href="/login"
                      className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold text-sm shadow-xs transition-all flex items-center gap-2 flutter-press"
                    >
                      <span>{t("Masuk Akun", "Sign In")}</span>
                    </Link>

                    <Link
                      href={guardProtectedHref("/assessments", isAuthenticated)}
                      className="w-full sm:w-auto justify-center px-5 py-3.5 rounded-2xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold text-sm border border-zinc-200 dark:border-zinc-700 shadow-xs transition-all flex items-center gap-2 flutter-press"
                      title={t("Masuk terlebih dahulu untuk memulai asesmen", "Sign in required to start assessments")}
                    >
                      <Lock className="h-3.5 w-3.5 text-red-600" />
                      <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Right Visual Illustration Column */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 sm:p-4 shadow-xl shadow-zinc-950/5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
                  <Image
                    src="/hero_editorial_overhead.jpg"
                    alt={t(
                      "Ilustrasi siswa dan mahasiswa merencanakan perjalanan karier bersama CareerPath",
                      "Students and university learners planning their career journey with CareerPath"
                    )}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/20 to-transparent" />

                  {/* Floating Emblem Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-2.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-3 py-2 shadow-sm border border-zinc-200/80 dark:border-zinc-700">
                    <Image
                      src="/compass_3d_emblem.png"
                      alt="CareerPath Compass Emblem"
                      width={32}
                      height={32}
                      className="rounded-lg object-contain"
                    />
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-red-600">
                        {t("5 Pilar Terintegrasi", "5 Integrated Pillars")}
                      </div>
                      <div className="text-xs font-black text-zinc-950 dark:text-white">
                        ASSESS · MAP · DEVELOP · PROVE · MATCH
                      </div>
                    </div>
                  </div>

                  {/* Bottom Contextual Caption */}
                  <div className="absolute bottom-3 inset-x-3 rounded-2xl bg-zinc-950/80 backdrop-blur-md p-3.5 text-white border border-white/10">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-red-300">
                          {t("Alur Pembinaan Berkelanjutan", "Continuous Progression Pipeline")}
                        </div>
                        <div className="text-xs sm:text-sm font-bold leading-snug mt-0.5">
                          {t(
                            "Dari eksplorasi minat di sekolah hingga kesiapan transisi karier.",
                            "From school interest exploration to verified career transition readiness."
                          )}
                        </div>
                      </div>
                      <Link
                        href="/#career-journey"
                        className="shrink-0 rounded-xl bg-red-600 hover:bg-red-700 px-3 py-2 text-[11px] font-bold text-white transition-colors"
                      >
                        L1–L4
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Live Database-Backed Platform Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {t("Katalog Okupasi", "Occupation Catalog")}
                </span>
                <Database className="h-4 w-4 text-red-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white">
                {stats.occupationsCount}+ {t("Profesi Baku", "Occupations")}
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t("Terhubung standar O*NET v31.0 & KBJI", "Aligned with O*NET v31.0 & KBJI")}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {t("Taksonomi Keahlian", "Competency Taxonomy")}
                </span>
                <Workflow className="h-4 w-4 text-red-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white">
                {stats.competenciesCount}+ {t("Kompetensi", "Competencies")}
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t("Dipetakan ke analisis Skill Gap IDP", "Mapped to IDP skill gap analysis")}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {t("Instrumen Asesmen", "Assessment Engine")}
                </span>
                <Target className="h-4 w-4 text-red-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white">
                {stats.assessmentsCount}+ {t("Instrumen Aktif", "Active Suite")}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold">
                {t("Skoring RIASEC Deterministik", "Deterministic RIASEC Scoring")}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {t("Peluang Terkurasi", "Curated Opportunities")}
                </span>
                <GraduationCap className="h-4 w-4 text-red-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white">
                {stats.opportunitiesCount}+ {t("Program Aktif", "Opportunities")}
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t("Magang, beasiswa, pelatihan & karier", "Internships, scholarships, training & jobs")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. ABOUT CAREERPATH                                       */}
      {/* ========================================================= */}
      <section
        id="about"
        className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 scroll-mt-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Photo Card */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-sm space-y-3">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl bg-zinc-100">
                <Image
                  src="/students_collaborating_floor.jpg"
                  alt={t(
                    "Siswa dan mahasiswa berkolaborasi membangun portofolio kompetensi",
                    "Students collaborating to develop competency portfolios"
                  )}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div className="px-2 pb-1 flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-zinc-900 dark:text-zinc-100">
                  {t(
                    "Ekosistem Bimbingan Karier Nasional",
                    "National Career Mentoring Ecosystem"
                  )}
                </span>
                <Link
                  href="/architecture"
                  className="inline-flex items-center gap-1 font-bold text-red-600 hover:underline shrink-0"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{t("Lihat Arsitektur", "View Architecture")}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Value Proposition Copy */}
          <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider">
                <Compass className="h-3.5 w-3.5 text-red-600" />
                <span>{t("Tentang CareerPath", "About CareerPath")}</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">
                {t(
                  "Menghubungkan Potensi Pendidikan dengan Kesiapan Karier Nyata",
                  "Bridging Academic Potential with Verified Career Readiness"
                )}
              </h2>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {t(
                  "Banyak siswa dan mahasiswa memiliki potensi besar namun kesulitan menerjemahkan minat menjadi rencana pengembangan yang terukur. CareerPath hadir sebagai platform bimbingan karier terintegrasi yang menyatukan asesmen psikometri, pemetaan okupasi, rencana aksi terstruktur, dokumentasi portofolio bukti, dan pendampingan AI + mentor manusia.",
                  "Many students possess strong potential yet struggle to translate interests into structured competency growth. CareerPath unifies psychometric assessment, occupation mapping, actionable Individual Development Plans, evidence portfolios, and AI + human mentoring in one coherent platform."
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {valuePillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 space-y-2 shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-black text-zinc-950 dark:text-white">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
