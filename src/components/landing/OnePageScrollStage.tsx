"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Lock,
  Minus,
  Plus,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type {
  PublicOccupationPreview,
  PublicPlatformStats,
} from "@/lib/services/public-content.service";
import {
  RotatingDialReticle,
  usePinnedScrollProgress,
} from "@/components/landing/ScrollChoreography";

const CHAPTER_STOPS = [
  { id: "home", target: 0.0, code: "01", labelId: "Pengantar", labelEn: "Intro" },
  { id: "ch-orbit", target: 0.21, code: "02", labelId: "Orbit Misi", labelEn: "Mission" },
  { id: "ch-pipeline", target: 0.4, code: "03", labelId: "5 Modul", labelEn: "Modules" },
  { id: "ch-dial", target: 0.6, code: "04", labelId: "Dial L1-L4", labelEn: "Maturity" },
  { id: "ch-ecosystem", target: 0.78, code: "05", labelId: "Ekosistem", labelEn: "Ecosystem" },
  { id: "ch-closing", target: 0.94, code: "06", labelId: "Mulai", labelEn: "Start" },
];

const HERO_CARD_STAGES = [
  { code: "L1", label: "Explore", roleId: "Eksplorasi Minat", roleEn: "Interest Discovery" },
  { code: "L2", label: "Plan", roleId: "Perencanaan Jalur", roleEn: "Pathway Planning" },
  { code: "L3", label: "Develop", roleId: "Data Engineer", roleEn: "Data Engineer" },
  { code: "L4", label: "Ready", roleId: "Siap Rekrutmen", roleEn: "Industry Ready" },
];

const RIASEC_BARS = [10, 18, 12, 24, 16, 22, 13, 19, 11];

function HeroShowcaseCard({
  isIndonesian,
}: {
  isIndonesian: boolean;
}) {
  const [stageIdx, setStageIdx] = useState(2);
  const currentStage = HERO_CARD_STAGES[stageIdx] ?? HERO_CARD_STAGES[2];

  return (
    <div className="flex flex-col items-center w-[276px] sm:w-[296px] select-none">
      <div className="relative w-full rounded-[24px] bg-[#0640E5]/82 backdrop-blur-xl border border-white/25 px-6 pt-6 pb-5 shadow-[0_24px_64px_rgba(8,28,84,0.48)] flex flex-col items-center justify-between min-h-[344px]">
        <div className="text-center space-y-0.5">
          <p className="text-[17px] font-medium leading-snug text-white">
            {isIndonesian ? "Peta potensi." : "Potential map."}
          </p>
          <p className="text-[17px] font-medium leading-snug text-[#DBEAFE]">
            {isIndonesian ? "Temukan arahmu" : "Find your path"}
          </p>
        </div>

        {/* Crisp static crystalline Holland RIASEC emblem */}
        <div className="relative my-3 flex items-center justify-center w-full">
          <svg
            className="h-40 w-40 text-white"
            viewBox="0 0 180 180"
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="90,14 156,52 156,128 90,166 24,128 24,52"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <polygon
              points="90,34 138,62 138,118 90,146 42,118 42,62"
              stroke="currentColor"
              strokeOpacity="0.34"
              strokeWidth="1"
              fill="#FFFFFF"
              fillOpacity="0.06"
            />
            <polygon
              points="90,26 144,68 126,130 90,142 52,114 58,58"
              fill="#DBEAFE"
              fillOpacity="0.24"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <line x1="90" y1="14" x2="90" y2="166" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
            <line x1="24" y1="52" x2="156" y2="128" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
            <line x1="156" y1="52" x2="24" y2="128" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
            <circle cx="90" cy="26" r="3" fill="#FFFFFF" />
            <circle cx="144" cy="68" r="3" fill="#FFFFFF" />
            <circle cx="126" cy="130" r="2.5" fill="#DBEAFE" />
            <circle cx="52" cy="114" r="2.5" fill="#DBEAFE" />
          </svg>

          <button
            type="button"
            onClick={() => setStageIdx((prev) => (prev + 1) % HERO_CARD_STAGES.length)}
            className="absolute left-1 top-1/2 -translate-y-1/2 rounded-full bg-[#081C54] hover:bg-[#0B1220] border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_rgba(8,28,84,0.45)] cursor-pointer transition-colors"
            title={isIndonesian ? "Klik untuk lihat tahap kematangan" : "Click to inspect stage"}
          >
            {currentStage.code} · {isIndonesian ? currentStage.roleId : currentStage.roleEn}
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 w-full pt-1">
          {HERO_CARD_STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                  active
                    ? "bg-white text-[#081C54]"
                    : "text-[#DBEAFE]/80 hover:text-white bg-white/10"
                }`}
              >
                {st.code}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs font-medium text-white/90 text-center">
        {isIndonesian ? "Terhubung ke O*NET & KBJI" : "Aligned with O*NET & KBJI"}
      </p>
    </div>
  );
}

export function OnePageScrollStage({
  stats,
  featuredOccupations,
  isAuthenticated = false,
}: {
  stats: PublicPlatformStats;
  featuredOccupations: PublicOccupationPreview[];
  isAuthenticated?: boolean;
}) {
  const { language, t } = useLanguage();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progress = usePinnedScrollProgress(stageRef, 0);

  const [manualDialIdx, setManualDialIdx] = useState<{
    idx: number;
    anchor: number;
  } | null>(null);
  const [manualModulePage, setManualModulePage] = useState<{
    idx: number;
    anchor: number;
  } | null>(null);
  const [mobileDialIdx, setMobileDialIdx] = useState(1);
  const [expandedOccSlug, setExpandedOccSlug] = useState<string | null>(
    featuredOccupations[0]?.slug ?? null
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeChapter =
    progress < 0.165
      ? 0
      : progress < 0.35
      ? 1
      : progress < 0.54
      ? 2
      : progress < 0.735
      ? 3
      : progress < 0.89
      ? 4
      : 5;

  const ch1Local = Math.min(1, Math.max(0, progress / 0.165));
  const ch2Local = Math.min(1, Math.max(0, (progress - 0.165) / 0.185));
  const ch3Local = Math.min(1, Math.max(0, (progress - 0.35) / 0.19));
  const ch4Local = Math.min(1, Math.max(0, (progress - 0.54) / 0.195));

  const scrollToChapter = (targetFraction: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const topOnDoc = rect.top + window.scrollY;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: topOnDoc + targetFraction * totalScrollable,
      behavior: "smooth",
    });
  };

  const cobaltWavePct = Math.min(100, Math.max(0, (ch1Local - 0.62) / 0.38) * 100);
  const orbitRadius = 176;
  const orbitCircumference = 2 * Math.PI * orbitRadius;
  const orbitArc = orbitCircumference * Math.min(1, Math.max(0.08, ch2Local));

  const moduleCards = [
    {
      step: "01 / ASSESS",
      title: t("Asesmen Minat & Potensi", "Interest & Competency Testing"),
      metric: t("6 Dimensi RIASEC", "6 RIASEC Axes"),
      desc: t(
        "Skoring psikometri deterministik dengan simpan draf dan riwayat hasil.",
        "Server-validated psychometric scoring with persistent draft saves."
      ),
      href: "/assessments",
    },
    {
      step: "02 / MAP",
      title: t("Peta Okupasi Baku", "Standard Occupation Map"),
      metric: `${stats.occupationsCount}+ O*NET`,
      desc: t(
        "Bandingkan kecocokan profesi dari minat (40%), skill (30%), akademik (20%), dan bukti (10%).",
        "Compare career fit from interests (40%), skills (30%), academics (20%), and proof (10%)."
      ),
      href: "/career-map",
    },
    {
      step: "03 / DEVELOP",
      title: t("Rencana Aksi IDP", "Individual Development Plan"),
      metric: t("Analisis Celah Skill", "Skill-Gap Plan"),
      desc: t(
        "Ubah celah kompetensi menjadi aktivitas mingguan dengan tenggat jelas.",
        "Convert skill gaps into scheduled weekly milestones with clear deadlines."
      ),
      href: "/development-plans",
    },
    {
      step: "04 / PROVE",
      title: t("Digital Skill Passport", "Digital Skill Passport"),
      metric: t("Validasi Mentor", "Mentor Verified"),
      desc: t(
        "Unggah bukti proyek dan sertifikat dengan validasi pembimbing resmi.",
        "Upload protected project evidence with MIME checks and mentor sign-off."
      ),
      href: "/portfolio",
    },
    {
      step: "05 / MATCH",
      title: t("Peluang Magang & Beasiswa", "Internships & Scholarships"),
      metric: `${stats.opportunitiesCount}+ ${t("Peluang", "Roles")}`,
      desc: t(
        "Pencocokan transparan ke peluang industri dari bukti Skill Passport sah.",
        "Transparent opportunity ranking powered by verified Skill Passport records."
      ),
      href: "/opportunities",
    },
  ];

  const scrollModulePage = Math.min(2, Math.floor(ch3Local * 2.5));
  const useManualModule =
    manualModulePage !== null && Math.abs(ch3Local - manualModulePage.anchor) <= 0.08;
  const activeModulePage = useManualModule ? manualModulePage.idx : scrollModulePage;

  const dialStages = [
    {
      step: "01",
      code: "L1 Explore",
      value: "0 - 29",
      label: "SMP / MTs",
      title: t("Pengenalan minat awal", "Early interest discovery"),
      desc: t(
        "Menuntaskan asesmen Holland RIASEC dan mencatat minimal tiga profesi pada Peta Okupasi.",
        "Finish baseline RIASEC testing and explore three candidate occupations."
      ),
      gate: t("Asesmen RIASEC (+20)", "RIASEC complete (+20)"),
    },
    {
      step: "02",
      code: "L2 Plan",
      value: "30 - 59",
      label: "SMA / SMK",
      title: t("Penentuan target dan prodi", "Career target & study plan"),
      desc: t(
        "Memilih sasaran profesi di Map, membandingkan jalur studi, dan memetakan celah keahlian.",
        "Set occupation targets in Map, compare study pathways, and identify skill gaps."
      ),
      gate: t("Target karier dipilih (+20)", "Target saved (+20)"),
    },
    {
      step: "03",
      code: "L3 Develop",
      value: "60 - 84",
      label: t("Mahasiswa", "University"),
      title: t("Eksekusi IDP & karya", "IDP sprints & proof"),
      desc: t(
        "Menyelesaikan minimal 50% aktivitas IDP serta mengunggah artefak awal ke Skill Passport.",
        "Complete at least 50% of IDP milestones and attach initial artifacts."
      ),
      gate: t("IDP >= 50% + bukti awal", "IDP >= 50% + artifact"),
    },
    {
      step: "04",
      code: "L4 Ready",
      value: "85 - 100",
      label: t("Tingkat Akhir", "Final Year"),
      title: t("Validasi Skill Passport", "Advisor-verified passport"),
      desc: t(
        "Portofolio disetujui pembimbing dengan progres IDP melampaui 80% dan siap melamar.",
        "Portfolio verified by human advisors alongside over 80% IDP progress."
      ),
      gate: t("2+ bukti disetujui (+30)", "2+ verified proofs (+30)"),
    },
    {
      step: "05",
      code: "Match Ready",
      value: "45/25/20/10",
      label: t("Industri", "Industry"),
      title: t("Pencocokan peluang terukur", "Evidence-ranked matching"),
      desc: t(
        "Kelayakan ke magang, beasiswa, dan rekrutmen dihitung deterministik dari Skill Passport.",
        "Eligibility for internships, scholarships, and roles weighted from verified proof."
      ),
      gate: t("Terhubung langsung dari Prove", "Fed from Prove module"),
    },
  ];

  const scrollDialIdx = Math.min(4, Math.floor(ch4Local * 5));
  const useManualDial =
    manualDialIdx !== null && Math.abs(ch4Local - manualDialIdx.anchor) <= 0.04;
  const activeDialIndex = useManualDial ? manualDialIdx.idx : scrollDialIdx;
  const activeDial = dialStages[activeDialIndex] ?? dialStages[0];

  const faqs = [
    {
      q: t(
        "Bagaimana kenaikan tahap L1 sampai L4 dihitung?",
        "How are L1 through L4 career maturity levels calculated?"
      ),
      a: t(
        "Kematangan dihitung deterministik: Asesmen (+20), Target karier (+20), Progres IDP (× 0,3), dan Bukti Skill Passport tervalidasi mentor (+30 untuk 2+ bukti).",
        "Maturity computes deterministically: Assessment (+20), Target career (+20), IDP progress (× 0.3), and Mentor-approved artifacts (+30 for 2+ proofs)."
      ),
    },
    {
      q: t(
        "Apakah AI Career Mentor mengarang pengalaman pengguna?",
        "Does AI Career Mentor invent user achievements?"
      ),
      a: t(
        "Tidak. AI hanya membaca profil, skor RIASEC, IDP, dan portofolio terverifikasi sesuai hak kepemilikan akun Anda.",
        "No. AI strictly reads your authorized profile, RIASEC scores, IDP, and verified portfolio records."
      ),
    },
    {
      q: t(
        "Bagaimana keamanan berkas Skill Passport dijaga?",
        "How are Skill Passport documents protected?"
      ),
      a: t(
        "Setiap berkas lolos validasi tipe MIME dan batas ukuran, disimpan privat, dan dibatasi oleh kepemilikan akun serta otorisasi pembimbing RBAC.",
        "Files pass MIME-type and size checks, stay in private storage, and are gated strictly by owner/mentor RBAC permissions."
      ),
    },
  ];

  const orbitNodes = [
    { code: "01", label: t("Asesmen RIASEC", "RIASEC Testing"), at: 0.12 },
    { code: "02", label: t("Peta O*NET & IDP", "O*NET & IDP"), at: 0.42 },
    { code: "03", label: t("Skill Passport & Match", "Passport & Match"), at: 0.72 },
  ];

  return (
    <div id="home" className="relative bg-white text-[#0B1220]">
      {/* ===================================================================== */}
      {/* DESKTOP (lg+): TRUE 1-PAGE 100VH PINNED SCROLLYTELLING CANVAS (560vh) */}
      {/* ===================================================================== */}
      <div ref={stageRef} className="hidden lg:block relative h-[560vh]">
        <div id="ch-orbit" className="absolute top-[21%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-pipeline" className="absolute top-[40%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-dial" className="absolute top-[60%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-ecosystem" className="absolute top-[78%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-closing" className="absolute top-[94%] h-px w-px pointer-events-none" aria-hidden="true" />

        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* CHAPTER 01: Full-Bleed Editorial Hero (Left Rail + Headline + Portrait Cobalt Card) */}
          <section
            aria-hidden={activeChapter !== 0}
            className={`absolute inset-0 bg-[#081C54] pt-20 pb-24 flex items-center transition-opacity duration-300 ${
              activeChapter === 0
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/hero-careerpath-bg.jpg"
              alt={t(
                "Pelajar CareerPath di ruang belajar modern",
                "CareerPath student in modern twilight study lounge"
              )}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center select-none"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#081C54]/82 via-[#081C54]/35 to-[#081C54]/42"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#081C54]/45 via-transparent to-[#081C54]/65"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1320px] mx-auto w-full px-8 grid grid-cols-12 gap-8 items-center">
              {/* Left Vertical Editorial Stat Rail */}
              <div className="hidden xl:flex col-span-2 flex-col justify-center gap-9 text-white/95">
                <div>
                  <div className="text-2xl font-medium tracking-tight text-white">5</div>
                  <div className="text-xs text-[#DBEAFE]/85 mt-0.5">{t("Modul Terpadu", "Core Modules")}</div>
                </div>
                <div>
                  <div className="text-2xl font-medium tracking-tight text-white tabular-nums">
                    {stats.occupationsCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-[#DBEAFE]/85 mt-0.5">{t("Okupasi O*NET", "O*NET Roles")}</div>
                </div>
                <div>
                  <div className="text-2xl font-medium tracking-tight text-white">L1–L4</div>
                  <div className="text-xs text-[#DBEAFE]/85 mt-0.5">{t("Tahap Kematangan", "Maturity Tiers")}</div>
                </div>
              </div>

              {/* Center-Left Display Headline + Pill CTAs */}
              <div
                className="col-span-7 xl:col-span-6 space-y-6"
                style={{
                  transform: `translateY(${Math.round(ch1Local * -20)}px)`,
                }}
              >
                <div className="inline-flex items-center gap-3">
                  <div className="flex items-center gap-[3px] h-7" aria-hidden="true">
                    {RIASEC_BARS.map((h, i) => (
                      <span
                        key={i}
                        className="w-[2.5px] rounded-full bg-white/90"
                        style={{ height: `${h}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#DBEAFE]">
                    RIASEC · O*NET · SKILL PASSPORT
                  </span>
                </div>

                <h1 className="text-[3.35rem] xl:text-[4.15rem] font-medium tracking-[-0.03em] leading-[1.03] text-white">
                  <span className="block">{t("Bangun", "Shape your")}</span>
                  <span className="block">{t("kesiapan karier", "verified")}</span>
                  <span className="block">{t("lebih terukur", "career path")}</span>
                </h1>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="h-12 px-7 rounded-full bg-[#EFF6FF] hover:bg-white text-[#081C54] text-sm font-semibold inline-flex items-center gap-2 shadow-[0_12px_32px_rgba(8,28,84,0.34)] transition-colors"
                      >
                        <span>{t("Buka dashboard saya", "Open my dashboard")}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/assessments"
                        className="h-12 px-5 rounded-full border border-white/30 bg-[#081C54]/45 hover:bg-[#081C54]/75 backdrop-blur-md text-white text-sm font-medium inline-flex items-center transition-colors"
                      >
                        {t("Asesmen minat", "Assessments")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        className="h-12 px-7 rounded-full bg-[#EFF6FF] hover:bg-white text-[#081C54] text-sm font-semibold inline-flex items-center shadow-[0_12px_32px_rgba(8,28,84,0.34)] transition-colors"
                      >
                        {t("Buat akun gratis", "Create free account")}
                      </Link>
                      <Link
                        href={guardProtectedHref("/assessments", isAuthenticated)}
                        className="h-12 px-5 rounded-full border border-white/30 bg-[#081C54]/45 hover:bg-[#081C54]/75 backdrop-blur-md text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
                      >
                        <Lock className="h-3.5 w-3.5 text-[#DBEAFE]" strokeWidth={1.75} aria-hidden="true" />
                        <span>{t("Masuk untuk asesmen", "Sign in to assess")}</span>
                      </Link>
                    </>
                  )}
                </div>

                <p className="text-xs font-medium tracking-wide text-[#DBEAFE]/90 pt-1">
                  {t("Asesmen. Peta. Bukti.", "Assess. Map. Prove.")}
                </p>
              </div>

              {/* Right Vertical Frosted Cobalt Card */}
              <div
                className="col-span-5 xl:col-span-4 flex justify-end"
                style={{
                  transform: `translateY(${Math.round(ch1Local * 14)}px)`,
                }}
              >
                <HeroShowcaseCard isIndonesian={language === "id"} />
              </div>
            </div>

            {cobaltWavePct > 0 && (
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 text-[#0640E5]"
                style={{ height: `${Math.min(100, cobaltWavePct)}%` }}
                aria-hidden="true"
              >
                <svg
                  className="w-full h-24 -mt-20 block"
                  viewBox="0 0 1440 120"
                  preserveAspectRatio="none"
                  fill="currentColor"
                >
                  <path d="M0,74 C240,18 520,12 780,62 C1040,112 1260,88 1440,26 L1440,120 L0,120 Z" />
                </svg>
                <div className="w-full h-full bg-[#0640E5]" />
              </div>
            )}
          </section>

          {/* CHAPTER 02: Pinned Royal Cobalt #0640E5 Radial Story Orbit */}
          <section
            aria-hidden={activeChapter !== 1}
            className={`absolute inset-0 bg-[#0640E5] text-white pt-20 pb-24 flex items-center justify-center transition-opacity duration-300 ${
              activeChapter === 1
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <div className="relative z-10 max-w-3xl mx-auto px-8 flex flex-col items-center justify-center text-center">
              <div className="relative flex items-center justify-center">
                <svg
                  className="h-[420px] w-[420px] xl:h-[450px] xl:w-[450px] -rotate-90"
                  viewBox="0 0 400 400"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r={orbitRadius + 16}
                    stroke="#FFFFFF"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r={orbitRadius}
                    stroke="#FFFFFF"
                    strokeOpacity="0.18"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r={orbitRadius}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={orbitCircumference}
                    strokeDashoffset={orbitCircumference - orbitArc}
                    style={{ transition: "stroke-dashoffset 60ms linear" }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center px-10 space-y-5">
                  <p className="text-xl xl:text-[1.45rem] font-medium leading-snug text-white max-w-[21rem] text-balance">
                    {t(
                      "Menyatukan asesmen minat, pemetaan O*NET, rencana IDP, dan validasi pembimbing agar kesiapan karier terukur nyata.",
                      "Connecting interest testing, O*NET mapping, IDP sprints, and advisor review so career readiness becomes measurable."
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 max-w-xs">
                    {orbitNodes.map((node) => {
                      const lit = ch2Local >= node.at;
                      return (
                        <span
                          key={node.code}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors ${
                            lit
                              ? "bg-white text-[#0640E5] border-white"
                              : "bg-white/10 text-[#DBEAFE] border-white/25"
                          }`}
                        >
                          <span className="font-mono">{node.code}</span>
                          <span>{node.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 03: Snapped 3-Card Showcase Grid for All 5 Modules (Zero Edge Clipping) */}
          <section
            aria-hidden={activeChapter !== 2}
            className={`absolute inset-0 bg-white pt-20 pb-24 flex items-center transition-opacity duration-300 ${
              activeChapter === 2
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <div className="relative z-10 max-w-[1320px] mx-auto w-full px-8 space-y-7">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <h2 className="text-3xl xl:text-4xl font-semibold text-[#0B1220] tracking-tight">
                    {t("Bimbingan terstruktur. Akses lebih merata.", "Quality guidance. Greater access.")}
                  </h2>
                  <p className="text-sm text-[#334155]">
                    {t(
                      "Lima modul berurutan yang mengalirkan rekaman bukti dari satu tahap ke tahap berikutnya.",
                      "Five connected modules carrying verified records from stage to stage."
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs text-[#475569] mr-1">
                    0{activeModulePage + 1} / 03
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setManualModulePage({
                        idx: Math.max(0, activeModulePage - 1),
                        anchor: ch3Local,
                      })
                    }
                    disabled={activeModulePage === 0}
                    aria-label={t("Geser ke modul sebelumnya", "Previous modules")}
                    className="h-9 w-9 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F4F6FB] flex items-center justify-center text-[#0B1220] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setManualModulePage({
                        idx: Math.min(2, activeModulePage + 1),
                        anchor: ch3Local,
                      })
                    }
                    disabled={activeModulePage >= 2}
                    aria-label={t("Geser ke modul berikutnya", "Next modules")}
                    className="h-9 w-9 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F4F6FB] flex items-center justify-center text-[#0B1220] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <Link
                    href={guardProtectedHref("/assessments", isAuthenticated)}
                    className="ml-1 h-9 px-4 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {!isAuthenticated && <Lock className="h-3 w-3" aria-hidden="true" />}
                    <span>{t("Jelajahi modul", "Explore modules")}</span>
                  </Link>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  className="flex gap-5 transition-transform duration-300 ease-out"
                  style={{
                    transform: `translateX(calc(-${activeModulePage} * ((100% + 20px) / 3)))`,
                  }}
                >
                  {moduleCards.map((card, i) => (
                    <Link
                      key={card.step}
                      href={guardProtectedHref(card.href, isAuthenticated)}
                      className="w-[calc((100%-40px)/3)] shrink-0 group rounded-xl border border-[#E2E8F0] bg-[#F4F6FB] hover:bg-white hover:border-[#0640E5] p-6 flex flex-col justify-between gap-6 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-[6px] px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                              i === activeModulePage
                                ? "bg-[#0640E5] text-white"
                                : "bg-white text-[#1E40AF] border border-[#BFDBFE]"
                            }`}
                          >
                            {card.step}
                          </span>
                          <span className="font-mono text-[11px] text-[#475569]">{card.metric}</span>
                        </div>
                        <h3 className="text-base font-semibold text-[#0B1220] group-hover:text-[#0640E5]">
                          {card.title}
                        </h3>
                        <p className="text-xs text-[#334155] leading-relaxed">{card.desc}</p>
                      </div>
                      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold text-[#0640E5]">
                        <span>{t("Buka modul", "Open workspace")}</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 divide-x divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F4F6FB] py-4">
                <div className="px-6">
                  <div className="text-2xl font-semibold text-[#0B1220] tabular-nums">
                    {stats.occupationsCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">{t("Okupasi O*NET & KBJI", "O*NET & KBJI roles")}</div>
                </div>
                <div className="px-6">
                  <div className="text-2xl font-semibold text-[#0640E5] tabular-nums">
                    {stats.competenciesCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">{t("Unit kompetensi baku", "Competency standards")}</div>
                </div>
                <div className="px-6">
                  <div className="text-2xl font-semibold text-[#081C54] tabular-nums">
                    {stats.assessmentsCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">{t("Instrumen asesmen aktif", "Assessment instruments")}</div>
                </div>
                <div className="px-6">
                  <div className="text-2xl font-semibold text-[#047857] tabular-nums">
                    {stats.opportunitiesCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">{t("Peluang industri & beasiswa", "Active opportunities")}</div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 04: Rotating Dial Wheel L1-L4 + Expandable Occupations Preview */}
          <section
            aria-hidden={activeChapter !== 3}
            className={`absolute inset-0 bg-[#F4F6FB] pt-20 pb-24 flex items-center transition-opacity duration-300 ${
              activeChapter === 3
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <div className="relative z-10 max-w-[1320px] mx-auto w-full px-8 space-y-6">
              <div className="flex items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div>
                  <h2 className="text-2xl xl:text-3xl font-semibold text-[#0B1220] tracking-tight">
                    {t("Dial Kematangan L1-L4 & Okupasi Terstandar", "L1-L4 Maturity Dial & Standardized Occupations")}
                  </h2>
                  <p className="text-xs text-[#475569] mt-1 font-mono">
                    Score = (Assess × 20) + (Target × 20) + (IDP% × 0.3) + Evidence
                  </p>
                </div>
                <Link
                  href={guardProtectedHref("/career-map", isAuthenticated)}
                  className="h-9 px-4 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3 w-3" aria-hidden="true" />}
                  <span>{t("Buka peta okupasi", "Browse career map")}</span>
                </Link>
              </div>

              <div className="grid grid-cols-12 gap-6 items-center">
                <div className="col-span-3 space-y-1">
                  {dialStages.map((st, idx) => {
                    const active = idx === activeDialIndex;
                    return (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => setManualDialIdx({ idx, anchor: ch4Local })}
                        className={`w-full text-left px-3.5 py-2.5 rounded-[8px] flex items-center justify-between gap-2 cursor-pointer border-l-[3px] text-xs ${
                          active
                            ? "bg-white border-l-[#0640E5] text-[#0640E5] font-semibold shadow-2xs"
                            : "border-l-transparent text-[#475569] hover:bg-white/70 hover:text-[#0B1220]"
                        }`}
                      >
                        <span>
                          <span className="font-mono mr-2 text-[#1E40AF]">{st.step}</span>
                          {st.code}
                        </span>
                        <span className="font-mono text-[10px] text-[#475569]">{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="col-span-4 flex justify-center">
                  <RotatingDialReticle
                    progress={useManualDial ? manualDialIdx.idx / 4 : ch4Local}
                    activeIndex={activeDialIndex}
                    centerValue={activeDial.value}
                    centerLabel={activeDial.code}
                  />
                </div>

                <div className="col-span-5 space-y-3">
                  <div
                    key={activeDial.step}
                    className="animate-stageSwitch rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#0640E5]">
                        {activeDial.step} · {activeDial.code}
                      </span>
                      <span className="rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 text-[11px] font-semibold text-[#1E40AF]">
                        {activeDial.gate}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#0B1220]">{activeDial.title}</h3>
                    <p className="text-xs text-[#334155] leading-relaxed">{activeDial.desc}</p>
                  </div>

                  {featuredOccupations.length > 0 && (
                    <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] overflow-hidden">
                      {featuredOccupations.slice(0, 3).map((occ) => {
                        const open = expandedOccSlug === occ.slug;
                        return (
                          <div key={occ.id}>
                            <button
                              type="button"
                              onClick={() => setExpandedOccSlug(open ? null : occ.slug)}
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#EFF6FF]/60 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <span className="font-mono text-[10px] text-[#0640E5] mr-2">
                                  {occ.onetCode || occ.category}
                                </span>
                                <span className="text-xs font-semibold text-[#0B1220]">{occ.title}</span>
                              </div>
                              {open ? (
                                <Minus className="h-3.5 w-3.5 text-[#0640E5] shrink-0" />
                              ) : (
                                <Plus className="h-3.5 w-3.5 text-[#475569] shrink-0" />
                              )}
                            </button>
                            {open && (
                              <div className="px-4 pb-3 pt-1 bg-[#EFF6FF]/40 flex items-center justify-between gap-3">
                                <span className="text-[11px] text-[#334155] line-clamp-1">{occ.description}</span>
                                <Link
                                  href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                                  className="shrink-0 text-[11px] font-semibold text-[#0640E5] hover:underline"
                                >
                                  {t("Detail", "Inspect")}
                                </Link>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 05: Two-Tone Split Ecosystem + Interactive FAQ */}
          <section
            aria-hidden={activeChapter !== 4}
            className={`absolute inset-0 bg-white pt-20 pb-24 flex items-center transition-opacity duration-300 ${
              activeChapter === 4
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <div className="relative z-10 max-w-[1320px] mx-auto w-full px-8 space-y-6">
              <div className="grid grid-cols-2 rounded-2xl overflow-hidden border border-[#E2E8F0]">
                <div className="bg-[#F4F6FB] p-7 flex flex-col justify-between gap-5 border-r border-[#E2E8F0]">
                  <div className="space-y-2">
                    <span className="inline-flex rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1E40AF]">
                      {t("Siswa & Mahasiswa", "Learners")}
                    </span>
                    <h2 className="text-2xl font-semibold text-[#0B1220]">
                      {t("AI Career Mentor & IDP", "AI Career Mentor & IDP")}
                    </h2>
                    <p className="text-xs text-[#334155] leading-relaxed max-w-md">
                      {t(
                        "Latihan wawancara, ulasan CV terarah, dan penyusunan rencana aksi mingguan berbasis hasil asesmen RIASEC Anda.",
                        "Interview practice, targeted CV feedback, and weekly action plans grounded in your RIASEC scores."
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                      className="h-9 px-4 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      {!isAuthenticated && <Lock className="h-3 w-3" aria-hidden="true" />}
                      <span>{t("Buka AI Mentor", "Open AI Mentor")}</span>
                    </Link>
                    <Link
                      href={guardProtectedHref("/development-plans", isAuthenticated)}
                      className="text-xs font-semibold text-[#0640E5] hover:underline"
                    >
                      {t("Kelola IDP", "Manage IDP")}
                    </Link>
                  </div>
                </div>

                <div className="bg-[#081C54] p-7 text-white flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <span className="inline-flex rounded-[6px] bg-white/15 border border-white/25 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#DBEAFE]">
                      RBAC Guarded
                    </span>
                    <h2 className="text-2xl font-semibold text-white">
                      {t("Untuk Pembimbing & Institusi", "For Advisors & Institutions")}
                    </h2>
                    <p className="text-xs text-[#DBEAFE] leading-relaxed max-w-md">
                      {t(
                        "Validasi artefak Skill Passport, bimbingan asinkron guru BK/dosen, dan analitik sebaran kesiapan lintas angkatan.",
                        "Validate Skill Passport artifacts, manage asynchronous mentoring, and monitor cohort readiness analytics."
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={guardProtectedHref("/mentoring", isAuthenticated)}
                      className="h-9 px-4 rounded-[8px] bg-white hover:bg-[#EFF6FF] text-[#081C54] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      {!isAuthenticated && <Lock className="h-3 w-3 text-[#0640E5]" aria-hidden="true" />}
                      <span>{t("Portal Mentoring", "Mentoring Portal")}</span>
                    </Link>
                    <Link
                      href={guardProtectedHref("/institution", isAuthenticated)}
                      className="text-xs font-semibold text-[#DBEAFE] hover:underline"
                    >
                      {t("Analitik institusi", "Institution analytics")}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] overflow-hidden">
                {faqs.map((item, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        aria-expanded={open}
                        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F4F6FB] cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-semibold text-[#0B1220]">{item.q}</span>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border ${
                            open
                              ? "bg-[#0640E5] border-[#0640E5] text-white"
                              : "bg-white border-[#CBD5E1] text-[#0B1220]"
                          }`}
                        >
                          {open ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        </span>
                      </button>
                      {open && (
                        <div className="px-5 pb-3.5 text-xs text-[#334155] leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CHAPTER 06: Closing Horizon + Full Footer + Giant Wordmark */}
          <section
            aria-hidden={activeChapter !== 5}
            className={`absolute inset-0 bg-[#081C54] text-white pt-20 pb-24 flex flex-col justify-between transition-opacity duration-300 ${
              activeChapter === 5
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <div className="relative z-10 max-w-[1320px] mx-auto w-full px-8 my-auto space-y-9">
              <div className="grid grid-cols-12 gap-8 items-start border-b border-[#0640E5] pb-9">
                <div className="col-span-5 space-y-4">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0640E5] text-white">
                      <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="text-base font-semibold text-white">CareerPath</span>
                  </div>
                  <h2 className="text-3xl font-semibold tracking-tight text-white leading-tight">
                    {t(
                      "Mulai susun portofolio karier terukur hari ini",
                      "Start building a verifiable career dossier today"
                    )}
                  </h2>
                  <p className="text-xs text-[#DBEAFE] leading-relaxed max-w-sm">
                    {t(
                      "Buat akun untuk menyelesaikan asesmen RIASEC, menelusuri katalog O*NET dan KBJI, menyusun IDP, dan mengunggah bukti karya.",
                      "Create an account to finish RIASEC assessments, explore O*NET and KBJI maps, plan IDPs, and validate work."
                    )}
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="h-10 px-5 rounded-[8px] bg-[#0640E5] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center"
                    >
                      {isAuthenticated
                        ? t("Lanjut ke dashboard", "Go to dashboard")
                        : t("Daftar gratis", "Register free")}
                    </Link>
                    {!isAuthenticated && (
                      <Link href="/login" className="text-xs font-semibold text-[#DBEAFE] hover:underline">
                        {t("Masuk akun", "Sign in")}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="col-span-3 space-y-2.5">
                  <h3 className="text-xs font-semibold text-white">{t("5 Modul Inti", "5 Core Modules")}</h3>
                  <ul className="space-y-2 text-xs text-[#DBEAFE]">
                    <li><Link href="/assessments" className="hover:text-white">01 ASSESS</Link></li>
                    <li><Link href="/career-map" className="hover:text-white">02 MAP</Link></li>
                    <li><Link href="/development-plans" className="hover:text-white">03 DEVELOP</Link></li>
                    <li><Link href="/portfolio" className="hover:text-white">04 PROVE</Link></li>
                    <li><Link href="/opportunities" className="hover:text-white">05 MATCH</Link></li>
                  </ul>
                </div>

                <div className="col-span-4 space-y-2.5">
                  <h3 className="text-xs font-semibold text-white">{t("Tata Kelola & Legal", "Governance & Legal")}</h3>
                  <ul className="space-y-2 text-xs text-[#DBEAFE]">
                    <li><Link href="/architecture" className="hover:text-white">{t("Arsitektur sistem", "System architecture")}</Link></li>
                    <li><Link href="/privacy" className="hover:text-white">{t("Kebijakan privasi", "Privacy policy")}</Link></li>
                    <li><Link href="/terms" className="hover:text-white">{t("Syarat dan ketentuan", "Terms and conditions")}</Link></li>
                    <li><a href="mailto:kontak@careerpath.id" className="hover:text-white">kontak@careerpath.id</a></li>
                  </ul>
                </div>
              </div>

              <div className="overflow-hidden select-none" aria-hidden="true">
                <div className="text-[8.5vw] font-semibold tracking-[-0.04em] leading-[0.86] text-[#93C5FD]/15">
                  CAREERPATH
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Interactive Chapter Dock + Scroll Progress Rail */}
          <div className="pointer-events-auto absolute bottom-3.5 inset-x-0 z-30 flex justify-center px-4">
            <div className="rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_8px_24px_rgba(8,28,84,0.12)] px-2.5 py-1.5 flex items-center gap-1">
              {CHAPTER_STOPS.map((stop, idx) => {
                const active = activeChapter === idx;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => scrollToChapter(stop.target)}
                    className={`px-2.5 py-1 rounded-[7px] text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? "bg-[#0640E5] text-white"
                        : "text-[#475569] hover:text-[#0B1220] hover:bg-[#F4F6FB]"
                    }`}
                  >
                    <span className={`font-mono text-[10px] ${active ? "text-[#DBEAFE]" : "text-[#475569]"}`}>
                      {stop.code}
                    </span>
                    <span>{t(stop.labelId, stop.labelEn)}</span>
                  </button>
                );
              })}
              <div className="ml-2 h-1.5 w-16 rounded-full bg-[#EAEEF6] overflow-hidden">
                <div
                  className="h-full bg-[#0640E5] rounded-full"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE (< lg): CLEAN VERTICAL FLOW MATCHING EDITORIAL HERO + STAGES  */}
      {/* ===================================================================== */}
      <div className="lg:hidden">
        <section className="relative bg-[#081C54] text-white px-5 pt-24 pb-12 space-y-7 overflow-hidden">
          <Image
            src="/hero-careerpath-bg.jpg"
            alt={t("Pelajar CareerPath di ruang belajar modern", "CareerPath student in study studio")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center select-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#081C54]/80 via-[#081C54]/65 to-[#081C54]/92"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            <div className="flex items-center gap-5 text-xs text-[#DBEAFE] border-b border-white/15 pb-4">
              <div>
                <span className="font-semibold text-white mr-1">5</span>
                <span>{t("Modul", "Modules")}</span>
              </div>
              <div>
                <span className="font-semibold text-white mr-1">{stats.occupationsCount}+</span>
                <span>{t("Okupasi", "Roles")}</span>
              </div>
              <div>
                <span className="font-semibold text-white mr-1">L1–L4</span>
                <span>{t("Tahap", "Tiers")}</span>
              </div>
            </div>

            <h1 className="text-[2.15rem] font-medium tracking-[-0.025em] text-white leading-[1.06]">
              {t(
                "Bangun kesiapan karier lebih terukur",
                "Shape your verified career path"
              )}
            </h1>

            <div className="flex flex-wrap gap-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/register"}
                className="h-11 px-6 rounded-full bg-[#EFF6FF] text-[#081C54] text-xs font-semibold inline-flex items-center"
              >
                {isAuthenticated ? t("Buka dashboard", "Open dashboard") : t("Buat akun gratis", "Create free account")}
              </Link>
              <Link
                href={guardProtectedHref("/assessments", isAuthenticated)}
                className="h-11 px-4 rounded-full border border-white/30 bg-[#081C54]/55 text-xs font-medium text-white inline-flex items-center gap-1.5"
              >
                {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#DBEAFE]" />}
                <span>{t("Asesmen minat", "Assessments")}</span>
              </Link>
            </div>

            <p className="text-[11px] font-medium text-[#DBEAFE]">
              {t("Asesmen. Peta. Bukti.", "Assess. Map. Prove.")}
            </p>
          </div>

          <div className="relative z-10 flex justify-center pt-2">
            <HeroShowcaseCard isIndonesian={language === "id"} />
          </div>
        </section>

        <section className="bg-[#0640E5] text-white px-5 py-12 text-center space-y-4">
          <p className="text-base font-medium leading-relaxed text-balance">
            {t(
              "Menyatukan asesmen minat, pemetaan O*NET, rencana IDP, dan validasi pembimbing agar kesiapan karier terukur nyata.",
              "Connecting assessments, O*NET mapping, IDP sprints, and advisor review so readiness becomes measurable."
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {orbitNodes.map((n) => (
              <span key={n.code} className="rounded-full bg-white text-[#0640E5] px-3 py-1 text-[11px] font-semibold">
                {n.code} {n.label}
              </span>
            ))}
          </div>
        </section>

        <section className="bg-white px-5 py-10 space-y-4">
          <h2 className="text-xl font-semibold text-[#0B1220]">{t("5 Modul Inti", "5 Core Modules")}</h2>
          <div className="space-y-3">
            {moduleCards.map((c) => (
              <Link
                key={c.step}
                href={guardProtectedHref(c.href, isAuthenticated)}
                className="block rounded-xl border border-[#E2E8F0] bg-[#F4F6FB] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#0640E5]">
                  <span>{c.step}</span>
                  <span>{c.metric}</span>
                </div>
                <div className="text-sm font-semibold text-[#0B1220]">{c.title}</div>
                <p className="text-xs text-[#475569]">{c.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-[#F4F6FB] px-5 py-10 space-y-4 border-y border-[#E2E8F0]">
          <h2 className="text-lg font-semibold text-[#0B1220]">{t("Tahap Kematangan L1–L4", "L1–L4 Maturity Stages")}</h2>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {dialStages.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setMobileDialIdx(idx)}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  idx === mobileDialIdx
                    ? "bg-[#0640E5] text-white"
                    : "bg-white border border-[#E2E8F0] text-[#334155]"
                }`}
              >
                {st.code}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-[#0640E5]">
              <span>{dialStages[mobileDialIdx]?.code}</span>
              <span>{dialStages[mobileDialIdx]?.gate}</span>
            </div>
            <div className="text-sm font-semibold text-[#0B1220]">{dialStages[mobileDialIdx]?.title}</div>
            <p className="text-xs text-[#334155] leading-relaxed">{dialStages[mobileDialIdx]?.desc}</p>
          </div>
        </section>

        <section className="bg-[#081C54] text-white px-5 py-10 pb-24 space-y-4">
          <h2 className="text-xl font-semibold">{t("Mulai portofolio terukur", "Start your career dossier")}</h2>
          <p className="text-xs text-[#DBEAFE]">
            {t(
              "Akses asesmen, peta profesi O*NET, IDP, Skill Passport, dan bimbingan mentor.",
              "Access assessments, O*NET career maps, IDPs, Skill Passports, and advising."
            )}
          </p>
          <div className="flex gap-3">
            <Link href={isAuthenticated ? "/dashboard" : "/register"} className="h-9 px-4 rounded-full bg-[#0640E5] text-white text-xs font-semibold inline-flex items-center">
              {isAuthenticated ? t("Dashboard", "Dashboard") : t("Daftar gratis", "Register free")}
            </Link>
            {!isAuthenticated && (
              <Link href="/login" className="h-9 px-4 rounded-full border border-white/30 text-xs font-semibold inline-flex items-center">
                {t("Masuk", "Sign in")}
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
