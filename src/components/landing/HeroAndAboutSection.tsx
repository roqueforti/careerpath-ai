"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Lock } from "lucide-react";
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

  const platformMetrics = [
    {
      value: `${stats.occupationsCount}+`,
      label: t("Okupasi O*NET & KBJI", "O*NET & KBJI Occupations"),
    },
    {
      value: `${stats.competenciesCount}+`,
      label: t("Standar Kompetensi", "Competency Standards"),
    },
    {
      value: `${stats.assessmentsCount}+`,
      label: t("Instrumen Asesmen", "Assessment Suites"),
    },
    {
      value: `${stats.opportunitiesCount}+`,
      label: t("Peluang Magang & Beasiswa", "Active Opportunities"),
    },
  ];

  const corePrinciples = [
    {
      num: "01",
      title: t("Lintas Jenjang L1-L4", "Cross-Stage Track L1-L4"),
      desc: t(
        "Menyambungkan rekam jejak pelajar SMP/MTs, SMA/SMK/MA, mahasiswa, hingga tingkat akhir dalam satu profil.",
        "Connects student records from junior high through final-year university in one continuous profile."
      ),
    },
    {
      num: "02",
      title: t("Taksonomi O*NET & KBJI", "O*NET & KBJI Taxonomy"),
      desc: t(
        "Skor minat Holland RIASEC dan celah keahlian dihitung deterministik terhadap standar profesi baku.",
        "Holland RIASEC interest scores and skill gaps are calculated against standardized occupational data."
      ),
    },
    {
      num: "03",
      title: t("Berbasis Bukti Karya", "Verified Work Evidence"),
      desc: t(
        "Kematangan karier diukur lewat asesmen tuntas, milestone IDP, dan portofolio di Skill Passport.",
        "Career maturity advances through completed assessments, IDP milestones, and Skill Passport artifacts."
      ),
    },
    {
      num: "04",
      title: t("Validasi Mentor Manusia", "Human Mentor Oversight"),
      desc: t(
        "AI memberi refleksi cepat berbasis profil, sedangkan guru BK, dosen, dan praktisi memvalidasi hasilnya.",
        "AI assists daily reflection from profile data while counselors, lecturers, and practitioners verify outcomes."
      ),
    },
  ];

  return (
    <>
      {/* 1. ASYMMETRIC RUANGGURU COBALT-TO-TEAL HERO */}
      <section id="home" className="bg-white scroll-mt-16">
        <div className="ruangguru-hero-bg text-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-16 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 animate-heroSettle">
                <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-white">
                  {t(
                    "Petakan minat, tutup celah keahlian, dan siapkan karier terukur.",
                    "Map your interests, close skill gaps, and prepare a measurable career."
                  )}
                </h1>

                <p className="text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed">
                  {t(
                    "Satu alur bimbingan karier untuk siswa hingga mahasiswa akhir: asesmen Holland RIASEC, peta profesi O*NET & KBJI, rencana aksi IDP, Skill Passport, dan pendampingan mentor.",
                    "One structured guidance workflow for school and university learners: Holland RIASEC testing, O*NET & KBJI mapping, IDP action plans, Skill Passports, and human mentoring."
                  )}
                </p>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C94D00] hover:bg-[#AE4200] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                      >
                        {t("Buka Dashboard Saya", "Open My Dashboard")}
                      </Link>
                      <Link
                        href="/assessments"
                        className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white hover:bg-[#F5F9FC] text-[#085A6E] font-bold text-sm transition-colors inline-flex items-center justify-center"
                      >
                        {t("Asesmen Minat", "Interest Assessments")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C94D00] hover:bg-[#AE4200] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                      >
                        {t("Buat Akun Gratis", "Create Free Account")}
                      </Link>
                      <Link
                        href={guardProtectedHref("/assessments", isAuthenticated)}
                        className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white hover:bg-[#F5F9FC] text-[#085A6E] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <Lock className="h-3.5 w-3.5 text-[#C94D00]" />
                        <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                      </Link>
                      <Link
                        href="/login"
                        className="min-h-[46px] px-4 py-3 text-white hover:text-[#FFE07D] font-semibold text-sm transition-colors inline-flex items-center justify-center underline underline-offset-4"
                      >
                        {t("Masuk Akun", "Sign In")}
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#09596D]">
                  <Image
                    src="/hero_editorial_overhead.jpg"
                    alt={t(
                      "Siswa dan mahasiswa merencanakan arah karier bersama CareerPath",
                      "Students planning their career pathway with CareerPath"
                    )}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#082442]/90 via-[#082442]/50 to-transparent p-4 sm:p-5 flex items-end justify-between gap-3">
                    <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                      {t(
                        "Alur 5 tahap: Assess, Map, Develop, Prove, hingga Match.",
                        "5-stage workflow: Assess, Map, Develop, Prove, and Match."
                      )}
                    </p>
                    <Link
                      href="/architecture"
                      className="shrink-0 text-xs font-bold text-[#FFF3C4] hover:text-white hover:underline whitespace-nowrap"
                    >
                      {t("Arsitektur", "Architecture")}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating White Quick-Data Bridge Strip (Zero Nested Sub-Cards) */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 pb-12">
          <div className="rounded-2xl bg-white border border-[#D8E4EE] shadow-md grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5EEF5]">
            {platformMetrics.map((metric) => (
              <div key={metric.label} className="px-5 py-4 sm:px-6 sm:py-5">
                <div className="text-xl sm:text-2xl font-extrabold text-[#0C7790] tabular-nums">
                  {metric.value}
                </div>
                <div className="text-xs font-medium text-[#4A5568] mt-0.5">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. WARM RUANGGURU CREAM PRINCIPLE STATEMENT */}
      <section className="bg-[#FFF7E6] border-y border-[#F3D7B0] py-10 sm:py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-2">
            <h2 className="text-xl sm:text-3xl font-bold text-[#182230] tracking-tight leading-snug">
              {t(
                "Kematangan karier tidak ditentukan oleh usia semata, melainkan bukti progres pada asesmen, rencana IDP, dan portofolio tervalidasi.",
                "Career maturity is not defined by age alone, but by verified evidence across assessments, IDP execution, and mentor-reviewed portfolios."
              )}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#4A5568]">
              {t(
                "Jenjang pendidikan menentukan titik awal (EXPLORE, PLAN, DEVELOP, TRANSITION), sementara level L1 sampai L4 bergerak berdasarkan capaian nyata.",
                "Education stage sets your starting track (EXPLORE, PLAN, DEVELOP, TRANSITION), while L1 to L4 advance strictly from completed records."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 3. ABOUT SPLIT — OPEN TYPOGRAPHY, NO BOXED CARDS */}
      <section id="about" className="bg-white py-14 sm:py-18 scroll-mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F5F9FC]">
                <Image
                  src="/students_collaborating_floor.jpg"
                  alt={t(
                    "Pelajar berkolaborasi menyusun portofolio kompetensi",
                    "Students collaborating to document competency portfolios"
                  )}
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-4xl font-bold text-[#182230] tracking-tight leading-tight">
                  {t(
                    "Menjembatani minat belajar menjadi kesiapan kerja yang bisa dibuktikan.",
                    "Turning study interests into verifiable work readiness."
                  )}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5568] leading-relaxed">
                  {t(
                    "Banyak siswa dan mahasiswa memiliki potensi kuat tetapi belum memiliki peta profesi yang jelas. CareerPath menggabungkan psikometri, referensi profesi resmi, rencana aksi terstruktur, dan validasi mentor dalam satu jalur.",
                    "Many learners have strong potential without a structured career roadmap. CareerPath connects psychometric testing, standard occupation data, structured action plans, and mentor review in one pipeline."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-2">
                {corePrinciples.map((item) => (
                  <div key={item.num} className="border-t border-[#D8E4EE] pt-4 space-y-1.5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs font-extrabold text-[#0C7790] tabular-nums">{item.num}</span>
                      <h3 className="text-sm font-bold text-[#182230]">{item.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
