"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicPlatformStats } from "@/lib/services/public-content.service";
import {
  AboutLedgerGridMotif,
  HeroCompassWaveMotif,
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
      label: t("Okupasi terstandar O*NET dan KBJI", "Standardized O*NET and KBJI occupations"),
    },
    {
      value: `${stats.competenciesCount}+`,
      label: t("Standar unit kompetensi industri", "Industry competency units"),
    },
    {
      value: `${stats.assessmentsCount}+`,
      label: t("Instrumen asesmen psikometri", "Psychometric assessment suites"),
    },
    {
      value: `${stats.opportunitiesCount}+`,
      label: t("Peluang magang, beasiswa, dan kerja", "Active internships and scholarships"),
    },
  ];

  const principles = [
    {
      title: t("Rekam jejak lintas jenjang", "Continuous cross-stage record"),
      desc: t(
        "Profil siswa SMP/MTs, SMA/SMK/MA, mahasiswa, hingga tingkat akhir tersambung tanpa mengulang dari nol.",
        "Student progress from junior high through final-year university stays unified in a single longitudinal record."
      ),
    },
    {
      title: t("Skoring deterministik yang bisa diaudit", "Auditable deterministic scoring"),
      desc: t(
        "Kesesuaian karier dihitung dari kemiripan vektor RIASEC (40%), kecakapan (30%), akademik (20%), dan bukti pengalaman (10%).",
        "Career fit weights RIASEC similarity (40%), skill coverage (30%), academic fit (20%), and evidence (10%)."
      ),
    },
    {
      title: t("Kematangan karier berbasis bukti", "Evidence-driven career maturity"),
      desc: t(
        "Kenaikan L1 sampai L4 hanya terbuka saat asesmen, rencana IDP, dan portofolio di Skill Passport benar-benar diselesaikan.",
        "Levels L1 through L4 advance strictly from completed assessments, IDP progress, and verified artifacts."
      ),
    },
    {
      title: t("Validasi akhir oleh pembimbing", "Verified by human advisors"),
      desc: t(
        "AI memberi refleksi cepat berbasis profil privat, sementara guru BK, dosen, dan praktisi mengesahkan bukti karya.",
        "AI summarizes private profile context while counselors, lecturers, and industry mentors verify submitted evidence."
      ),
    },
  ];

  return (
    <>
      <section id="home" className="relative overflow-hidden bg-white scroll-mt-16 border-b border-[#E5E8EF]">
        <HeroCompassWaveMotif />

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-3 py-1 text-xs font-semibold text-[#92400E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" aria-hidden="true" />
                <span>{t("Jalur Kematangan L1 sampai L4", "Career Maturity L1 to L4")}</span>
              </div>

              <h1 className="text-3xl sm:text-[2.75rem] lg:text-[3.125rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#0F172A]">
                {t(
                  "Petakan minat menjadi bukti kompetensi siap kerja",
                  "Turn study interests into verifiable work readiness"
                )}
              </h1>

              <p className="text-base text-[#334155] leading-[1.6] max-w-[34rem]">
                {t(
                  "Satu alur bimbingan karier berbasis data untuk pelajar dan mahasiswa: asesmen Holland RIASEC, katalog profesi O*NET dan KBJI, rencana IDP, Skill Passport, serta tinjauan mentor.",
                  "One structured guidance workspace connecting Holland RIASEC assessments, O*NET and KBJI occupations, IDP execution, Skill Passports, and human mentor validation."
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="h-11 px-5 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-xs"
                    >
                      <span>{t("Buka dashboard saya", "Open my dashboard")}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/assessments"
                      className="h-11 px-4 rounded-[8px] border border-[#115E3F]/25 bg-[#ECF5F0] hover:bg-[#DDEEE5] text-sm font-semibold text-[#0E4D34] inline-flex items-center"
                    >
                      {t("Lihat asesmen", "Browse assessments")}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="h-11 px-5 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold inline-flex items-center shadow-xs"
                    >
                      {t("Buat akun gratis", "Create free account")}
                    </Link>
                    <Link
                      href={guardProtectedHref("/assessments", isAuthenticated)}
                      className="h-11 px-4 rounded-[8px] border border-[#115E3F]/25 bg-[#ECF5F0] hover:bg-[#DDEEE5] text-sm font-semibold text-[#0E4D34] inline-flex items-center gap-1.5"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#115E3F]" strokeWidth={1.75} aria-hidden="true" />
                      <span>{t("Asesmen minat", "Interest assessments")}</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#ECF5F0] border border-[#A7F3D0] p-2.5 sm:p-3.5 shadow-[0_14px_34px_rgba(11,70,46,0.12)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/careerpath-hero-loop.gif"
                  alt={t(
                    "Animasi alur perjalanan kematangan karier CareerPath dari L1 hingga L4 serta kecocokan RIASEC dan Skill Passport",
                    "Looping animation of CareerPath L1 to L4 maturity workflow, RIASEC vector scoring, and Skill Passport verification"
                  )}
                  width={1000}
                  height={670}
                  className="w-full h-auto block rounded-xl border border-[#CBD5E1] bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 bg-[#0B462E] text-white border-t border-[#115E3F]">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#115E3F]">
              {platformMetrics.map((metric) => (
                <div key={metric.label} className="py-5 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                  <div className="text-2xl sm:text-[1.75rem] font-semibold text-[#FEF3C7] tabular-nums">
                    {metric.value}
                  </div>
                  <div className="text-xs text-[#D1FAE5] mt-1">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <AboutLedgerGridMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3 border-l-4 border-[#C2410C] pl-4">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight leading-snug">
                {t(
                  "Kematangan karier diukur dari bukti, bukan usia semata",
                  "Readiness measured from completed work, not age"
                )}
              </h2>
              <p className="text-sm text-[#334155] leading-relaxed">
                {t(
                  "Setiap asesmen, rencana aksi IDP, dan portofolio tersimpan pada profil tunggal sehingga perpindahan dari bangku sekolah ke kuliah dan dunia kerja tetap terjaga.",
                  "Assessments, IDP milestones, and verified portfolios live in one record so transition across school and university stays coherent."
                )}
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {principles.map((item) => (
                <div key={item.title} className="border-t border-[#E5E8EF] pt-4 space-y-1.5">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
