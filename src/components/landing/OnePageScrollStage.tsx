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
  PublicMentorPreview,
  PublicOccupationPreview,
  PublicOpportunityPreview,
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
    code: "01",
    score: 28,
    roleId: "Kenali Minatmu",
    roleEn: "Discover Strengths",
    axes: [0.54, 0.72, 0.46, 0.68, 0.42, 0.50],
  },
  {
    code: "02",
    score: 54,
    roleId: "Pilih Jalur Masuk",
    roleEn: "Pick Entry Track",
    axes: [0.64, 0.84, 0.52, 0.70, 0.56, 0.68],
  },
  {
    code: "03",
    score: 76,
    roleId: "Data Engineer",
    roleEn: "Data Engineer",
    axes: [0.76, 0.94, 0.48, 0.60, 0.66, 0.84],
  },
  {
    code: "04",
    score: 91,
    roleId: "Siap Masuk Kerja",
    roleEn: "Hire & Intern Ready",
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
              {isIndonesian ? "Jalur Masuk Kariermu" : "Your Entry Roadmap"}
            </h3>
            <p className="text-xs text-white/60 mt-0.5">
              {isIndonesian ? "Dari nol → portofolio siap lamar" : "Zero to job-ready proof"}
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
          {isIndonesian ? "Terhubung ke peran nyata & mentor industri" : "Matched to real industry tracks & mentors"}
        </p>
      </div>
    </div>
  );
}

export function OnePageScrollStage({
  stats,
  featuredOccupations,
  featuredMentors = [],
  featuredOpportunities = [],
  isAuthenticated = false,
}: {
  stats: PublicPlatformStats;
  featuredOccupations: PublicOccupationPreview[];
  featuredMentors?: PublicMentorPreview[];
  featuredOpportunities?: PublicOpportunityPreview[];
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
      name: t("Kenali Minat", "Discover Fit"),
      icon: PhCompass,
      title: t("Temukan Peran Paling Cocok", "Find Roles Built For You"),
      metric: t("5 Menit · Tanpa Tebak", "5 Min · Real Profiling"),
      desc: t(
        "Tes singkat untuk melihat gaya kerja alamimu agar tidak salah pilih jurusan atau track belajar.",
        "Pinpoint your natural strengths and working style before picking a learning track."
      ),
      href: "/assessments",
    },
    {
      step: "02",
      name: t("Pilih Tujuan", "Pick Track"),
      icon: PhMapTrifold,
      title: t("Lihat Jalan Masuk & Prospek", "Compare Paths & Demand"),
      metric: `${stats.occupationsCount}+ ${t("Karier Nyata", "Career Tracks")}`,
      desc: t(
        "Bandingkan posisi populer—dari gaji pasar, skill wajib, sampai seberapa dekat posisimu sekarang.",
        "Compare salaries, required competencies, and how close you are to real roles."
      ),
      href: "/career-map",
    },
    {
      step: "03",
      name: t("Tutup Gap", "Build Skills"),
      icon: PhTarget,
      title: t("Kejar Skill yang Dicari HR", "Master What Recruiters Seek"),
      metric: t("Roadmap Mingguan", "Weekly Study Plan"),
      desc: t(
        "Susun target belajar mingguan hanya pada skill yang belum kamu kuasai—anti belajar muter-muter.",
        "Turn competency gaps into clear weekly study goals without wasting effort."
      ),
      href: "/development-plans",
    },
    {
      step: "04",
      name: t("Bukti Karya", "Show Proof"),
      icon: PhMedal,
      title: t("Bangun Portofolio Terkurasi", "Build Verified Portfolio"),
      metric: t("Direview Mentor Asli", "Human Mentor Check"),
      desc: t(
        "Unggah proyek nyata, studi kasus, dan sertifikatmu untuk dicek langsung oleh mentor pembimbing.",
        "Submit real projects and credentials to be reviewed directly by career mentors."
      ),
      href: "/portfolio",
    },
    {
      step: "05",
      name: t("Masuk Kerja", "Enter Role"),
      icon: PhBriefcase,
      title: t("Siap Lamar Magang & Kerja", "Unlock Intern & Entry Roles"),
      metric: `${stats.opportunitiesCount}+ ${t("Peluang Aktif", "Live Roles")}`,
      desc: t(
        "Akses lowongan magang, beasiswa, dan junior role yang langsung nyambung dengan portofoliomu.",
        "Discover internships, scholarships, and junior roles matched to your proof."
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
      code: "01 · Mulai Nol",
      value: "0 - 29",
      label: "Pemula / Siswa",
      title: t("Nggak harus jago dulu untuk mulai", "Every career starts at step one"),
      desc: t(
        "Selesaikan cek minat awal dan lihat 3+ rekomendasi bidang karier yang cocok dengan gaya belajarmu.",
        "Finish your 5-minute baseline profile and discover candidate roles built for you."
      ),
      gate: t("Langkah 1 · Profil siap", "Step 1 · Baseline set"),
    },
    {
      step: "02",
      code: "02 · Punya Target",
      value: "30 - 59",
      label: "Pilih Peran",
      title: t("Jelas mau jadi apa & skill apa yang kurang", "Know your target role & skill gaps"),
      desc: t(
        "Kunci 1 peran tujuanmu—mulai dari Data Engineer sampai UI/UX—dan lihat daftar skill yang perlu dikejar.",
        "Lock your target career and see the exact competencies required for entry-level."
      ),
      gate: t("Target peran terkunci", "Target track locked"),
    },
    {
      step: "03",
      code: "03 · Bikin Karya",
      value: "60 - 84",
      label: "Portofolio Awal",
      title: t("Belajar sambil menghasilkan karya nyata", "Learn by shipping real projects"),
      desc: t(
        "Kerjakan target belajar mingguan dan kumpulkan studi kasus pertamamu ke Skill Passport.",
        "Complete weekly milestones and upload real projects into your Skill Passport."
      ),
      gate: t("Karya pertama terunggah", "First project shipped"),
    },
    {
      step: "04",
      code: "04 · Cek Mentor",
      value: "85 - 100",
      label: "Lolos Kurasi",
      title: t("Karyamu dicek mentor, siap dilihat perekrut", "Reviewed by mentors, trusted by HR"),
      desc: t(
        "Pembimbing dan praktisi meninjau portofoliomu sehingga rekruter melihat bukti nyata—bukan sekadar CV.",
        "Human mentors validate your work so recruiters see verified proof of skill."
      ),
      gate: t("Tervalidasi pembimbing", "Mentor approved"),
    },
    {
      step: "05",
      code: "05 · Masuk Dunia Kerja",
      value: "Siap",
      label: "Entry & Magang",
      title: t("Masuk ke magang & entry-level lebih percaya diri", "Apply for entry-level with confidence"),
      desc: t(
        "Lamar magang, beasiswa, dan junior role yang kecocokannya dihitung jujur dari portofolio nyatamu.",
        "Apply to internships, scholarships, and entry roles tailored to your proven skills."
      ),
      gate: t("Siap masuk peluang", "Open to entry roles"),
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
        "Aku mulai dari nol atau beda jurusan, apa masih punya jalan masuk?",
        "Can I break into my dream role if I start from zero?"
      ),
      a: t(
        "Bisa. Kutub mulai dari mengenali kekuatan alamimu, lalu menunjukkan skill apa saja yang masih kurang dan proyek apa yang perlu kamu bangun bertahap.",
        "Yes. Kutub starts by mapping your natural strengths, then shows the exact skill gaps and projects to bridge step by step."
      ),
    },
    {
      q: t(
        "Gimana caranya biar portofolio di Kutub dilirik saat lamar magang atau kerja?",
        "How does Kutub help my portfolio stand out to recruiters?"
      ),
      a: t(
        "Proyek dan sertifikatmu dikumpulkan dalam Skill Passport yang bisa direview langsung oleh pembimbing / mentor manusia—bukan sekadar klaim di CV.",
        "Your projects live inside a Skill Passport reviewed by real mentors, giving employers verified proof beyond a plain resume."
      ),
    },
    {
      q: t(
        "Apakah Kori AI hanya memberi motivasi kosong atau saran berbasis data?",
        "Does Kori AI invent achievements or give generic tips?"
      ),
      a: t(
        "Tidak pernah mengarang. Kori membaca progres asesmen, roadmap belajar, dan portofolio nyatamu agar setiap latihan interview dan saran terasa jujur dan relevan.",
        "Never. Kori grounds every recommendation and interview prep strictly in your verified profile, gaps, and real artifacts."
      ),
    },
  ];

  const orbitNodes = [
    { code: "01", label: t("Kenali dirimu", "Discover fit"), at: 0.12 },
    { code: "02", label: t("Bangun skill", "Build real skills"), at: 0.42 },
    { code: "03", label: t("Masuk karier", "Break into career"), at: 0.72 },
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
    t("Konsep", "Approach"),
    t("Jalan Masuk", "Roadmap"),
    t("Tangga Karier", "Entry Path"),
    t("Mentor", "Mentors"),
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
                  opacity: Math.min(1, 0.5 + ch1Play * 0.5),
                  transform: `translateY(${Math.round((1 - Math.min(1, ch1Play * 1.8)) * 12)}px)`,
                }}
              >
                <div>
                  <div className="text-3xl font-medium tracking-tight text-white">5</div>
                  <div className="text-xs text-white/75 mt-1">{t("Langkah siap kerja", "Steps to entry")}</div>
                </div>
                <div>
                  <div className="text-3xl font-medium tracking-tight text-white tabular-nums">
                    {stats.occupationsCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-white/75 mt-1">{t("Jalur karier nyata", "Real career tracks")}</div>
                </div>
                <div>
                  <div className="text-3xl font-medium tracking-tight text-[#FDE68A] tabular-nums">
                    {stats.opportunitiesCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-white/75 mt-1">{t("Peluang magang & kerja", "Live opportunities")}</div>
                </div>
              </div>

              <div
                className="col-span-7 xl:col-span-6 space-y-7"
                style={{
                  transform: `translateY(${Math.round((1 - ch1Play) * 14)}px)`,
                }}
              >
                <h1 className="text-[3.55rem] xl:text-[4.45rem] font-medium tracking-[-0.035em] leading-[1.08] text-white overflow-visible">
                  <span className="block kutub-word-reveal" style={{ animationDelay: "40ms" }}>
                    {t("Temukan jalan ke", "Find your path to")}
                  </span>
                  <span className="block kutub-word-reveal" style={{ animationDelay: "140ms" }}>
                    {t("karier impianmu", "your dream career")}
                  </span>
                  <span
                    className="block kutub-text-shimmer"
                    style={{ animationDelay: "250ms" }}
                  >
                    {t("dari langkah awal", "starting today")}
                  </span>
                </h1>

                <div className="flex flex-wrap items-center gap-3.5">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="h-12 px-8 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-sm font-semibold inline-flex items-center gap-2 shadow-[0_14px_36px_rgba(9,17,31,0.45)] transition-colors"
                      >
                        <span>{t("Lanjut perjalanan karierku", "Continue my path")}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/assessments"
                        className="h-12 px-6 rounded-full border border-white/30 bg-[#09111F]/40 hover:bg-[#09111F]/70 backdrop-blur-md text-white text-sm font-medium inline-flex items-center transition-colors"
                      >
                        {t("Cek minat & skill", "Check fit & skills")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        className="h-11 px-7 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-sm font-semibold inline-flex items-center shadow-[0_14px_36px_rgba(6,64,229,0.35)] transition-colors"
                      >
                        {t("Mulai cek jalur karierku", "Find my career track")}
                      </Link>
                      <a
                        href="#ch-orbit"
                        onClick={(e) => {
                          e.preventDefault();
                          snapToChapter(1);
                        }}
                        className="h-11 px-5 rounded-xl border border-white/25 bg-[#101D36]/80 hover:bg-[#101D36] backdrop-blur-md text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
                      >
                        <span>{t("Lihat jalan masuknya", "See how it works")}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>

                <div className="max-w-md pt-1">
                  <KoriCompanionBanner
                    seamless
                    badge="Kori · Teman Karier"
                    step={6}
                    message={t(
                      "Bingung mulai dari nol? Bareng Kori & mentor praktisi, kita petakan skill sampai kamu punya portofolio siap dilamar.",
                      "Starting from zero? With Kori and real mentors, we guide your skills into an industry-ready portfolio."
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
              loading="eager"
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
                <h2 className="text-[3.15rem] xl:text-[4rem] font-medium tracking-[-0.035em] leading-[1.03] text-white">
                  <span className="block">{t("Mulai dari nol.", "Start from zero.")}</span>
                  <span className="block">{t("Punya arah jelas.", "Build real skills.")}</span>
                  <span className="block text-[#DBEAFE]">{t("Tembus dunia kerja.", "Enter your field.")}</span>
                </h2>

                <p className="text-sm sm:text-base text-white/82 max-w-md leading-relaxed">
                  {t(
                    "Kamu nggak perlu langsung jago. Kutub menunjukkan peran yang cocok denganmu, skill apa yang dicari industri, hingga karya nyata yang bikin lamaranmu menonjol.",
                    "No guesswork required. Kutub reveals your best-fit roles, exact skill gaps recruiters expect, and portfolio projects that get you noticed."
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
                          {t("Jembatan ke Industri", "Career Entry Loop")}
                        </h3>
                        <p className="text-xs text-white/60 mt-0.5">
                          {t("Dari Nol ke Siap Lamar", "From Beginner to Hireable")}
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
                      {t("Kenali → Latih → Bukti → Masuk", "Discover → Skill Up → Prove → Enter")}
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
              loading="eager"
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
                    {t("Lima langkah pasti.", "Five clear milestones.")}
                    <span className="block text-[#DBEAFE]">
                      {t("Dari bingung sampai siap kerja.", "From curious to career-ready.")}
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
                <div className="flex flex-wrap items-center gap-4">
                  <span className="rounded-full bg-[#0B1426]/75 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-white font-semibold mr-1.5">
                      {stats.occupationsCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Pilihan karier", "Career tracks")}
                  </span>
                  <span className="rounded-full bg-[#0B1426]/75 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-white font-semibold mr-1.5">
                      {stats.competenciesCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Skill industri", "Industry skills")}
                  </span>
                  <span className="rounded-full bg-[#0B1426]/75 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-[#FDE68A] font-semibold mr-1.5">
                      {stats.opportunitiesCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Magang & entry role", "Intern & entry roles")}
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
              loading="eager"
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
                    {featuredOccupations.slice(0, 3).map((occ) => {
                      const open = expandedOccSlug === occ.slug;
                      return (
                        <div key={occ.id}>
                          <button
                            type="button"
                            onClick={() => setExpandedOccSlug(open ? null : occ.slug)}
                            className="w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <span className="text-xs font-medium text-white flex flex-wrap items-center gap-2">
                              <span>{occ.title}</span>
                              {occ.salaryRange && (
                                <span className="rounded-full bg-[#0640E5]/30 border border-[#93C5FD]/30 px-2 py-0.5 text-[10px] font-mono text-[#DBEAFE]">
                                  {occ.salaryRange}
                                </span>
                              )}
                            </span>
                            {open ? (
                              <Minus className="h-3.5 w-3.5 text-[#FDE68A] shrink-0" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 text-white/60 shrink-0" />
                            )}
                          </button>
                          {open && (
                            <div className="pb-2.5 flex items-center justify-between gap-3">
                              <span className="text-xs text-white/75 line-clamp-2">{occ.description}</span>
                              <Link
                                href={isAuthenticated ? `/career-map/${occ.slug}` : "/register"}
                                className="shrink-0 text-xs font-semibold text-[#FDE68A] hover:underline"
                              >
                                {isAuthenticated ? t("Buka jalur", "Explore track") : t("Cek jalur ini", "Try this track")}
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
                          {t("Tangga Siap Kerja", "Entry Readiness")}
                        </h3>
                        <p className="text-xs text-white/60 mt-0.5">
                          {t("Progres Menuju Entry-Level", "Real Step-by-Step Progress")}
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
              loading="eager"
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
                <h2 className="text-[3rem] xl:text-[3.75rem] font-medium text-white tracking-[-0.035em] leading-[1.04]">
                  <span className="block">{t("Belajar nggak sendirian.", "You never learn alone.")}</span>
                  <span className="block text-[#DBEAFE]">{t("Ada mentor & Kori.", "Mentors & Kori walk with you.")}</span>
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

              <div className="col-span-6 grid grid-cols-1 gap-4">
                <div className="rounded-[24px] bg-[#0B1426]/84 backdrop-blur-xl border border-[#93C5FD]/35 p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-medium text-white">
                        {t("Didampingi Pembimbing & Praktisi Nyata", "Guided by Verified Human Mentors")}
                      </h3>
                      <p className="text-xs text-white/75 mt-0.5">
                        {t(
                          "Konsultasi arah karier, bedah Skill Passport, dan umpan balik proyek oleh mentor aktif.",
                          "Direct feedback on your career roadmap and Skill Passport artifacts."
                        )}
                      </p>
                    </div>
                    <Link
                      href={isAuthenticated ? "/mentoring" : "/register"}
                      className="shrink-0 h-10 px-4 rounded-full bg-white hover:bg-[#EFF6FF] text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isAuthenticated ? t("Buka Portal", "Open Portal") : t("Temui mentor", "Meet mentors")}</span>
                    </Link>
                  </div>

                  {featuredMentors.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {featuredMentors.slice(0, 2).map((mentor) => {
                        const initials = mentor.name
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0]?.toUpperCase() || "")
                          .join("");
                        return (
                          <div
                            key={mentor.id}
                            className="rounded-xl border border-white/14 bg-white/[0.04] p-3 flex items-start gap-3"
                          >
                            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#2563EB] to-[#0B2475] border border-[#93C5FD]/40 text-xs font-bold text-white flex items-center justify-center shrink-0">
                              {initials || "MN"}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">{mentor.name}</div>
                              <div className="text-[11px] text-[#93C5FD] truncate">{mentor.headline}</div>
                              <div className="text-[10px] text-white/60 truncate mt-0.5">
                                {mentor.organization || "Kutub Mentor"} · {mentor.yearsExperience} thn
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-[24px] bg-[#09111F]/70 backdrop-blur-xl border border-white/20 p-6 flex items-center justify-between gap-6">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-medium text-white">
                      {t("Latihan Wawancara & Review CV bareng Kori", "Interview Prep & CV Coach with Kori")}
                    </h3>
                    <p className="text-xs text-white/75 leading-relaxed max-w-sm">
                      {t(
                        "Tanya kapan saja saat bingung memilih skill, menyusun langkah mingguan, atau simulasi tanya jawab HR.",
                        "Ask anytime when choosing skills, planning study weeks, or practicing mock interviews."
                      )}
                    </p>
                  </div>
                  <Link
                    href={isAuthenticated ? "/ai-mentor" : "/register"}
                    className="shrink-0 h-10 px-4 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{isAuthenticated ? t("Chat Kori", "Ask Kori") : t("Coba gratis", "Try free")}</span>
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
              loading="eager"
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
                <div className="col-span-6 space-y-5">
                  <h2 className="text-[2.95rem] xl:text-[3.75rem] font-medium tracking-[-0.035em] text-white leading-[1.03]">
                    {t(
                      "Jalan ke karier impianmu dimulai hari ini.",
                      "Your path into your dream career starts today."
                    )}
                  </h2>
                  <p className="text-sm text-white/80 max-w-md leading-relaxed">
                    {t(
                      "Gratis untuk cek minat, lihat skill yang dicari industri, dan susun portofolio pertamamu bareng Kori & mentor Kutub.",
                      "Free to explore roles, identify recruiter skills, and ship your first mentor-reviewed portfolio."
                    )}
                  </p>
                  {featuredOpportunities.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-lg">
                      {featuredOpportunities.slice(0, 2).map((opp) => (
                        <Link
                          key={opp.id}
                          href={isAuthenticated ? `/opportunities/${opp.id}` : "/register"}
                          className="rounded-xl border border-white/20 bg-[#0B1426]/82 hover:bg-[#101D36] px-3.5 py-2.5 text-left flex items-center gap-2.5 transition-colors min-w-0"
                        >
                          <span className="h-2 w-2 rounded-full bg-[#FDE68A] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{opp.title}</div>
                            <div className="text-[11px] text-[#DBEAFE]/70 truncate">{opp.organization} · {opp.workType}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-3 pt-1">
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="h-11 px-7 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-sm font-semibold inline-flex items-center shadow-lg transition-colors"
                    >
                      {isAuthenticated
                        ? t("Lanjut ke dashboard", "Go to dashboard")
                        : t("Mulai perjalanan karierku", "Start my career path")}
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
            sizes="100vw"
            className="object-cover object-center select-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/70 via-[#09111F]/48 to-[#09111F]"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            <h1 className="text-[2.35rem] font-medium tracking-[-0.03em] text-white leading-[1.12]">
              {t("Temukan jalan ke karier impianmu", "Find your path to your dream career")}
            </h1>

            <div className="flex flex-wrap gap-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/register"}
                className="h-11 px-6 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-xs font-semibold inline-flex items-center transition-colors"
              >
                {isAuthenticated ? t("Buka dashboard", "Open dashboard") : t("Cek jalur karierku", "Find my track")}
              </Link>
              <a
                href="#mobile-stages"
                className="h-11 px-5 rounded-xl border border-white/22 bg-[#101D36]/85 text-xs font-medium text-white inline-flex items-center gap-1.5"
              >
                <span>{t("Lihat jalan masuknya", "See how it works")}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              </a>
            </div>

            <div className="pt-1">
              <KoriCompanionBanner
                seamless
                badge="Kori · Teman Karier"
                step={6}
                message={t(
                  "Hai! Bingung mulai dari nol? Bareng Kori & mentor, kita susun skill sampai portofoliomu siap dilamar.",
                  "Hi! Starting from zero? With Kori & mentors, build real skills into a job-ready portfolio."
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
            loading="eager"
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
              {t("Lima langkah pasti menuju karier", "Five clear steps to enter")}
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
            loading="eager"
            sizes="100vw"
            className="object-cover object-right opacity-45 select-none"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/82 via-[#09111F]/58 to-[#09111F]/90"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-4">
          <h2 className="text-xl font-medium text-white">{t("Tangga Siap Kerja", "Entry Readiness")}</h2>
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
            loading="eager"
            sizes="100vw"
            className="object-cover object-center opacity-50 select-none"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F] via-[#09111F]/62 to-[#09111F]/80"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-4">
          <h2 className="text-2xl font-medium">{t("Jalan ke karier impianmu dimulai hari ini.", "Your path into your dream career starts today.")}</h2>
          <p className="text-xs text-white/75 leading-relaxed">
            {t(
              "Mulai gratis bareng Kori & mentor untuk cek minat, tutup celah skill, dan buka peluang magang.",
              "Start free with Kori & mentors to map skills and unlock internships."
            )}
          </p>
          <div>
            <Link href={isAuthenticated ? "/dashboard" : "/register"} className="w-full h-11 rounded-xl bg-[#0640E5] border border-[#93C5FD]/35 text-white text-xs font-semibold inline-flex items-center justify-center">
              {isAuthenticated ? t("Buka Dashboard", "Dashboard") : t("Mulai perjalanan karierku", "Start my career path")}
            </Link>
          </div>
          </div>
        </section>
      </div>
    </div>
  );
}
