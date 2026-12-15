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
      {/* 1. QWYSE-STYLE CENTERED HERO & ARCHITECTURAL GRID SHOWCASE BAND */}
      <section id="home" className="bg-white border-b border-[#E4E7EC] scroll-mt-16">
        {/* Top Centered Copy & CTA Container (max-w-[1040px]) */}
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-10 text-center space-y-6">
          <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.035em] text-[#24262D] leading-[1.12] max-w-4xl mx-auto">
            {t(
              "Temukan Potensi, Kembangkan Kompetensi, dan Siapkan ",
              "Discover Your Potential, Build Competencies, and Prepare Your "
            )}
            <span className="text-[#0F7680]">
              {t("Karier Masa Depanmu", "Future Career")}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[#5E677B] max-w-2xl mx-auto leading-relaxed">
            {t(
              "Platform bimbingan karier terpadu untuk siswa SMP/MTs, SMA/SMK/MA, mahasiswa, dan mahasiswa akhir berbasis asesmen RIASEC, katalog O*NET & KBJI, IDP, Skill Passport, serta AI & human mentoring.",
              "Integrated career guidance for secondary and university learners uniting RIASEC assessments, O*NET & KBJI mapping, IDPs, validated Skill Passports, and AI + human mentoring."
            )}
          </p>

          {/* Trust Highlights matching Qwyse 3-item inline strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-[#2C313A]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#0F7680]" />
              {t("Gratis untuk Siswa & Mahasiswa", "Free for Students")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#0F7680]" />
              {t("Skoring RIASEC Deterministik", "Deterministic RIASEC Scoring")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#0F7680]" />
              {t("Privasi & Akses Terjaga", "Privacy Protected by Default")}
            </span>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="min-h-[46px] px-7 py-3 rounded-[8px] bg-[#0F7680] hover:bg-[#0C6068] text-white font-bold text-sm shadow-xs transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>{t("Buka Dashboard Saya", "Open My Dashboard")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/assessments"
                  className="min-h-[46px] px-6 py-3 rounded-[8px] bg-white hover:bg-[#F2F5FA] text-[#24262D] font-semibold text-sm border border-[#CFD3DB] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Target className="h-4 w-4 text-[#0F7680]" />
                  <span>{t("Buka Asesmen Minat", "Open Interest Assessments")}</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="min-h-[46px] px-7 py-3 rounded-[8px] bg-[#0F7680] hover:bg-[#0C6068] text-white font-bold text-sm shadow-xs transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>{t("Mulai Gratis Sekarang", "Get Started Free")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={guardProtectedHref("/assessments", isAuthenticated)}
                  className="min-h-[46px] px-6 py-3 rounded-[8px] bg-[#F26D0F] hover:bg-[#DF620B] text-[#0A2540] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                  title={t("Masuk terlebih dahulu untuk memulai asesmen", "Sign in required to start assessments")}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                </Link>
                <Link
                  href="/login"
                  className="min-h-[46px] px-5 py-3 rounded-[8px] bg-white hover:bg-[#F2F5FA] text-[#2C313A] font-semibold text-sm border border-[#CFD3DB] transition-colors inline-flex items-center justify-center"
                >
                  <span>{t("Masuk Akun", "Sign In")}</span>
                </Link>
              </>
            )}
          </div>

          {/* Verifiable Live Platform Metric Strip */}
          <div className="pt-6 border-t border-[#E4E7EC]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5E677B] mb-4">
              {t("Didukung Basis Data Referensi Karier Terstandar", "Backed by Verified Career Reference Data")}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3">
                <div className="flex items-center justify-between text-[#5E677B] text-[11px] font-semibold">
                  <span>{t("Okupasi", "Occupations")}</span>
                  <Database className="h-3.5 w-3.5 text-[#0F7680]" />
                </div>
                <div className="text-lg font-bold text-[#24262D] mt-0.5">
                  {stats.occupationsCount}+ {t("Profesi", "Roles")}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3">
                <div className="flex items-center justify-between text-[#5E677B] text-[11px] font-semibold">
                  <span>{t("Kompetensi", "Competencies")}</span>
                  <Workflow className="h-3.5 w-3.5 text-[#0F7680]" />
                </div>
                <div className="text-lg font-bold text-[#24262D] mt-0.5">
                  {stats.competenciesCount}+ {t("Standar", "Skills")}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3">
                <div className="flex items-center justify-between text-[#5E677B] text-[11px] font-semibold">
                  <span>{t("Asesmen", "Assessments")}</span>
                  <Target className="h-3.5 w-3.5 text-[#0F7680]" />
                </div>
                <div className="text-lg font-bold text-[#24262D] mt-0.5">
                  {stats.assessmentsCount}+ {t("Instrumen", "Suites")}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3">
                <div className="flex items-center justify-between text-[#5E677B] text-[11px] font-semibold">
                  <span>{t("Peluang", "Opportunities")}</span>
                  <GraduationCap className="h-3.5 w-3.5 text-[#0F7680]" />
                </div>
                <div className="text-lg font-bold text-[#24262D] mt-0.5">
                  {stats.opportunitiesCount}+ {t("Program", "Openings")}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Showcase Band (Qwyse 80px architectural grid in Ruangguru Sky/Aqua) */}
        <div className="qwyse-showcase-grid relative border-t border-[#B0D8F9] py-10 sm:py-14 overflow-hidden">
          {/* Crisp geometric accent squares matching Qwyse Hero Showcase */}
          <div className="hidden md:block absolute top-6 left-12 w-20 h-20 bg-[#B0D8F9]/45 rounded-sm pointer-events-none" aria-hidden="true" />
          <div className="hidden md:block absolute bottom-6 right-12 w-24 h-24 bg-[#B0D8F9]/45 rounded-sm pointer-events-none" aria-hidden="true" />

          <div className="relative max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[14px] bg-white/60 border border-[#B0D8F9] p-2.5 sm:p-4">
              <div className="rounded-[10px] bg-white border border-[#E4E7EC] overflow-hidden">
                <div className="border-b border-[#E4E7EC] bg-[#F6F7F9] px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-bold text-[#24262D]">
                    <Image
                      src="/compass_3d_emblem.png"
                      alt="CareerPath Compass"
                      width={22}
                      height={22}
                      className="rounded object-contain"
                    />
                    <span>ASSESS · MAP · DEVELOP · PROVE · MATCH</span>
                  </div>
                  <Link
                    href="/architecture"
                    className="inline-flex items-center gap-1 font-semibold text-[#0F7680] hover:underline shrink-0"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>{t("Arsitektur Sistem", "System Architecture")}</span>
                  </Link>
                </div>

                <div className="relative aspect-[16/9] w-full bg-[#F2F5FA]">
                  <Image
                    src="/hero_editorial_overhead.jpg"
                    alt={t(
                      "Siswa dan mahasiswa merencanakan perjalanan karier bersama CareerPath",
                      "Students and learners planning their career journey with CareerPath"
                    )}
                    fill
                    priority
                    sizes="(max-width: 1040px) 100vw, 1040px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2540]/90 via-[#0A2540]/55 to-transparent p-4 sm:p-6 text-white">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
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
                        className="shrink-0 inline-flex items-center justify-center rounded-[8px] bg-[#F26D0F] hover:bg-[#DF620B] px-3.5 py-2 text-xs font-bold text-[#0A2540] transition-colors"
                      >
                        {t("Tahap L1-L4", "Stages L1-L4")}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QWYSE EDITORIAL CALLOUT BAND (Warm Cream Tint #FAF4E0 + #F9CBAB Border) */}
      <section className="bg-[#FAF4E0] border-b border-[#F9CBAB] py-12 sm:py-16">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[#C94E00]">
            {t("Prinsip Inti Career Maturity", "Core Career Maturity Principle")}
          </div>
          <p className="text-xl sm:text-3xl font-medium text-[#24262D] leading-snug tracking-tight">
            {t("Kematangan karier tidak diukur dari usia semata, melainkan lewat ", "Career maturity is never measured by age alone, but through ")}
            <span className="font-bold text-[#0F7680]">{t("hasil asesmen minat", "validated assessments")}</span>
            {t(", kejelasan ", ", clear ")}
            <span className="font-bold text-[#0F7680]">{t("rencana aksi IDP", "IDP action plans")}</span>
            {t(", dan ", ", and ")}
            <span className="font-bold text-[#0F7680]">{t("bukti portofolio tervalidasi mentor", "mentor-verified portfolio proof")}</span>.
          </p>
        </div>
      </section>

      {/* 3. ABOUT CAREERPATH ASYMMETRIC SPLIT */}
      <section id="about" className="bg-[#F6F7F9] py-14 sm:py-20 scroll-mt-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="qwyse-flat-card p-3 space-y-3">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[16px] bg-[#F2F5FA]">
                  <Image
                    src="/students_collaborating_floor.jpg"
                    alt={t(
                      "Siswa dan mahasiswa berkolaborasi membangun portofolio kompetensi",
                      "Students collaborating to develop competency portfolios"
                    )}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                  />
                </div>
                <div className="px-2 pb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#24262D]">
                    {t("Ekosistem Bimbingan Nasional", "National Guidance System")}
                  </span>
                  <span className="font-semibold text-[#0F7680]">L1-L4</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#B0D8F9] bg-[#E0EEFA] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
                <Compass className="h-3.5 w-3.5" />
                <span>{t("Tentang CareerPath", "About CareerPath")}</span>
              </span>

              <h2 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight leading-tight">
                {t(
                  "Menghubungkan Potensi Pendidikan dengan Kesiapan Karier Nyata",
                  "Bridging Academic Potential with Verified Career Readiness"
                )}
              </h2>

              <p className="text-sm sm:text-base text-[#5E677B] leading-relaxed">
                {t(
                  "Banyak pelajar memiliki potensi kuat namun kesulitan menerjemahkan minat menjadi rencana pengembangan kompetensi yang terukur. CareerPath menyatukan asesmen psikometri, pemetaan profesi, IDP, portofolio bukti, dan pendampingan AI + mentor manusia.",
                  "Students often have strong potential yet struggle to translate interests into structured competency growth. CareerPath connects psychometric testing, occupation mapping, IDPs, evidence portfolios, and AI + human mentorship."
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {valuePillars.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#E4E7EC] bg-white p-4 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-[#0F7680] shrink-0" />
                        <h3 className="text-sm font-bold text-[#24262D]">{item.title}</h3>
                      </div>
                      <p className="text-xs text-[#5E677B] leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
