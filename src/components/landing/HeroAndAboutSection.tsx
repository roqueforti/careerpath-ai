"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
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
import {
  Reveal,
  AnimatedCounter,
  UnderlineSweep,
} from "@/components/landing/MotionPrimitives";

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
      title: t("Terarah Lintas Jenjang (L1-L4)", "Cross-Stage Guidance (L1-L4)"),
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
      {/* 1. RUANGGURU VIBRANT COBALT-CYAN HERO + FLOATING METRIC DOCK + QWYSE GRID SHOWCASE */}
      <section id="home" className="bg-[#E3F4FC] border-b border-[#CBE7F5] scroll-mt-16">
        {/* Top Centered Ruangguru Cobalt-Azure-Teal Hero Band */}
        <div className="relative overflow-hidden ruangguru-hero-bg text-white">
          {/* Subtle atmospheric circular highlights matching Ruangguru hero tones */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-[#6478FF]/30 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#38B6FF]/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 -right-12 h-64 w-64 rounded-full bg-[#2DD4BF]/20 blur-2xl"
          />

          <div className="relative max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16 sm:pb-20 text-center space-y-6">
            <h1 className="animate-heroSettle text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.035em] text-white leading-[1.12] max-w-4xl mx-auto">
              {t(
                "Temukan Potensi, Kembangkan Kompetensi, dan Siapkan ",
                "Discover Your Potential, Build Competencies, and Prepare Your "
              )}
              <UnderlineSweep delayMs={220} lineClass="bg-[#FF9E44]" textClass="text-[#FFF0A8]">
                {t("Karier Masa Depanmu", "Future Career")}
              </UnderlineSweep>
            </h1>

            <p
              style={{ animationDelay: "90ms" }}
              className="animate-heroSettle text-base sm:text-lg text-white/95 max-w-2xl mx-auto leading-relaxed font-medium"
            >
              {t(
                "Platform bimbingan karier terpadu untuk siswa SMP/MTs, SMA/SMK/MA, mahasiswa, dan mahasiswa akhir berbasis asesmen RIASEC, katalog O*NET & KBJI, IDP, Skill Passport, serta AI & human mentoring.",
                "Integrated career guidance for secondary and university learners uniting RIASEC assessments, O*NET & KBJI mapping, IDPs, validated Skill Passports, and AI + human mentoring."
              )}
            </p>

            {/* Trust Highlights */}
            <div
              style={{ animationDelay: "150ms" }}
              className="animate-heroSettle flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-white"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7DF0E6]" />
                {t("Gratis untuk Siswa & Mahasiswa", "Free for Students")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7DF0E6]" />
                {t("Skoring RIASEC Deterministik", "Deterministic RIASEC Scoring")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7DF0E6]" />
                {t("Privasi & Akses Terjaga", "Privacy Protected by Default")}
              </span>
            </div>

            {/* Primary & Secondary CTAs (Ruangguru Orange Pill + White Pill) */}
            <div
              style={{ animationDelay: "210ms" }}
              className="animate-heroSettle flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1"
            >
              {isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard"
                    className="group flutter-press min-h-[48px] px-7 py-3 rounded-full bg-[#C84D00] hover:bg-[#AE4200] hover:-translate-y-0.5 text-white font-extrabold text-sm ring-2 ring-[#FF9E44]/45 shadow-md transition-all inline-flex items-center justify-center gap-2"
                  >
                    <span>{t("Buka Dashboard Saya", "Open My Dashboard")}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/assessments"
                    className="flutter-press min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-[#FFF5EB] hover:-translate-y-0.5 text-[#0C7388] font-bold text-sm shadow-sm transition-all inline-flex items-center justify-center gap-2"
                  >
                    <Target className="h-4 w-4 text-[#0C7388]" />
                    <span>{t("Buka Asesmen Minat", "Open Interest Assessments")}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="group flutter-press min-h-[48px] px-7 py-3 rounded-full bg-[#C84D00] hover:bg-[#AE4200] hover:-translate-y-0.5 text-white font-extrabold text-sm ring-2 ring-[#FF9E44]/45 shadow-md transition-all inline-flex items-center justify-center gap-2"
                  >
                    <span>{t("Mulai Gratis Sekarang", "Get Started Free")}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href={guardProtectedHref("/assessments", isAuthenticated)}
                    className="flutter-press min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-[#FFF5EB] hover:-translate-y-0.5 text-[#0C7388] font-extrabold text-sm ring-4 ring-white/20 shadow-sm transition-all inline-flex items-center justify-center gap-2"
                    title={t("Masuk terlebih dahulu untuk memulai asesmen", "Sign in required to start assessments")}
                  >
                    <Lock className="h-3.5 w-3.5 text-[#C84D00]" />
                    <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                  </Link>
                  <Link
                    href="/login"
                    className="flutter-press min-h-[48px] px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 hover:-translate-y-0.5 text-white font-bold text-sm border border-white/40 transition-all inline-flex items-center justify-center"
                  >
                    <span>{t("Masuk Akun", "Sign In")}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Hero Showcase Band (Qwyse 80px Grid + Ruangguru Floating White Metric Dock) */}
        <div className="qwyse-showcase-grid relative pb-12 sm:pb-16 overflow-x-clip">
          {/* Crisp geometric accent squares matching Qwyse Hero Showcase in Ruangguru tones */}
          <div className="hidden md:block absolute top-20 left-12 pointer-events-none" aria-hidden="true">
            <Reveal variant="slide-left" delayMs={120}>
              <div className="w-20 h-20 bg-[#9BD7F5]/55 rounded-lg" />
            </Reveal>
          </div>
          <div className="hidden md:block absolute bottom-6 right-12 pointer-events-none" aria-hidden="true">
            <Reveal variant="slide-right" delayMs={200}>
              <div className="w-24 h-24 bg-[#FFE1C2]/65 rounded-lg" />
            </Reveal>
          </div>

          <div className="relative max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Floating White Quick-Stats Dock bridging the Ruangguru hero gradient */}
            <div className="-mt-9 sm:-mt-10 rounded-[22px] bg-white border border-[#CBE7F5] shadow-md p-4 sm:p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0C788E] mb-3 text-center">
                {t("Didukung Basis Data Referensi Karier Terstandar", "Backed by Verified Career Reference Data")}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
                <Reveal variant="zoom-reveal" delayMs={0}>
                  <div className="group rounded-xl border border-[#D9E8F2] bg-[#F4FAFD] hover:border-[#0C788E] hover:bg-white px-4 py-3 transition-colors">
                    <div className="flex items-center justify-between text-[#556277] text-[11px] font-semibold">
                      <span>{t("Okupasi", "Occupations")}</span>
                      <Database className="h-3.5 w-3.5 text-[#0C788E] transition-transform group-hover:scale-110" />
                    </div>
                    <div className="text-lg font-extrabold text-[#1F2633] mt-0.5">
                      <AnimatedCounter value={stats.occupationsCount} suffix="+" /> {t("Profesi", "Roles")}
                    </div>
                  </div>
                </Reveal>
                <Reveal variant="zoom-reveal" delayMs={70}>
                  <div className="group rounded-xl border border-[#D9E8F2] bg-[#F4F7FF] hover:border-[#1471D4] hover:bg-white px-4 py-3 transition-colors">
                    <div className="flex items-center justify-between text-[#556277] text-[11px] font-semibold">
                      <span>{t("Kompetensi", "Competencies")}</span>
                      <Workflow className="h-3.5 w-3.5 text-[#1471D4] transition-transform group-hover:scale-110" />
                    </div>
                    <div className="text-lg font-extrabold text-[#1F2633] mt-0.5">
                      <AnimatedCounter value={stats.competenciesCount} suffix="+" /> {t("Standar", "Skills")}
                    </div>
                  </div>
                </Reveal>
                <Reveal variant="zoom-reveal" delayMs={140}>
                  <div className="group rounded-xl border border-[#D9E8F2] bg-[#FFF8F0] hover:border-[#C84D00] hover:bg-white px-4 py-3 transition-colors">
                    <div className="flex items-center justify-between text-[#556277] text-[11px] font-semibold">
                      <span>{t("Asesmen", "Assessments")}</span>
                      <Target className="h-3.5 w-3.5 text-[#C84D00] transition-transform group-hover:scale-110" />
                    </div>
                    <div className="text-lg font-extrabold text-[#1F2633] mt-0.5">
                      <AnimatedCounter value={stats.assessmentsCount} suffix="+" /> {t("Instrumen", "Suites")}
                    </div>
                  </div>
                </Reveal>
                <Reveal variant="zoom-reveal" delayMs={210}>
                  <div className="group rounded-xl border border-[#D9E8F2] bg-[#EFFAF6] hover:border-[#0B6E5C] hover:bg-white px-4 py-3 transition-colors">
                    <div className="flex items-center justify-between text-[#556277] text-[11px] font-semibold">
                      <span>{t("Peluang", "Opportunities")}</span>
                      <GraduationCap className="h-3.5 w-3.5 text-[#0B6E5C] transition-transform group-hover:scale-110" />
                    </div>
                    <div className="text-lg font-extrabold text-[#1F2633] mt-0.5">
                      <AnimatedCounter value={stats.opportunitiesCount} suffix="+" /> {t("Program", "Openings")}
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>

            <Reveal variant="perspective-lift" durationMs={650}>
              <div className="group rounded-[18px] bg-white/75 border border-[#9BD7F5] p-2.5 sm:p-4 shadow-sm">
                <div className="rounded-[12px] bg-white border border-[#D9E8F2] overflow-hidden">
                  <div className="border-b border-[#D9E8F2] bg-[#F4FAFD] px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 font-bold text-[#1F2633]">
                      <Image
                        src="/compass_3d_emblem.png"
                        alt="CareerPath Compass"
                        width={22}
                        height={22}
                        className="rounded object-contain transition-transform duration-500 group-hover:rotate-45"
                      />
                      <span>ASSESS · MAP · DEVELOP · PROVE · MATCH</span>
                    </div>
                    <Link
                      href="/architecture"
                      className="inline-flex items-center gap-1 font-bold text-[#0C788E] hover:underline shrink-0"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>{t("Arsitektur Sistem", "System Architecture")}</span>
                    </Link>
                  </div>

                  <div className="relative aspect-[16/9] w-full bg-[#EDF6FB] overflow-hidden">
                    <Image
                      src="/hero_editorial_overhead.jpg"
                      alt={t(
                        "Siswa dan mahasiswa merencanakan perjalanan karier bersama CareerPath",
                        "Students and learners planning their career journey with CareerPath"
                      )}
                      fill
                      priority
                      sizes="(max-width: 1040px) 100vw, 1040px"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#082442]/92 via-[#0E3668]/65 to-transparent p-4 sm:p-6 text-white">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7DF0E6]">
                            {t("Alur Pembinaan Karier Lintas Jenjang", "Cross-Stage Progression Pipeline")}
                          </div>
                          <p className="text-sm sm:text-base font-bold mt-0.5">
                            {t(
                              "Dari eksplorasi minat di sekolah hingga Skill Passport tervalidasi untuk masuk dunia kerja.",
                              "From school interest discovery to mentor-validated Skill Passports for employment readiness."
                            )}
                          </p>
                        </div>
                        <Link
                          href="/#career-journey"
                          className="shrink-0 inline-flex items-center justify-center rounded-full bg-[#C84D00] hover:bg-[#AE4200] px-4 py-2 text-xs font-extrabold text-white transition-colors"
                        >
                          {t("Tahap L1-L4", "Stages L1-L4")}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. RUANGGURU WARM AMBER-CREAM CALLOUT BAND */}
      <section className="bg-[#FFF7E6] border-b border-[#FAD1A7] py-12 sm:py-16">
        <Reveal variant="clip-up" durationMs={600}>
          <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#B84600]">
              {t("Prinsip Inti Career Maturity", "Core Career Maturity Principle")}
            </div>
            <p className="text-xl sm:text-3xl font-medium text-[#1F2633] leading-snug tracking-tight">
              {t("Kematangan karier tidak diukur dari usia semata, melainkan lewat ", "Career maturity is never measured by age alone, but through ")}
              <UnderlineSweep delayMs={120} lineClass="bg-[#0C788E]" textClass="text-[#0C788E]">
                {t("hasil asesmen minat", "validated assessments")}
              </UnderlineSweep>
              {t(", kejelasan ", ", clear ")}
              <UnderlineSweep delayMs={280} lineClass="bg-[#1471D4]" textClass="text-[#1471D4]">
                {t("rencana aksi IDP", "IDP action plans")}
              </UnderlineSweep>
              {t(", dan ", ", and ")}
              <UnderlineSweep delayMs={440} lineClass="bg-[#C84D00]" textClass="text-[#C84D00]">
                {t("bukti portofolio tervalidasi mentor", "mentor-verified portfolio proof")}
              </UnderlineSweep>.
            </p>
          </div>
        </Reveal>
      </section>

      {/* 3. ABOUT CAREERPATH ASYMMETRIC SPLIT (Ruangguru Ice-Aqua Tint) */}
      <section id="about" className="bg-[#F4F9FC] py-14 sm:py-20 scroll-mt-16 overflow-x-clip">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="slide-left" durationMs={620} className="lg:col-span-5">
              <div className="group qwyse-flat-card p-3 space-y-3">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[16px] bg-[#EDF6FB]">
                  <Image
                    src="/students_collaborating_floor.jpg"
                    alt={t(
                      "Siswa dan mahasiswa berkolaborasi membangun portofolio kompetensi",
                      "Students collaborating to develop competency portfolios"
                    )}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-2 pb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1F2633]">
                    {t("Ekosistem Bimbingan Nasional", "National Guidance System")}
                  </span>
                  <span className="rounded-full bg-[#DCF3FA] text-[#0C788E] px-2.5 py-0.5 font-bold">L1-L4</span>
                </div>
              </div>
            </Reveal>

            <Reveal variant="slide-right" delayMs={90} durationMs={620} className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#9BD7F5] bg-[#DCF3FA] px-3.5 py-1 text-xs font-bold text-[#0C788E]">
                <Compass className="h-3.5 w-3.5" />
                <span>{t("Tentang CareerPath", "About CareerPath")}</span>
              </span>

              <h2 className="text-2xl sm:text-4xl font-bold text-[#1F2633] tracking-tight leading-tight">
                {t(
                  "Menghubungkan Potensi Pendidikan dengan Kesiapan Karier Nyata",
                  "Bridging Academic Potential with Verified Career Readiness"
                )}
              </h2>

              <p className="text-sm sm:text-base text-[#556277] leading-relaxed">
                {t(
                  "Banyak pelajar memiliki potensi kuat namun kesulitan menerjemahkan minat menjadi rencana pengembangan kompetensi yang terukur. CareerPath menyatukan asesmen psikometri, pemetaan profesi, IDP, portofolio bukti, dan pendampingan AI + mentor manusia.",
                  "Students often have strong potential yet struggle to translate interests into structured competency growth. CareerPath connects psychometric testing, occupation mapping, IDPs, evidence portfolios, and AI + human mentorship."
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {valuePillars.map((item, idx) => {
                  const Icon = item.icon;
                  const iconPalette = [
                    "bg-[#DCF3FA] text-[#0C788E]",
                    "bg-[#E8F0FE] text-[#1471D4]",
                    "bg-[#FFF1E3] text-[#C84D00]",
                    "bg-[#E2F6F1] text-[#0B6E5C]",
                  ][idx % 4];
                  return (
                    <Reveal key={item.title} variant="zoom-reveal" delayMs={idx * 75}>
                      <div className="group h-full rounded-2xl border border-[#D9E8F2] bg-white p-4 space-y-2 hover:-translate-y-0.5 hover:border-[#0C788E] transition-all">
                        <div className="flex items-center gap-2.5">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 transition-transform group-hover:scale-110 ${iconPalette}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <h3 className="text-sm font-bold text-[#1F2633]">{item.title}</h3>
                        </div>
                        <p className="text-xs text-[#556277] leading-relaxed">{item.desc}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
