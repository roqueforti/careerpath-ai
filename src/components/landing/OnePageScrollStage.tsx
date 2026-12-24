"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";
import {
  Briefcase as PhBriefcase,
  Compass as PhCompass,
  MapTrifold as PhMapTrifold,
  Medal as PhMedal,
  Target as PhTarget,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type {
  PublicOccupationPreview,
  PublicPlatformStats,
} from "@/lib/services/public-content.service";
import {
  LANDING_CHAPTER_TARGETS,
  RotatingDialReticle,
  resolveLandingChapter,
  useChapterAutoPlay,
  useMagneticChapterNavigation,
  usePinnedScrollProgress,
} from "@/components/landing/ScrollChoreography";
import { KoriCompanionBanner } from "@/components/KoriMascot";
import { KutubLogoMark } from "@/components/KutubLogoMark";

const HERO_CARD_STAGES = [
  {
    code: "L1",
    score: 28,
    roleId: "Eksplorasi Minat",
    roleEn: "Interest Discovery",
    axes: [0.54, 0.72, 0.46, 0.68, 0.42, 0.50],
  },
  {
    code: "L2",
    score: 54,
    roleId: "Perencanaan Jalur",
    roleEn: "Pathway Planning",
    axes: [0.64, 0.84, 0.52, 0.70, 0.56, 0.68],
  },
  {
    code: "L3",
    score: 76,
    roleId: "Data Engineer",
    roleEn: "Data Engineer",
    axes: [0.76, 0.94, 0.48, 0.60, 0.66, 0.84],
  },
  {
    code: "L4",
    score: 91,
    roleId: "Siap Rekrutmen",
    roleEn: "Industry Ready",
    axes: [0.84, 0.96, 0.58, 0.74, 0.76, 0.90],
  },
];

const HERO_AXIS_LABELS = ["R", "I", "A", "S", "E", "C"] as const;

function HeroShowcaseCard({
  isIndonesian,
  isActive = true,
}: {
  isIndonesian: boolean;
  isActive?: boolean;
}) {
  const [stageIdx, setStageIdx] = useState(2);
  const manualPickRef = useRef(false);

  useEffect(() => {
    if (!isActive) {
      manualPickRef.current = false;
      return;
    }
    if (manualPickRef.current) return;

    const timers = [
      setTimeout(() => !manualPickRef.current && setStageIdx(0), 60),
      setTimeout(() => !manualPickRef.current && setStageIdx(1), 520),
      setTimeout(() => !manualPickRef.current && setStageIdx(2), 1020),
    ];
    return () => timers.forEach(clearTimeout);
  }, [isActive]);

  const currentStage = HERO_CARD_STAGES[stageIdx] ?? HERO_CARD_STAGES[2];

  const cx = 100;
  const cy = 100;
  const maxR = 66;
  const labelR = 82;

  const toHexPoint = (radius: number, idx: number) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  };

  const pts = currentStage.axes.map((v, idx) => toHexPoint(maxR * v, idx));
  const polygonPoints = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const rings = [0.34, 0.67, 1].map((scale) =>
    HERO_AXIS_LABELS.map((_, idx) => {
      const p = toHexPoint(maxR * scale, idx);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ")
  );

  const dominantIdx = currentStage.axes.reduce(
    (best, val, idx, arr) => (val > arr[best] ? idx : best),
    0
  );

  return (
    <div className="relative flex flex-col w-[292px] sm:w-[320px] select-none px-2 py-2">
      <div
        className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(9,17,31,0.58)_0%,rgba(9,17,31,0.22)_60%,transparent_100%)]"
        aria-hidden="true"
      />

      <div className="relative space-y-4">
        {/* Clean Header without card box, gradient bar, or pill badge */}
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <h3 className="text-base font-medium tracking-tight text-white">
              {isIndonesian ? "Peta Potensi" : "Potential Map"}
            </h3>
            <p className="text-xs text-white/60 mt-0.5">
              O*NET 15-2051 · Holland RIASEC
            </p>
          </div>
          <div className="text-right tabular-nums shrink-0">
            <span className="font-mono text-xl font-medium text-white">{currentStage.score}</span>
            <span className="font-mono text-xs text-white/45">/100</span>
          </div>
        </div>

        {/* Crisp 6-Axis RIASEC Hexagonal Radar floating directly on scene */}
        <div className="flex items-center justify-center py-1">
          <svg className="h-48 w-48 overflow-visible" viewBox="0 0 200 200" fill="none" aria-hidden="true">
            {rings.map((ringPts, rIdx) => (
              <polygon
                key={rIdx}
                points={ringPts}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={rIdx === 2 ? 0.24 : 0.12}
                strokeWidth="1"
              />
            ))}

            {HERO_AXIS_LABELS.map((axisLabel, idx) => {
              const outer = toHexPoint(maxR, idx);
              const labelPos = toHexPoint(labelR, idx);
              const isDominant = idx === dominantIdx;
              return (
                <g key={axisLabel}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x.toFixed(1)}
                    y2={outer.y.toFixed(1)}
                    stroke="#FFFFFF"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                  />
                  <text
                    x={labelPos.x.toFixed(1)}
                    y={labelPos.y.toFixed(1)}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-mono text-[10px] font-semibold"
                    fill={isDominant ? "#FDE68A" : "rgba(255,255,255,0.68)"}
                  >
                    {axisLabel}
                  </text>
                </g>
              );
            })}

            <polygon
              points={polygonPoints}
              fill="rgba(239, 246, 255, 0.14)"
              stroke="#EFF6FF"
              strokeWidth="1.65"
              strokeLinejoin="round"
              style={{ transition: "all 320ms cubic-bezier(0.22, 1, 0.36, 1)" }}
            />

            {pts.map((pt, idx) => {
              const isDominant = idx === dominantIdx;
              return (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={isDominant ? "3.4" : "2.2"}
                  fill={isDominant ? "#FDE68A" : "#FFFFFF"}
                  fillOpacity={isDominant ? 1 : 0.85}
                  style={{ transition: "all 320ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                />
              );
            })}
          </svg>
        </div>

        {/* Hairline Target Readout */}
        <button
          type="button"
          onClick={() => {
            manualPickRef.current = true;
            setStageIdx((prev) => (prev + 1) % HERO_CARD_STAGES.length);
          }}
          className="w-full border-t border-white/15 pt-3 flex items-center justify-between text-left cursor-pointer group"
          title={isIndonesian ? "Klik untuk ganti tahap" : "Click to switch stage"}
        >
          <span className="text-sm font-medium text-white group-hover:text-[#DBEAFE] transition-colors">
            {currentStage.code} · {isIndonesian ? currentStage.roleId : currentStage.roleEn}
          </span>
          <span className="text-xs text-white/55">
            {isIndonesian ? "Ganti tahap" : "Cycle tier"}
          </span>
        </button>

        {/* Flat Architectural Hairline Tabs instead of nested pill box */}
        <div className="grid grid-cols-4 border-b border-white/15">
          {HERO_CARD_STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => {
                  manualPickRef.current = true;
                  setStageIdx(idx);
                }}
                className={`pb-2 text-xs font-mono cursor-pointer border-b-2 -mb-[1px] transition-colors ${
                  active
                    ? "border-[#EFF6FF] text-white font-semibold"
                    : "border-transparent text-white/55 hover:text-white/85 font-normal"
                }`}
              >
                {st.code}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-white/60 text-center pt-0.5">
          {isIndonesian ? "Terhubung ke O*NET dan KBJI" : "Aligned with O*NET and KBJI"}
        </p>
      </div>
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

  const [manualOrbitIdx, setManualOrbitIdx] = useState<{
    idx: number;
    chapter: number;
  } | null>(null);
  const [manualDialIdx, setManualDialIdx] = useState<{
    idx: number;
    chapter: number;
  } | null>(null);
  const [manualModulePage, setManualModulePage] = useState<{
    idx: number;
    chapter: number;
  } | null>(null);
  const [mobileDialIdx, setMobileDialIdx] = useState(1);
  const [expandedOccSlug, setExpandedOccSlug] = useState<string | null>(
    featuredOccupations[0]?.slug ?? null
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeChapter = resolveLandingChapter(progress);
  const snapToChapter = useMagneticChapterNavigation(
    stageRef,
    activeChapter,
    LANDING_CHAPTER_TARGETS
  );

  // Each chapter auto-plays its own animation from 0 -> 1 cleanly when entered
  const ch1Play = useChapterAutoPlay(activeChapter === 0, 2000);
  const ch2Play = useChapterAutoPlay(activeChapter === 1, 2800);
  const ch3Play = useChapterAutoPlay(activeChapter === 2, 3400);
  const ch4Play = useChapterAutoPlay(activeChapter === 3, 3400);
  const ch5Play = useChapterAutoPlay(activeChapter === 4, 1100);
  const ch6Play = useChapterAutoPlay(activeChapter === 5, 1100);

  const useManualOrbit =
    manualOrbitIdx !== null && manualOrbitIdx.chapter === activeChapter;
  const effectiveCh2Progress = useManualOrbit
    ? (manualOrbitIdx.idx + 1) / 3
    : ch2Play;

  const orbitRadius = 72;
  const orbitCircumference = 2 * Math.PI * orbitRadius;
  const orbitArc = orbitCircumference * Math.min(1, Math.max(0.08, effectiveCh2Progress));

  const moduleCards = [
    {
      step: "01",
      name: "Assess",
      icon: PhCompass,
      title: t("Asesmen Minat & Potensi", "Interest & Competency Testing"),
      metric: t("6 Dimensi RIASEC", "6 RIASEC Axes"),
      desc: t(
        "Skoring psikometri deterministik dengan simpan draf otomatis dan riwayat lengkap.",
        "Validated psychometric scoring with draft persistence and attempt history."
      ),
      href: "/assessments",
    },
    {
      step: "02",
      name: "Map",
      icon: PhMapTrifold,
      title: t("Peta Okupasi Baku", "Standard Occupation Map"),
      metric: `${stats.occupationsCount}+ O*NET`,
      desc: t(
        "Bandingkan kecocokan profesi dari minat, skill, riwayat akademik, dan portofolio.",
        "Rank occupation fit across interests, skills, academics, and verified proof."
      ),
      href: "/career-map",
    },
    {
      step: "03",
      name: "Develop",
      icon: PhTarget,
      title: t("Rencana Aksi IDP", "Individual Development Plan"),
      metric: t("Analisis Celah Skill", "Skill-Gap Plan"),
      desc: t(
        "Ubah celah kompetensi menjadi target belajar mingguan yang terukur jelas.",
        "Turn competency gaps into scheduled weekly milestones with clear targets."
      ),
      href: "/development-plans",
    },
    {
      step: "04",
      name: "Prove",
      icon: PhMedal,
      title: t("Digital Skill Passport", "Digital Skill Passport"),
      metric: t("Validasi Pembimbing", "Advisor Verified"),
      desc: t(
        "Unggah bukti proyek dan sertifikat dengan pemeriksaan keamanan dan tinjauan mentor.",
        "Upload project artifacts and credentials with advisor verification."
      ),
      href: "/portfolio",
    },
    {
      step: "05",
      name: "Match",
      icon: PhBriefcase,
      title: t("Peluang Magang & Beasiswa", "Internships & Scholarships"),
      metric: `${stats.opportunitiesCount}+ ${t("Peluang", "Roles")}`,
      desc: t(
        "Rekomendasi peluang yang dihitung langsung dari bukti Skill Passport Anda.",
        "Opportunity recommendations powered directly by your verified Skill Passport."
      ),
      href: "/opportunities",
    },
  ];

  const autoModuleHighlight = Math.min(4, Math.floor(ch3Play * 4.99));
  const useManualModule =
    manualModulePage !== null && manualModulePage.chapter === activeChapter;
  const activeModuleCardIdx = useManualModule
    ? manualModulePage.idx
    : autoModuleHighlight;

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
      gate: t("Asesmen selesai", "Assessment done"),
    },
    {
      step: "02",
      code: "L2 Plan",
      value: "30 - 59",
      label: "SMA / SMK",
      title: t("Penentuan target dan jalur studi", "Career target & study plan"),
      desc: t(
        "Memilih sasaran profesi di Map, membandingkan prodi, dan memetakan celah keahlian.",
        "Set occupation targets in Map, compare study pathways, and identify skill gaps."
      ),
      gate: t("Target karier dipilih", "Target saved"),
    },
    {
      step: "03",
      code: "L3 Develop",
      value: "60 - 84",
      label: "Mahasiswa",
      title: t("Eksekusi IDP dan dokumentasi karya", "IDP sprints & proof"),
      desc: t(
        "Menyelesaikan minimal separuh aktivitas IDP serta mengunggah artefak awal ke Skill Passport.",
        "Complete at least 50% of IDP milestones and attach initial artifacts."
      ),
      gate: t("Progres IDP >= 50%", "IDP >= 50% + proof"),
    },
    {
      step: "04",
      code: "L4 Ready",
      value: "85 - 100",
      label: "Tingkat Akhir",
      title: t("Validasi penuh Skill Passport", "Advisor-verified passport"),
      desc: t(
        "Portofolio disetujui pembimbing dengan progres IDP melampaui 80% dan siap melamar.",
        "Portfolio verified by human advisors alongside over 80% IDP progress."
      ),
      gate: t("2+ bukti disetujui", "2+ verified proofs"),
    },
    {
      step: "05",
      code: "Match Ready",
      value: "89% Fit",
      label: "Industri",
      title: t("Pencocokan peluang terukur", "Evidence-ranked matching"),
      desc: t(
        "Kelayakan ke magang, beasiswa, dan rekrutmen dihitung transparan dari Skill Passport.",
        "Eligibility for internships, scholarships, and roles calculated from verified proof."
      ),
      gate: t("Terhubung ke Match", "Connected to Match"),
    },
  ];

  const autoDialIdx = Math.min(4, Math.floor(ch4Play * 4.99));
  const useManualDial =
    manualDialIdx !== null && manualDialIdx.chapter === activeChapter;
  const activeDialIndex = useManualDial ? manualDialIdx.idx : autoDialIdx;
  const activeDial = dialStages[activeDialIndex] ?? dialStages[0];

  const faqs = [
    {
      q: t(
        "Bagaimana kenaikan tahap L1 sampai L4 dihitung?",
        "How are L1 through L4 career maturity levels calculated?"
      ),
      a: t(
        "Kematangan dihitung nyata dari hasil asesmen, target karier terpilih, penyelesaian IDP, serta bukti karya yang divalidasi pembimbing.",
        "Maturity computes strictly from completed assessments, saved targets, IDP milestones, and advisor-verified artifacts."
      ),
    },
    {
      q: t(
        "Apakah AI Career Mentor mengarang pengalaman pengguna?",
        "Does AI Career Mentor invent user achievements?"
      ),
      a: t(
        "Tidak. AI hanya merujuk pada profil, skor RIASEC, progres IDP, dan berkas portofolio sah milik akun Anda.",
        "No. AI strictly reads your authorized profile, RIASEC scores, IDP progress, and verified portfolio records."
      ),
    },
    {
      q: t(
        "Bagaimana keamanan berkas Skill Passport dijaga?",
        "How are Skill Passport documents protected?"
      ),
      a: t(
        "Berkas lolos pemeriksaan tipe file dan batas ukuran, disimpan privat, serta hanya dapat dibuka pemilik akun dan pembimbing terkait.",
        "Uploaded artifacts undergo file-type and size checks, live in private storage, and stay scoped to authorized owners and advisors."
      ),
    },
  ];

  const orbitNodes = [
    { code: "01", label: t("Asesmen RIASEC", "RIASEC Testing"), at: 0.12 },
    { code: "02", label: t("Peta dan IDP", "Career Map & IDP"), at: 0.42 },
    { code: "03", label: t("Skill Passport", "Skill Passport"), at: 0.72 },
  ];

  const activeOrbitIndex = useManualOrbit
    ? manualOrbitIdx.idx
    : ch2Play >= 0.72
    ? 2
    : ch2Play >= 0.36
    ? 1
    : 0;
  const activeOrbitNode = orbitNodes[activeOrbitIndex] ?? orbitNodes[0];

  const chapterRailLabels = [
    t("Beranda", "Intro"),
    t("Misi", "Mission"),
    t("Modul", "Modules"),
    t("Tahap L1-L4", "Maturity"),
    t("Ekosistem", "Ecosystem"),
    t("Mulai", "Start"),
  ];

  return (
    <div id="home" className="relative bg-[#09111F] text-white">
      {/* ===================================================================== */}
      {/* DESKTOP (lg+): CINEMA EDITORIAL 1-PAGE SCROLLYTELLING STAGE            */}
      {/* ===================================================================== */}
      <div id="landing-stage" ref={stageRef} className="hidden lg:block relative h-[560vh]">
        <div id="ch-orbit" className="absolute top-[25%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-pipeline" className="absolute top-[43%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-dial" className="absolute top-[62%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-ecosystem" className="absolute top-[80%] h-px w-px pointer-events-none" aria-hidden="true" />
        <div id="ch-closing" className="absolute top-[96%] h-px w-px pointer-events-none" aria-hidden="true" />

        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <nav
            aria-label={t("Navigasi Section Magnetik", "Magnetic Section Navigation")}
            className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5"
          >
            {chapterRailLabels.map((label, idx) => {
              const active = idx === activeChapter;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => snapToChapter(idx)}
                  aria-label={label}
                  aria-current={active ? "step" : undefined}
                  title={label}
                  className="group p-1 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      active
                        ? "w-1.5 h-6 bg-[#FDE68A] shadow-[0_0_10px_rgba(253,230,138,0.65)]"
                        : "w-1.5 h-1.5 bg-white/35 group-hover:bg-white/80 group-hover:scale-125"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
          {/* CHAPTER 01: Luminous Hero Portrait + Vertical Telemetry + Cobalt Card */}
          <section
            aria-hidden={activeChapter !== 0}
            className={`absolute inset-0 bg-[#09111F] pt-16 pb-10 flex items-center transition-opacity duration-500 ${
              activeChapter === 0
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/hero-careerpath-bg.jpg"
              alt={t("Pelajar Kutub di ruang belajar modern", "Kutub student in modern study studio")}
              fill
              priority
              loading="eager"
              unoptimized
              sizes="100vw"
              className="object-cover object-center select-none"
              style={{
                transform: `scale(${1.05 - ch1Play * 0.05})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/78 via-[#09111F]/22 to-[#09111F]/28"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/62 via-transparent to-[#09111F]/35"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              <div
                className="hidden xl:flex col-span-2 flex-col justify-center gap-10"
                style={{
                  opacity: Math.min(1, ch1Play * 2.2),
                  transform: `translateY(${Math.round((1 - Math.min(1, ch1Play * 1.8)) * 12)}px)`,
                }}
              >
                <div>
                  <div className="text-3xl font-medium tracking-tight text-white">5</div>
                  <div className="text-xs text-white/75 mt-1">{t("Alur terpadu", "Core modules")}</div>
                </div>
                <div>
                  <div className="text-3xl font-medium tracking-tight text-white tabular-nums">
                    {stats.occupationsCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-white/75 mt-1">{t("Okupasi O*NET", "O*NET roles")}</div>
                </div>
                <div>
                  <div className="text-3xl font-medium tracking-tight text-[#FDE68A]">L1–L4</div>
                  <div className="text-xs text-white/75 mt-1">{t("Tingkat kesiapan", "Maturity tiers")}</div>
                </div>
              </div>

              <div
                className="col-span-7 xl:col-span-6 space-y-7"
                style={{
                  transform: `translateY(${Math.round((1 - ch1Play) * 14)}px)`,
                }}
              >
                <h1 className="text-[3.75rem] xl:text-[4.65rem] font-medium tracking-[-0.035em] leading-[1.1] text-white overflow-visible">
                  <span className="block kutub-word-reveal" style={{ animationDelay: "40ms" }}>
                    {t("Bangun", "Shape your")}
                  </span>
                  <span className="block kutub-word-reveal" style={{ animationDelay: "140ms" }}>
                    {t("kesiapan karier", "verified")}
                  </span>
                  <span
                    className="block kutub-text-shimmer"
                    style={{ animationDelay: "250ms" }}
                  >
                    {t("yang nyata", "career path")}
                  </span>
                </h1>

                <div className="flex flex-wrap items-center gap-3.5">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="h-12 px-8 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-sm font-semibold inline-flex items-center gap-2 shadow-[0_14px_36px_rgba(9,17,31,0.45)] transition-colors"
                      >
                        <span>{t("Buka dashboard saya", "Open dashboard")}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/assessments"
                        className="h-12 px-6 rounded-full border border-white/30 bg-[#09111F]/40 hover:bg-[#09111F]/70 backdrop-blur-md text-white text-sm font-medium inline-flex items-center transition-colors"
                      >
                        {t("Asesmen minat", "Assessments")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        className="h-11 px-7 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-sm font-semibold inline-flex items-center shadow-[0_14px_36px_rgba(6,64,229,0.35)] transition-colors"
                      >
                        {t("Mulai sekarang", "Get started")}
                      </Link>
                      <a
                        href="#ch-orbit"
                        onClick={(e) => {
                          e.preventDefault();
                          snapToChapter(1);
                        }}
                        className="h-11 px-5 rounded-xl border border-white/25 bg-[#101D36]/80 hover:bg-[#101D36] backdrop-blur-md text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
                      >
                        <span>{t("Jelajahi alur", "Explore flow")}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>

                <div className="max-w-md pt-1">
                  <KoriCompanionBanner
                    seamless
                    badge="Kori · Navigator"
                    step={6}
                    message={t(
                      "Asesmen RIASEC, peta okupasi O*NET & KBJI, hingga Skill Passport dalam satu alur.",
                      "RIASEC assessments, O*NET & KBJI mapping, and Skill Passport in one guided path."
                    )}
                  />
                </div>
              </div>

              <div
                className="col-span-5 xl:col-span-4 flex justify-end"
                style={{
                  opacity: Math.min(1, 0.3 + ch1Play * 1.4),
                  transform: `translateY(${Math.round((1 - ch1Play) * 18)}px)`,
                }}
              >
                <HeroShowcaseCard
                  isIndonesian={language === "id"}
                  isActive={activeChapter === 0}
                />
              </div>
            </div>
          </section>

          {/* CHAPTER 02: Luminous Atrium Mission Moment */}
          <section
            aria-hidden={activeChapter !== 1}
            className={`absolute inset-0 bg-[#09111F] pt-16 pb-10 flex items-center transition-opacity duration-500 ${
              activeChapter === 1
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/bg-orbit-atrium.jpg"
              alt={t("Atrium bimbingan karier malam hari", "Evening career guidance atrium")}
              fill
              priority
              loading="eager"
              unoptimized
              sizes="100vw"
              className="object-cover object-center select-none"
              style={{
                transform: `scale(${1.05 - ch2Play * 0.04})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/84 via-[#09111F]/34 to-[#09111F]/54"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/80 via-transparent to-[#09111F]/35"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              <div className="hidden xl:flex col-span-2 flex-col justify-center gap-10">
                {orbitNodes.map((n, idx) => {
                  const lit = idx <= activeOrbitIndex;
                  return (
                    <button
                      key={n.code}
                      type="button"
                      onClick={() => setManualOrbitIdx({ idx, chapter: 1 })}
                      className="text-left group cursor-pointer"
                    >
                      <div className={`text-2xl font-medium tracking-tight transition-colors ${lit ? "text-[#FDE68A]" : "text-white/35 group-hover:text-white/70"}`}>
                        {n.code}
                      </div>
                      <div className={`text-xs mt-1 transition-colors ${lit ? "text-white/90" : "text-white/40 group-hover:text-white/70"}`}>
                        {n.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="col-span-7 xl:col-span-6 space-y-6">
                <h2 className="text-[3.25rem] xl:text-[4.15rem] font-medium tracking-[-0.035em] leading-[1.02] text-white">
                  <span className="block">{t("Bukan menebak", "No guesswork.")}</span>
                  <span className="block">{t("jurusan, melainkan", "Every milestone")}</span>
                  <span className="block text-[#DBEAFE]">{t("bukti kesiapan.", "proves growth.")}</span>
                </h2>

                <p className="text-sm sm:text-base text-white/80 max-w-md leading-relaxed">
                  {t(
                    "Setiap asesmen, sasaran profesi, rencana belajar, dan unggahan portofolio mengalir dalam satu catatan kemajuan yang utuh.",
                    "Every assessment, target career, study sprint, and verified artifact stays connected inside one continuous record."
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  {orbitNodes.map((node, idx) => {
                    const lit = idx <= activeOrbitIndex;
                    return (
                      <button
                        key={node.code}
                        type="button"
                        onClick={() => setManualOrbitIdx({ idx, chapter: 1 })}
                        className={`rounded-full px-4 py-1.5 text-xs font-medium border backdrop-blur-md transition-colors cursor-pointer ${
                          lit
                            ? "bg-[#EFF6FF] text-[#09111F] border-white font-semibold"
                            : "bg-[#09111F]/45 text-white/75 border-white/20 hover:bg-white/12"
                        }`}
                      >
                        {node.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-5 xl:col-span-4 flex justify-end">
                <div className="relative flex flex-col w-[292px] sm:w-[320px] select-none px-2 py-2">
                  <div
                    className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(9,17,31,0.62)_0%,rgba(9,17,31,0.24)_60%,transparent_100%)]"
                    aria-hidden="true"
                  />

                  <div className="relative space-y-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <h3 className="text-base font-medium tracking-tight text-white">
                          {t("Lingkar Kesiapan", "Readiness Loop")}
                        </h3>
                        <p className="text-xs text-white/60 mt-0.5">
                          {t("Sinkronisasi Lintas Modul", "Cross-Module Telemetry")}
                        </p>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <span className="font-mono text-xl font-medium text-[#FDE68A]">
                          {Math.round(effectiveCh2Progress * 100)}
                        </span>
                        <span className="font-mono text-xs text-white/50">%</span>
                      </div>
                    </div>

                    <div className="relative flex items-center justify-center py-1">
                      <svg className="h-48 w-48 overflow-visible" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                        <g className="-rotate-90 origin-center">
                          <circle
                            cx="90"
                            cy="90"
                            r={orbitRadius}
                            stroke="#FFFFFF"
                            strokeOpacity="0.16"
                            strokeWidth="1.5"
                          />
                          <circle
                            cx="90"
                            cy="90"
                            r={orbitRadius - 14}
                            stroke="#93C5FD"
                            strokeOpacity="0.22"
                            strokeWidth="1"
                            strokeDasharray="3 5"
                          />
                          <circle
                            cx="90"
                            cy="90"
                            r={orbitRadius}
                            stroke="#FDE68A"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray={orbitCircumference}
                            strokeDashoffset={orbitCircumference - orbitArc}
                            style={{ transition: "stroke-dashoffset 140ms linear" }}
                          />
                        </g>
                        {orbitNodes.map((n, idx) => {
                          const angle = -Math.PI / 2 + (idx * Math.PI * 2) / 3;
                          const nx = 90 + Math.cos(angle) * orbitRadius;
                          const ny = 90 + Math.sin(angle) * orbitRadius;
                          const reached = idx <= activeOrbitIndex;
                          return (
                            <circle
                              key={n.code}
                              cx={nx}
                              cy={ny}
                              r={reached ? 4 : 2.5}
                              fill={reached ? "#FDE68A" : "rgba(255,255,255,0.45)"}
                              style={{ transition: "all 260ms ease-out" }}
                            />
                          );
                        })}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                        <span className="font-mono text-2xl font-medium tracking-tight text-white">
                          {activeOrbitNode.code}
                        </span>
                        <span className="text-xs text-[#DBEAFE] mt-1">
                          {activeOrbitNode.label}
                        </span>
                      </div>
                    </div>

                    <div className="w-full border-t border-white/15 pt-3 flex items-center justify-between text-left">
                      <span className="text-sm font-medium text-white">
                        {activeOrbitNode.code} · {activeOrbitNode.label}
                      </span>
                      <span className="text-xs text-white/55">
                        {t("Alur aktif", "Active phase")}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 border-b border-white/15">
                      {orbitNodes.map((node, idx) => {
                        const active = idx === activeOrbitIndex;
                        return (
                          <button
                            key={node.code}
                            type="button"
                            onClick={() => setManualOrbitIdx({ idx, chapter: 1 })}
                            className={`pb-2 text-xs font-mono cursor-pointer border-b-2 -mb-[1px] transition-colors ${
                              active
                                ? "border-[#EFF6FF] text-white font-semibold"
                                : "border-transparent text-white/55 hover:text-white/85 font-normal"
                            }`}
                          >
                            {node.code}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs text-white/60 text-center pt-0.5">
                      {t("Minat → Peta → Aksi → Bukti", "Interest → Map → Sprint → Proof")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 03: Studio Showcase Stage for All 5 Modules */}
          <section
            aria-hidden={activeChapter !== 2}
            className={`absolute inset-0 bg-[#09111F] pt-16 pb-10 flex items-center transition-opacity duration-500 ${
              activeChapter === 2
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/stage-workbench-bg.jpg"
              alt={t("Meja kerja studio malam Kutub", "Evening architectural career studio")}
              fill
              priority
              loading="eager"
              unoptimized
              sizes="100vw"
              className="object-cover object-center select-none"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/80 via-[#09111F]/34 to-[#09111F]/54"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 space-y-6">
              <div className="flex items-end justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-[2.75rem] xl:text-[3.4rem] font-medium text-white tracking-[-0.03em] leading-[1.04]">
                    {t("Lima tahap berurutan.", "Five connected stages.")}
                    <span className="block text-[#DBEAFE]">
                      {t("Dari potensi hingga peluang.", "From insight to placement.")}
                    </span>
                  </h2>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="rounded-full border border-white/24 bg-[#0B1426]/82 backdrop-blur-md px-4 py-2 text-xs font-mono text-white/90">
                    {moduleCards[activeModuleCardIdx]?.step} · {moduleCards[activeModuleCardIdx]?.name}
                  </span>
                  <Link
                    href={isAuthenticated ? "/assessments" : "/architecture"}
                    className="h-11 px-6 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 shadow-lg transition-colors"
                  >
                    <span>{isAuthenticated ? t("Jelajahi modul", "Explore modules") : t("Lihat arsitektur", "View architecture")}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Connected 5-stage horizontal timeline bar */}
              <div className="relative grid grid-cols-5 gap-4 pt-1">
                <div className="pointer-events-none absolute top-[18px] left-[10%] right-[10%] h-px bg-white/18" aria-hidden="true">
                  <div
                    className="h-full bg-[#FDE68A] transition-all duration-500"
                    style={{ width: `${(activeModuleCardIdx / 4) * 100}%` }}
                  />
                </div>
                {moduleCards.map((card, i) => {
                  const passed = i <= activeModuleCardIdx;
                  const current = i === activeModuleCardIdx;
                  return (
                    <button
                      key={`step-${card.step}`}
                      type="button"
                      onClick={() => setManualModulePage({ idx: i, chapter: 2 })}
                      className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-none"
                    >
                      <span
                        className={`h-7 px-3 rounded-full text-[11px] font-mono font-semibold inline-flex items-center border transition-all duration-300 ${
                          current
                            ? "bg-[#FDE68A] text-[#09111F] border-[#FDE68A] scale-105 shadow-[0_0_16px_rgba(253,230,138,0.38)]"
                            : passed
                            ? "bg-[#0B1426] text-[#FDE68A] border-[#FDE68A]/50"
                            : "bg-[#0B1426]/85 text-white/65 border-white/20 group-hover:text-white"
                        }`}
                      >
                        {card.step}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* All 5 connected stages rendered side-by-side without edge clipping */}
              <div className="grid grid-cols-5 gap-4">
                {moduleCards.map((card, i) => {
                  const highlighted = i === activeModuleCardIdx;
                  const StageIcon = card.icon;
                  return (
                    <Link
                      key={card.step}
                      href={isAuthenticated ? card.href : "/architecture"}
                      onMouseEnter={() => setManualModulePage({ idx: i, chapter: 2 })}
                      className={`group rounded-2xl border p-5 min-h-[256px] flex flex-col justify-between transition-all duration-300 ${
                        highlighted
                          ? "bg-[#EFF6FF] text-[#09111F] border-white shadow-[0_22px_54px_rgba(9,17,31,0.55)] -translate-y-1.5"
                          : "bg-[#101D36]/86 hover:bg-[#152544]/94 text-white border-white/22 backdrop-blur-xl shadow-[0_14px_34px_rgba(3,8,22,0.45)]"
                      }`}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`h-8 w-8 rounded-xl inline-flex items-center justify-center border transition-colors ${
                                highlighted
                                  ? "bg-[#0640E5] text-white border-[#0640E5]"
                                  : "bg-white/10 text-[#93C5FD] border-white/18"
                              }`}
                            >
                              <StageIcon weight="duotone" className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span
                              className={`text-xs font-bold uppercase tracking-wider ${
                                highlighted ? "text-[#0640E5]" : "text-white"
                              }`}
                            >
                              {card.name}
                            </span>
                          </div>
                          <span
                            className={`text-[11px] font-mono font-semibold ${
                              highlighted ? "text-[#09111F]/65" : "text-[#FDE68A]"
                            }`}
                          >
                            {card.step}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h3
                            className={`text-base font-semibold leading-snug ${
                              highlighted ? "text-[#09111F]" : "text-white"
                            }`}
                          >
                            {card.title}
                          </h3>
                          <p
                            className={`text-xs leading-relaxed ${
                              highlighted ? "text-[#334155]" : "text-white/82"
                            }`}
                          >
                            {card.desc}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-4">
                        <div
                          className={`text-[11px] font-semibold ${
                            highlighted ? "text-[#1D4ED8]" : "text-[#FDE68A]"
                          }`}
                        >
                          {card.metric}
                        </div>
                        <div
                          className={`pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                            highlighted
                              ? "border-[#09111F]/12 text-[#09111F]"
                              : "border-white/16 text-white/95"
                          }`}
                        >
                          <span>{isAuthenticated ? t("Buka modul", "Open module") : t("Pelajari", "Explore")}</span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-4 text-xs sm:text-sm text-white/90 pt-1">
                <div className="flex flex-wrap items-center gap-6">
                  <span className="rounded-full bg-[#0B1426]/75 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-white font-semibold mr-1.5">
                      {stats.occupationsCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Okupasi O*NET & KBJI", "O*NET & KBJI occupations")}
                  </span>
                  <span className="rounded-full bg-[#0B1426]/75 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-white font-semibold mr-1.5">
                      {stats.competenciesCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Unit kompetensi", "Competency units")}
                  </span>
                  <span className="rounded-full bg-[#0B1426]/75 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-[#FDE68A] font-semibold mr-1.5">
                      {stats.opportunitiesCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Peluang terbuka", "Active opportunities")}
                  </span>
                </div>
                <span className="text-xs text-white/70 hidden xl:inline">
                  {t("Sorot atau klik tahap 01–05 untuk pratinjau", "Hover or select stages 01–05")}
                </span>
              </div>
            </div>
          </section>

          {/* CHAPTER 04: Hero-Grade Maturity Stage + Statement & Luminous Cobalt Dial */}
          <section
            aria-hidden={activeChapter !== 3}
            className={`absolute inset-0 bg-[#09111F] pt-16 pb-10 flex items-center transition-opacity duration-500 ${
              activeChapter === 3
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/bg-dial-studio.jpg"
              alt={t("Ruang evaluasi kesiapan karier", "Career maturity evaluation space")}
              fill
              priority
              loading="eager"
              unoptimized
              sizes="100vw"
              className="object-cover object-right select-none"
              style={{
                transform: `scale(${1.04 + ch4Play * 0.04})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/84 via-[#09111F]/38 to-[#09111F]/44"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/65 via-transparent to-[#09111F]/35"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              <div className="hidden xl:flex col-span-2 flex-col justify-center gap-6">
                {dialStages.map((st, idx) => {
                  const active = idx === activeDialIndex;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setManualDialIdx({ idx, chapter: 3 })}
                      className="text-left group cursor-pointer"
                    >
                      <div
                        className={`text-xl font-medium tracking-tight transition-colors ${
                          active ? "text-[#FDE68A]" : "text-white/40 group-hover:text-white/75"
                        }`}
                      >
                        {st.code}
                      </div>
                      <div
                        className={`text-xs mt-0.5 transition-colors ${
                          active ? "text-white/90" : "text-white/40 group-hover:text-white/65"
                        }`}
                      >
                        {st.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="col-span-7 xl:col-span-6 space-y-6">
                <div key={activeDial.step} className="animate-stageSwitch space-y-4">
                  <div className="flex flex-wrap gap-1.5 xl:hidden">
                    {dialStages.map((st, idx) => (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => setManualDialIdx({ idx, chapter: 3 })}
                        className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                          idx === activeDialIndex
                            ? "bg-[#EFF6FF] text-[#09111F]"
                            : "bg-white/12 text-white/80"
                        }`}
                      >
                        {st.code}
                      </button>
                    ))}
                  </div>

                  <h2 className="text-[3.1rem] xl:text-[4rem] font-medium tracking-[-0.035em] leading-[1.01] text-white">
                    {activeDial.title}
                  </h2>

                  <p className="text-sm sm:text-base text-white/82 leading-relaxed max-w-lg">
                    {activeDial.desc}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={isAuthenticated ? "/career-map" : "/architecture"}
                    className="h-12 px-7 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-sm font-semibold inline-flex items-center gap-2 shadow-lg transition-colors"
                  >
                    <span>{isAuthenticated ? t("Buka peta okupasi", "Browse career map") : t("Detail metrik L1–L4", "Explore L1–L4 model")}</span>
                  </Link>
                  <span className="rounded-full border border-white/25 bg-[#09111F]/50 backdrop-blur-md px-4 py-2.5 text-xs font-medium text-[#FDE68A]">
                    {activeDial.gate}
                  </span>
                </div>

                {featuredOccupations.length > 0 && (
                  <div className="max-w-lg divide-y divide-white/15 border-y border-white/15">
                    {featuredOccupations.slice(0, 2).map((occ) => {
                      const open = expandedOccSlug === occ.slug;
                      return (
                        <div key={occ.id}>
                          <button
                            type="button"
                            onClick={() => setExpandedOccSlug(open ? null : occ.slug)}
                            className="w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <span className="text-xs font-medium text-white">
                              {occ.title}{" "}
                              <span className="text-white/55 font-mono ml-1.5">
                                {occ.onetCode || occ.category}
                              </span>
                            </span>
                            {open ? (
                              <Minus className="h-3.5 w-3.5 text-[#FDE68A] shrink-0" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 text-white/60 shrink-0" />
                            )}
                          </button>
                          {open && (
                            <div className="pb-2.5 flex items-center justify-between gap-3">
                              <span className="text-xs text-white/75 line-clamp-1">{occ.description}</span>
                              <Link
                                href={isAuthenticated ? `/career-map/${occ.slug}` : "/architecture"}
                                className="shrink-0 text-xs font-semibold text-[#EFF6FF] hover:underline"
                              >
                                {isAuthenticated ? t("Lihat", "Inspect") : t("Pelajari", "Details")}
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="col-span-5 xl:col-span-4 flex justify-end">
                <div className="relative flex flex-col w-[292px] sm:w-[320px] select-none px-2 py-2">
                  <div
                    className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(9,17,31,0.62)_0%,rgba(9,17,31,0.24)_60%,transparent_100%)]"
                    aria-hidden="true"
                  />

                  <div className="relative space-y-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <h3 className="text-base font-medium tracking-tight text-white">
                          {t("Kematangan L1–L4", "L1–L4 Maturity")}
                        </h3>
                        <p className="text-xs text-white/60 mt-0.5">
                          {t("Skoring Berbasis Bukti", "Deterministic Proof Scoring")}
                        </p>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <span className="font-mono text-xl font-medium text-white">
                          0{activeDialIndex + 1}
                        </span>
                        <span className="font-mono text-xs text-white/45">/05</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center py-1">
                      <RotatingDialReticle
                        variant="cobalt"
                        progress={useManualDial ? manualDialIdx.idx / 4 : ch4Play}
                        activeIndex={activeDialIndex}
                        centerValue={activeDial.value}
                        centerLabel={activeDial.code}
                      />
                    </div>

                    <div className="w-full border-t border-white/15 pt-3 flex items-center justify-between text-left gap-2">
                      <span className="text-sm font-medium text-white truncate">
                        {activeDial.code}
                      </span>
                      <span className="text-xs text-[#FDE68A] shrink-0">
                        {activeDial.gate}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 border-b border-white/15">
                      {dialStages.map((st, idx) => {
                        const active = idx === activeDialIndex;
                        return (
                          <button
                            key={st.step}
                            type="button"
                            onClick={() => setManualDialIdx({ idx, chapter: 3 })}
                            className={`pb-2 text-xs font-mono cursor-pointer border-b-2 -mb-[1px] transition-colors ${
                              active
                                ? "border-[#EFF6FF] text-white font-semibold"
                                : "border-transparent text-white/55 hover:text-white/85 font-normal"
                            }`}
                          >
                            {idx < 4 ? `L${idx + 1}` : "Fit"}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs text-white/60 text-center pt-0.5">
                      {t("Diperbarui dari progres nyata", "Calculated from real progress")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 05: Mentor Lounge Stage + Minimalist Dual Track & FAQ */}
          <section
            aria-hidden={activeChapter !== 4}
            className={`absolute inset-0 bg-[#09111F] pt-16 pb-10 flex items-center transition-opacity duration-500 ${
              activeChapter === 4
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/stage-mentor-bg.jpg"
              alt={t("Ekosistem mentoring dosen dan guru BK", "Academic mentoring and advising space")}
              fill
              priority
              loading="eager"
              unoptimized
              sizes="100vw"
              className="object-cover object-center select-none"
              style={{
                transform: `scale(${1.04 - ch5Play * 0.04})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/88 via-[#09111F]/55 to-[#09111F]/68"
              aria-hidden="true"
            />

            <div
              className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-10 items-center"
              style={{
                opacity: Math.min(1, 0.25 + ch5Play * 1.25),
                transform: `translateY(${Math.round((1 - ch5Play) * 14)}px)`,
              }}
            >
              <div className="col-span-6 space-y-7">
                <h2 className="text-[3.1rem] xl:text-[3.9rem] font-medium text-white tracking-[-0.035em] leading-[1.03]">
                  <span className="block">{t("Didampingi AI.", "Guided by AI.")}</span>
                  <span className="block text-[#DBEAFE]">{t("Disahkan mentor.", "Verified by mentors.")}</span>
                </h2>

                <div className="divide-y divide-white/15 border-y border-white/15">
                  {faqs.map((item, idx) => {
                    const open = openFaqIdx === idx;
                    return (
                      <div key={item.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(open ? null : idx)}
                          aria-expanded={open}
                          className="w-full py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <span className="text-sm font-medium text-white">{item.q}</span>
                          <span className="text-[#FDE68A] shrink-0">
                            {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </span>
                        </button>
                        {open && (
                          <p className="pb-3.5 text-xs text-white/75 leading-relaxed pr-6">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-6 grid grid-cols-1 gap-5">
                <div className="rounded-[26px] bg-[#09111F]/65 backdrop-blur-xl border border-white/20 p-7 flex items-center justify-between gap-6">
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-medium text-white">
                      {t("AI Career Mentor & IDP", "AI Career Mentor & IDP")}
                    </h3>
                    <p className="text-xs text-white/75 leading-relaxed max-w-xs">
                      {t(
                        "Latihan wawancara, ulasan CV terarah, dan penyusunan langkah belajar mingguan.",
                        "Interview prep, CV reviews, and weekly action plans grounded in your profile."
                      )}
                    </p>
                  </div>
                  <Link
                    href={isAuthenticated ? "/ai-mentor" : "/architecture"}
                    className="shrink-0 h-11 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{isAuthenticated ? t("Buka AI Mentor", "Open Mentor") : t("Cara kerja AI", "How AI works")}</span>
                  </Link>
                </div>

                <div className="rounded-[22px] bg-[#0B1426]/82 backdrop-blur-xl border border-[#93C5FD]/35 p-7 flex items-center justify-between gap-6">
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-medium text-white">
                      {t("Portal Pembimbing & Institusi", "Advisor & Institution Portal")}
                    </h3>
                    <p className="text-xs text-white/85 leading-relaxed max-w-xs">
                      {t(
                        "Validasi bukti Skill Passport dan tinjauan kesiapan mahasiswa oleh guru BK maupun dosen.",
                        "Advisor validation of Skill Passports and cohort readiness insights."
                      )}
                    </p>
                  </div>
                  <Link
                    href={isAuthenticated ? "/mentoring" : "/architecture"}
                    className="shrink-0 h-11 px-5 rounded-full bg-white hover:bg-[#EFF6FF] text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{isAuthenticated ? t("Buka Portal", "Open Portal") : t("Skema mentoring", "Mentoring model")}</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 06: Closing Horizon + Monumental Display Type */}
          <section
            aria-hidden={activeChapter !== 5}
            className={`absolute inset-0 bg-[#09111F] text-white pt-16 pb-10 flex flex-col justify-between transition-opacity duration-500 ${
              activeChapter === 5
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src="/bg-closing-horizon.jpg"
              alt={t("Panorama cakrawala malam Kutub", "Kutub night horizon skyline")}
              fill
              priority
              loading="eager"
              unoptimized
              sizes="100vw"
              className="object-cover object-center opacity-60 select-none"
              style={{
                transform: `scale(${1.05 - ch6Play * 0.05})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/90 via-[#09111F]/50 to-[#09111F]/68"
              aria-hidden="true"
            />

            <div
              className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 my-auto space-y-12"
              style={{
                opacity: Math.min(1, 0.25 + ch6Play * 1.25),
                transform: `translateY(${Math.round((1 - ch6Play) * 14)}px)`,
              }}
            >
              <div className="grid grid-cols-12 gap-8 items-start border-b border-white/15 pb-10">
                <div className="col-span-6 space-y-6">
                  <h2 className="text-[3.1rem] xl:text-[4rem] font-medium tracking-[-0.035em] text-white leading-[1.01]">
                    {t(
                      "Susun portofolio karier Anda hari ini.",
                      "Start building your verified career today."
                    )}
                  </h2>
                  <div className="flex items-center gap-3 pt-1">
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="h-11 px-7 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-sm font-semibold inline-flex items-center shadow-lg transition-colors"
                    >
                      {isAuthenticated
                        ? t("Lanjut ke dashboard", "Go to dashboard")
                        : t("Mulai sekarang gratis", "Create free account")}
                    </Link>
                  </div>
                </div>

                <div className="col-span-3 space-y-3 pt-2">
                  <h3 className="text-xs font-semibold text-white">{t("Modul Platform", "Platform Modules")}</h3>
                  <ul className="space-y-2 text-xs text-white/75">
                    <li><Link href="/assessments" className="hover:text-white">Assess</Link></li>
                    <li><Link href="/career-map" className="hover:text-white">Career Map</Link></li>
                    <li><Link href="/development-plans" className="hover:text-white">Develop IDP</Link></li>
                    <li><Link href="/portfolio" className="hover:text-white">Skill Passport</Link></li>
                    <li><Link href="/opportunities" className="hover:text-white">Match Opportunities</Link></li>
                  </ul>
                </div>

                <div className="col-span-3 space-y-3 pt-2">
                  <h3 className="text-xs font-semibold text-white">{t("Informasi & Legal", "Governance & Legal")}</h3>
                  <ul className="space-y-2 text-xs text-white/75">
                    <li><Link href="/architecture" className="hover:text-white">{t("Arsitektur sistem", "System architecture")}</Link></li>
                    <li><Link href="/privacy" className="hover:text-white">{t("Kebijakan privasi", "Privacy policy")}</Link></li>
                    <li><Link href="/terms" className="hover:text-white">{t("Syarat dan ketentuan", "Terms and conditions")}</Link></li>
                    <li><a href="mailto:kontak@careerpath.id" className="hover:text-white">kontak@careerpath.id</a></li>
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between overflow-hidden select-none">
                <div className="group/logo inline-flex items-center gap-2.5 text-white/70">
                  <KutubLogoMark size={22} variant="dark" decorative />
                  <span className="text-xs font-medium">Kutub Platform</span>
                </div>
                <div className="text-[7.5vw] font-semibold tracking-[-0.04em] leading-[0.86] text-white/10" aria-hidden="true">
                  KUTUB
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE (< lg): UNIFIED LUMINOUS EDITORIAL STAGE                       */}
      {/* ===================================================================== */}
      <div className="lg:hidden bg-[#09111F] text-white">
        <section className="snap-start relative px-5 pt-24 pb-12 space-y-7 overflow-hidden">
          <Image
            src="/hero-careerpath-bg.jpg"
            alt={t("Pelajar Kutub di ruang belajar modern", "Kutub student in study studio")}
            fill
            priority
            loading="eager"
            unoptimized
            sizes="100vw"
            className="object-cover object-center select-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/70 via-[#09111F]/48 to-[#09111F]"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            <h1 className="text-[2.45rem] font-medium tracking-[-0.03em] text-white leading-[1.12]">
              {t("Bangun kesiapan karier yang nyata", "Shape your verified career path")}
            </h1>

            <div className="flex flex-wrap gap-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/register"}
                className="h-11 px-6 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-xs font-semibold inline-flex items-center transition-colors"
              >
                {isAuthenticated ? t("Buka dashboard", "Open dashboard") : t("Mulai sekarang", "Get started")}
              </Link>
              <a
                href="#mobile-stages"
                className="h-11 px-5 rounded-xl border border-white/22 bg-[#101D36]/85 text-xs font-medium text-white inline-flex items-center gap-1.5"
              >
                <span>{t("Pelajari alur", "Explore flow")}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              </a>
            </div>

            <div className="pt-1">
              <KoriCompanionBanner
                seamless
                badge="Kori · Navigator"
                step={6}
                message={t(
                  "Hai! Aku Kori. Mulai langkahmu dari asesmen minat hingga Skill Passport.",
                  "Hi! I am Kori. Start your journey from RIASEC testing to Skill Passport."
                )}
              />
            </div>
          </div>

          <div className="relative z-10 flex justify-center pt-2">
            <HeroShowcaseCard isIndonesian={language === "id"} />
          </div>
        </section>

        <section id="mobile-stages" className="snap-start relative px-5 py-12 space-y-4 overflow-hidden border-t border-white/10">
          <Image
            src="/stage-workbench-bg.jpg"
            alt=""
            fill
            priority
            loading="eager"
            unoptimized
            sizes="100vw"
            className="object-cover object-center opacity-45 select-none"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/80 via-[#09111F]/55 to-[#09111F]/88"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-4">
            <h2 className="text-2xl font-medium text-white">
              {t("Lima tahap berurutan", "Five connected stages")}
            </h2>
            <div className="space-y-3">
              {moduleCards.map((c, idx) => (
                <Link
                  key={c.step}
                  href={isAuthenticated ? c.href : "/architecture"}
                  className={`block rounded-[20px] border p-5 space-y-1.5 backdrop-blur-xl ${
                    idx === 0
                      ? "bg-[#0B1426]/84 border-[#93C5FD]/40"
                      : "bg-[#09111F]/68 border-white/14"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-white">{c.name}</span>
                    <span className="text-[#FDE68A]">{c.metric}</span>
                  </div>
                  <div className="text-sm font-medium text-white">{c.title}</div>
                  <p className="text-xs text-white/75">{c.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="snap-start relative overflow-hidden px-5 py-10 space-y-4 border-t border-white/10 bg-[#09111F]">
          <Image
            src="/bg-dial-studio.jpg"
            alt=""
            fill
            priority
            loading="eager"
            unoptimized
            sizes="100vw"
            className="object-cover object-right opacity-45 select-none"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/82 via-[#09111F]/58 to-[#09111F]/90"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-4">
          <h2 className="text-xl font-medium text-white">{t("Kematangan L1–L4", "L1–L4 Maturity")}</h2>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {dialStages.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setMobileDialIdx(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  idx === mobileDialIdx
                    ? "bg-[#EFF6FF] text-[#09111F]"
                    : "bg-white/10 border border-white/20 text-white/80"
                }`}
              >
                {st.code}
              </button>
            ))}
          </div>
          <div className="rounded-[20px] border border-[#93C5FD]/35 bg-[#0B1426]/84 backdrop-blur-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-[#FDE68A]">
              <span>{dialStages[mobileDialIdx]?.code}</span>
              <span>{dialStages[mobileDialIdx]?.gate}</span>
            </div>
            <div className="text-base font-medium text-white">{dialStages[mobileDialIdx]?.title}</div>
            <p className="text-xs text-white/80 leading-relaxed">{dialStages[mobileDialIdx]?.desc}</p>
          </div>
          </div>
        </section>

        <section className="snap-start relative overflow-hidden bg-[#09111F] border-t border-white/10 text-white px-5 py-10 pb-28 space-y-4">
          <Image
            src="/bg-closing-horizon.jpg"
            alt=""
            fill
            priority
            loading="eager"
            unoptimized
            sizes="100vw"
            className="object-cover object-center opacity-50 select-none"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F] via-[#09111F]/62 to-[#09111F]/80"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-4">
          <h2 className="text-2xl font-medium">{t("Susun portofolio Anda hari ini.", "Build your career today.")}</h2>
          <div>
            <Link href={isAuthenticated ? "/dashboard" : "/register"} className="w-full h-11 rounded-xl bg-[#0640E5] border border-[#93C5FD]/35 text-white text-xs font-semibold inline-flex items-center justify-center">
              {isAuthenticated ? t("Buka Dashboard", "Dashboard") : t("Buat akun gratis", "Create free account")}
            </Link>
          </div>
          </div>
        </section>
      </div>
    </div>
  );
}
