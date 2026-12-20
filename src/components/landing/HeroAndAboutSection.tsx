"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicPlatformStats } from "@/lib/services/public-content.service";
import {
  AboutLedgerGridMotif,
  FiveStageCycleMotif,
  HeroCompassWaveMotif,
} from "@/components/landing/CareerMotifs";
import {
  CountUpMetric,
  WaveCurtainDivider,
  usePinnedScrollProgress,
} from "@/components/landing/ScrollChoreography";

export function HeroAndAboutSection({
  stats,
  isAuthenticated = false,
}: {
  stats: PublicPlatformStats;
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const orbitSectionRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const orbitProgress = usePinnedScrollProgress(orbitSectionRef, 0.72);
  const showcaseProgress = usePinnedScrollProgress(showcaseRef, 0.25);
  const [cardOffset, setCardOffset] = useState(0);

  const orbitNodes = [
    {
      code: "01",
      label: t("Asesmen RIASEC", "RIASEC Testing"),
      threshold: 0.1,
    },
    {
      code: "02",
      label: t("Peta O*NET & IDP", "O*NET & IDP"),
      threshold: 0.45,
    },
    {
      code: "03",
      label: t("Skill Passport & Match", "Passport & Match"),
      threshold: 0.78,
    },
  ];

  const moduleCards = [
    {
      step: "01 / ASSESS",
      title: t("Asesmen Minat & Potensi", "Interest & Competency Testing"),
      metric: t("6 Dimensi RIASEC", "6 RIASEC Axes"),
      desc: t(
        "Skoring psikometri deterministik di server dengan simpan draf dan riwayat pengerjaan.",
        "Server-validated psychometric scoring with persistent draft saves and attempt logs."
      ),
      href: "/assessments",
    },
    {
      step: "02 / MAP",
      title: t("Pemetaan Okupasi Baku", "Standard Occupation Mapping"),
      metric: `${stats.occupationsCount}+ O*NET`,
      desc: t(
        "Bandingkan kecocokan profesi dari skor minat (40%), skill (30%), akademik (20%), dan bukti (10%).",
        "Compare role alignment across interests (40%), skills (30%), academics (20%), and proof (10%)."
      ),
      href: "/career-map",
    },
    {
      step: "03 / DEVELOP",
      title: t("Rencana Aksi Individu", "Individual Development Plan"),
      metric: t("Analisis Celah Skill", "Skill-Gap Plan"),
      desc: t(
        "Susun milestone mingguan dan aktivitas pengisian celah kompetensi menuju target karier.",
        "Organize weekly activities and scheduled milestones to close verified skill gaps."
      ),
      href: "/development-plans",
    },
    {
      step: "04 / PROVE",
      title: t("Digital Skill Passport", "Digital Skill Passport"),
      metric: t("Validasi Mentor", "Mentor Verified"),
      desc: t(
        "Unggah bukti proyek dan sertifikat dengan proteksi MIME serta tinjauan pembimbing resmi.",
        "Submit protected project artifacts with MIME verification and authorized mentor review."
      ),
      href: "/portfolio",
    },
    {
      step: "05 / MATCH",
      title: t("Peluang Magang & Beasiswa", "Internships & Scholarships"),
      metric: `${stats.opportunitiesCount}+ Peluang`,
      desc: t(
        "Pencocokan transparan ke peluang industri berdasarkan bukti Skill Passport yang tervalidasi.",
        "Transparent opportunity ranking powered by validated Skill Passport competencies."
      ),
      href: "/opportunities",
    },
  ];

  const radius = 152;
  const circumference = 2 * Math.PI * radius;
  const activeOrbitArc = circumference * Math.min(1, Math.max(0.08, orbitProgress));
  const parallaxShift = Math.round(showcaseProgress * -28);

  return (
    <>
      {/* 1. Split Architectural Hero + Looping GIF Showcase */}
      <section id="home" className="relative overflow-hidden bg-white scroll-mt-16">
        <HeroCompassWaveMotif />

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-8 pb-10 sm:pt-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-3 py-1 text-xs font-semibold text-[#92400E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" aria-hidden="true" />
                <span>{t("Kematangan Karier L1 sampai L4", "Career Maturity L1 to L4")}</span>
              </div>

              <h1 className="text-3xl sm:text-[2.75rem] lg:text-[3.2rem] font-semibold tracking-[-0.025em] leading-[1.07] text-[#0F172A]">
                {t(
                  "Membawa kesiapan karier lebih dekat ke bukti nyata",
                  "Bringing career readiness closer to verified evidence"
                )}
              </h1>

              <p className="text-base text-[#334155] leading-[1.6] max-w-[34rem]">
                {t(
                  "Satu alur bimbingan terstruktur untuk pelajar dan mahasiswa: asesmen Holland RIASEC, katalog profesi O*NET dan KBJI, rencana IDP, Skill Passport, serta tinjauan mentor.",
                  "One structured guidance loop connecting Holland RIASEC assessments, O*NET and KBJI occupations, IDP plans, Skill Passports, and human advisors."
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
                      {t("Asesmen minat", "Interest assessments")}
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
                      <span>{t("Masuk untuk asesmen", "Sign in to assess")}</span>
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
                    "Animasi alur kematangan karier CareerPath L1 sampai L4 dengan profil RIASEC dan Skill Passport",
                    "Looping CareerPath L1 to L4 career maturity visualization with RIASEC profile and Skill Passport"
                  )}
                  width={1000}
                  height={670}
                  className="w-full h-auto block rounded-xl border border-[#CBD5E1] bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Liquid Wave Transition into Deep Pine Orbit */}
        <WaveCurtainDivider fillClass="text-[#0B462E]" accentStroke={true} />
      </section>

      {/* 2. Pinned Radial Scroll Orbit (Deep Pine Curtain) */}
      <section
        id="about"
        ref={orbitSectionRef}
        className="relative bg-[#0B462E] text-white lg:h-[220vh] scroll-mt-16"
      >
        <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden">
          <AboutLedgerGridMotif />

          <div className="relative z-10 max-w-[1320px] mx-auto w-full px-5 sm:px-8 py-16 lg:py-0 flex items-center justify-center">
            <div className="relative flex flex-col items-center justify-center text-center max-w-2xl py-8 sm:py-16">
              {/* Scroll-Driven Radial Progress Ring */}
              <svg
                className="pointer-events-none hidden sm:block h-[350px] w-[350px] lg:h-[400px] lg:w-[400px] -rotate-90"
                viewBox="0 0 360 360"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="180"
                  cy="180"
                  r={radius}
                  stroke="#FFFFFF"
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                />
                <circle
                  cx="180"
                  cy="180"
                  r={radius}
                  stroke="#FDE68A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - activeOrbitArc}
                  style={{ transition: "stroke-dashoffset 60ms linear" }}
                />
              </svg>

              {/* Center Thesis Typography */}
              <div className="sm:absolute sm:inset-0 flex flex-col items-center justify-center px-6 space-y-4">
                <p className="text-lg sm:text-2xl lg:text-[1.65rem] font-medium leading-snug text-white max-w-md">
                  {t(
                    "Kami menghubungkan asesmen minat, pemetaan O*NET, rencana IDP, dan bukti karya pembimbing agar kesiapan kerja dapat diukur nyata.",
                    "We connect interest assessments, O*NET mapping, IDP action plans, and advisor verification so work readiness becomes measurable."
                  )}
                </p>

                {/* Scroll Progress Indicators */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  {orbitNodes.map((node) => {
                    const lit = orbitProgress >= node.threshold;
                    return (
                      <span
                        key={node.code}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border transition-colors ${
                          lit
                            ? "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]"
                            : "bg-white/10 text-[#D1FAE5] border-white/20"
                        }`}
                      >
                        <span className="font-mono font-semibold">{node.code}</span>
                        <span>{node.label}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curved White Wave Rising into Module Showcase */}
      <div className="bg-[#0B462E]">
        <WaveCurtainDivider fillClass="text-white" accentStroke={true} />
      </div>

      {/* 3. Horizontal Scroll-Linked Pipeline Showcase + Animated Count-Up Split */}
      <section id="pipeline" ref={showcaseRef} className="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <FiveStageCycleMotif />

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight leading-[1.1]">
                {t("Bimbingan terstruktur. Akses lebih merata.", "Quality guidance. Greater access.")}
              </h2>
              <p className="text-sm text-[#334155]">
                {t(
                  "Lima modul terintegrasi yang membawa rekaman data dari satu fase ke fase berikutnya.",
                  "Five connected modules carrying verified records from one stage into the next."
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCardOffset((prev) => Math.max(0, prev - 1))}
                disabled={cardOffset === 0}
                aria-label={t("Kartu sebelumnya", "Previous card")}
                className="h-9 w-9 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F5F7FA] flex items-center justify-center text-[#0F172A] disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCardOffset((prev) => Math.min(moduleCards.length - 3, prev + 1))}
                disabled={cardOffset >= moduleCards.length - 3}
                aria-label={t("Kartu berikutnya", "Next card")}
                className="h-9 w-9 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F5F7FA] flex items-center justify-center text-[#0F172A] disabled:opacity-40 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                href={guardProtectedHref("/assessments", isAuthenticated)}
                className="ml-1 h-9 px-4 rounded-[8px] bg-[#115E3F] hover:bg-[#0B462E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {!isAuthenticated && <Lock className="h-3 w-3" aria-hidden="true" />}
                <span>{t("Jelajahi modul", "Explore modules")}</span>
              </Link>
            </div>
          </div>

          {/* Interactive Scroll & Arrow Driven Horizontal Track */}
          <div className="overflow-x-auto no-scrollbar pb-2">
            <div
              className="grid grid-flow-col auto-cols-[84%] sm:auto-cols-[46%] lg:auto-cols-[31.5%] gap-5 transition-transform duration-300 ease-out"
              style={{
                transform: `translateX(calc(-${cardOffset * 32}% + ${parallaxShift}px))`,
              }}
            >
              {moduleCards.map((card, i) => (
                <Link
                  key={card.step}
                  href={guardProtectedHref(card.href, isAuthenticated)}
                  className="group rounded-xl border border-[#E5E8EF] bg-[#F5F7FA] hover:bg-white hover:border-[#115E3F] p-6 flex flex-col justify-between gap-6 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-[6px] px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                          i === 0
                            ? "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40"
                            : "bg-white text-[#0E4D34] border border-[#E5E8EF]"
                        }`}
                      >
                        {card.step}
                      </span>
                      <span className="font-mono text-[11px] text-[#5B6472]">{card.metric}</span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-[#0F172A] group-hover:text-[#115E3F]">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E8EF] flex items-center justify-between text-xs font-semibold text-[#115E3F]">
                    <span>{t("Buka ruang kerja", "Open workspace")}</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Count-Up Metrics + Real-Time Evidence Summary */}
          <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 rounded-xl bg-[#ECF5F0] border border-[#A7F3D0] p-6 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                <span>{t("Skoring Terverifikasi Database", "Database-Verified Scoring")}</span>
              </div>
              <p className="text-sm sm:text-base font-medium text-[#0F172A] leading-relaxed">
                {t(
                  "Seluruh metrik platform ditarik langsung dari tabel okupasi, instrumen psikometri, standar kompetensi, dan peluang aktif di PostgreSQL.",
                  "Platform figures query directly from PostgreSQL occupation, assessment, competency, and active opportunity catalogs."
                )}
              </p>
              <Link
                href="/architecture"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D34] hover:underline"
              >
                <span>{t("Pelajari arsitektur formula", "Inspect formula architecture")}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-x-8 gap-y-8 border-t lg:border-t-0 lg:border-l border-[#E5E8EF] pt-6 lg:pt-0 lg:pl-10">
              <div>
                <div className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tabular-nums">
                  <CountUpMetric target={stats.occupationsCount} />
                </div>
                <div className="text-xs text-[#4B5565] mt-1">
                  {t("Okupasi terstandar O*NET dan KBJI", "Standardized O*NET & KBJI roles")}
                </div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-semibold text-[#115E3F] tabular-nums">
                  <CountUpMetric target={stats.competenciesCount} />
                </div>
                <div className="text-xs text-[#4B5565] mt-1">
                  {t("Unit kompetensi baku industri", "Industry competency units")}
                </div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-semibold text-[#C2410C] tabular-nums">
                  <CountUpMetric target={stats.assessmentsCount} />
                </div>
                <div className="text-xs text-[#4B5565] mt-1">
                  {t("Instrumen asesmen psikometri aktif", "Active psychometric assessment suites")}
                </div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tabular-nums">
                  <CountUpMetric target={stats.opportunitiesCount} />
                </div>
                <div className="text-xs text-[#4B5565] mt-1">
                  {t("Peluang magang, beasiswa, dan kerja", "Active internships and scholarships")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
