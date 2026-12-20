"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Award, Compass, FileCheck, Lock, Target, Users } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicPlatformStats } from "@/lib/services/public-content.service";
import {
  HeroCompassWaveMotif,
  StatementQuoteMotif,
} from "@/components/landing/CareerMotifs";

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
      icon: Compass,
      title: t("Lintas Jenjang L1-L4", "Cross-Stage Track L1-L4"),
      desc: t(
        "Menyambungkan rekam jejak pelajar SMP/MTs, SMA/SMK/MA, mahasiswa, hingga tingkat akhir dalam satu profil.",
        "Connects student records from junior high through final-year university in one continuous profile."
      ),
    },
    {
      num: "02",
      icon: Target,
      title: t("Taksonomi O*NET & KBJI", "O*NET & KBJI Taxonomy"),
      desc: t(
        "Skor minat Holland RIASEC dan celah keahlian dihitung deterministik terhadap standar profesi baku.",
        "Holland RIASEC interest scores and skill gaps are calculated against standardized occupational data."
      ),
    },
    {
      num: "03",
      icon: FileCheck,
      title: t("Berbasis Bukti Karya", "Verified Work Evidence"),
      desc: t(
        "Kematangan karier diukur lewat asesmen tuntas, milestone IDP, dan portofolio di Skill Passport.",
        "Career maturity advances through completed assessments, IDP milestones, and Skill Passport artifacts."
      ),
    },
    {
      num: "04",
      icon: Users,
      title: t("Validasi Mentor Manusia", "Human Mentor Oversight"),
      desc: t(
        "AI memberi refleksi cepat berbasis profil, sedangkan guru BK, dosen, dan praktisi memvalidasi hasilnya.",
        "AI assists daily reflection from profile data while counselors, lecturers, and practitioners verify outcomes."
      ),
    },
  ];

  return (
    <>
      <section id="home" className="bg-white scroll-mt-16 overflow-hidden">
        <div className="relative overflow-hidden ruangguru-hero-bg text-white">
          <HeroCompassWaveMotif />
          <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 animate-heroSettle">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/25 px-3.5 py-1.5 text-xs font-bold text-[#FEF3C7]">
                  <Award className="h-3.5 w-3.5 text-[#FEF3C7]" aria-hidden="true" />
                  <span>{t("Platform Karier Lintas Jenjang · L1 sampai L4", "Cross-Stage Career Platform · L1 to L4")}</span>
                </div>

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
                        className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                      >
                        {t("Buka Dashboard Saya", "Open My Dashboard")}
                      </Link>
                      <Link
                        href="/assessments"
                        className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white hover:bg-[#F8FAFC] text-[#1E40AF] font-bold text-sm transition-colors inline-flex items-center justify-center"
                      >
                        {t("Asesmen Minat", "Interest Assessments")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                      >
                        {t("Buat Akun Gratis", "Create Free Account")}
                      </Link>
                      <Link
                        href={guardProtectedHref("/assessments", isAuthenticated)}
                        className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white hover:bg-[#F8FAFC] text-[#1E40AF] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <Lock className="h-3.5 w-3.5 text-[#C2410C]" />
                        <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                      </Link>
                      <Link
                        href="/login"
                        className="min-h-[46px] px-4 py-3 text-white hover:text-[#FEF3C7] font-semibold text-sm transition-colors inline-flex items-center justify-center underline underline-offset-4"
                      >
                        {t("Masuk Akun", "Sign In")}
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-white/25 bg-[#1E3A8A] shadow-xl">
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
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
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 pb-12">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-md grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
            {platformMetrics.map((metric) => (
              <div key={metric.label} className="px-5 py-4 sm:px-6 sm:py-5">
                <div className="text-xl sm:text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
                  {metric.value}
                </div>
                <div className="text-xs font-medium text-[#475569] mt-0.5">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#FFFBEB] border-y border-[#FDE68A] py-10 sm:py-12">
        <StatementQuoteMotif />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-2 border-l-4 border-[#C2410C] pl-5">
            <h2 className="text-xl sm:text-3xl font-bold text-[#0F172A] tracking-tight leading-snug">
              {t(
                "Kematangan karier tidak ditentukan oleh usia semata, melainkan bukti progres pada asesmen, rencana IDP, dan portofolio tervalidasi.",
                "Career maturity is not defined by age alone, but by verified evidence across assessments, IDP execution, and mentor-reviewed portfolios."
              )}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#475569]">
              {t(
                "Jenjang pendidikan menentukan titik awal (EXPLORE, PLAN, DEVELOP, TRANSITION), sementara level L1 sampai L4 bergerak berdasarkan capaian nyata.",
                "Education stage sets your starting track (EXPLORE, PLAN, DEVELOP, TRANSITION), while L1 to L4 advance strictly from completed records."
              )}
            </p>
          </div>
        </div>
      </section>

      <section id="about" className="bg-white py-14 sm:py-18 scroll-mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E40AF]">
                    {t("Jalur Lintas Jenjang", "Cross-Stage Progression")}
                  </span>
                  <span className="rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-[11px] font-bold text-[#047857]">
                    ASSESS → MATCH
                  </span>
                </div>
                <div className="divide-y divide-[#E2E8F0] rounded-xl bg-white border border-[#E2E8F0]">
                  {[
                    { edu: "SMP / MTs", stage: "EXPLORE", maturity: "L1", note: t("Kenali minat RIASEC awal", "Early RIASEC discovery") },
                    { edu: "SMA / SMK / MA", stage: "PLAN", maturity: "L2", note: t("Petakan jurusan & target profesi", "Map majors & career tracks") },
                    { edu: t("Mahasiswa", "University Student"), stage: "DEVELOP", maturity: "L3", note: t("Tutup celah skill lewat IDP", "Close skill gaps via IDP") },
                    { edu: t("Mahasiswa Akhir", "Final Year"), stage: "TRANSITION", maturity: "L4", note: t("Validasi Skill Passport & Match", "Verify Passport & Match") },
                  ].map((row) => (
                    <div key={row.stage} className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0F172A]">{row.edu}</div>
                        <div className="text-[11px] text-[#475569] truncate">{row.note}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-md bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 text-[10px] font-extrabold text-[#1D4ED8]">
                          {row.stage}
                        </span>
                        <span className="rounded-md bg-[#FEF3C7] border border-[#FDE68A] px-1.5 py-0.5 text-[10px] font-extrabold text-[#92400E] tabular-nums">
                          {row.maturity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#475569] pt-0.5">
                  <span>{t("Rekam jejak tersimpan di profil tunggal", "Stored in one unified learner profile")}</span>
                  <Link href="/architecture" className="font-bold text-[#1D4ED8] hover:underline">
                    {t("Arsitektur", "Architecture")}
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-4xl font-bold text-[#0F172A] tracking-tight leading-tight">
                  {t(
                    "Menjembatani minat belajar menjadi kesiapan kerja yang bisa dibuktikan.",
                    "Turning study interests into verifiable work readiness."
                  )}
                </h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {t(
                    "Banyak siswa dan mahasiswa memiliki potensi kuat tetapi belum memiliki peta profesi yang jelas. CareerPath menggabungkan psikometri, referensi profesi resmi, rencana aksi terstruktur, dan validasi mentor dalam satu jalur.",
                    "Many learners have strong potential without a structured career roadmap. CareerPath connects psychometric testing, standard occupation data, structured action plans, and mentor review in one pipeline."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-2">
                {corePrinciples.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.num} className="border-t border-[#E2E8F0] pt-4 space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF]">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-extrabold text-[#1D4ED8] tabular-nums">{item.num}</span>
                        <h3 className="text-sm font-bold text-[#0F172A]">{item.title}</h3>
                      </div>
                      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{item.desc}</p>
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
