"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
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
  resolveLandingChapter,
  useChapterAutoPlay,
  useMagneticChapterNavigation,
  usePinnedScrollProgress,
} from "@/components/landing/ScrollChoreography";
import { KoriCompanionBanner } from "@/components/KoriMascot";
import { KutubLogoMark } from "@/components/KutubLogoMark";

const OUTLOOK_LABELS: Record<string, { id: string; en: string }> = {
  VERY_HIGH: { id: "Peluang Sangat Tinggi", en: "Very High Demand" },
  HIGH: { id: "Banyak Dicari", en: "High Demand" },
  GROWING: { id: "Terus Tumbuh", en: "Growing Field" },
  MODERATE: { id: "Stabil", en: "Steady Demand" },
};

const OPP_TYPE_LABELS: Record<string, { id: string; en: string }> = {
  INTERNSHIP: { id: "Magang", en: "Internship" },
  SCHOLARSHIP: { id: "Beasiswa", en: "Scholarship" },
  TRAINING: { id: "Pelatihan", en: "Bootcamp" },
  JOB: { id: "Entry-Level", en: "Entry Role" },
};

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "MN"
  );
}

function splitCommaList(value: string | null | undefined, limit = 3): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .slice(0, limit);
}

/**
 * Hero right-column visual career track simulator (RevoU / MySkill / Dicoding style):
 * lets visitors switch real careers and see the exact 4-step path from beginner to hireable.
 */
function HeroCareerEntryCard({
  occupations,
  mentors,
  selectedIdx,
  onSelectIdx,
  isAuthenticated,
  isIndonesian,
  isActive = true,
}: {
  occupations: PublicOccupationPreview[];
  mentors: PublicMentorPreview[];
  selectedIdx: number;
  onSelectIdx: (idx: number) => void;
  isAuthenticated: boolean;
  isIndonesian: boolean;
  isActive?: boolean;
}) {
  const [stepProgressIdx, setStepProgressIdx] = useState(2);

  useEffect(() => {
    if (!isActive) return;
    const timers = [
      setTimeout(() => setStepProgressIdx(1), 220),
      setTimeout(() => setStepProgressIdx(2), 750),
      setTimeout(() => setStepProgressIdx(3), 1350),
    ];
    return () => timers.forEach(clearTimeout);
  }, [isActive, selectedIdx]);

  const fallbackOcc: PublicOccupationPreview = {
    id: "fallback-de",
    slug: "software-engineer",
    title: "Software Engineer",
    category: "Teknologi Informasi",
    description: "Merancang sistem web dan aplikasi modern dari awal hingga siap produksi.",
    educationPaths: "Teknik Informatika, Ilmu Komputer, Sistem Informasi",
    explorationActivities: "Bangun proyek web pertama, pahami logika & Git, review kode bareng mentor",
    onetCode: "15-1252",
    kbjiCode: "2512",
    salaryRange: "Rp 8.000.000 - Rp 25.000.000",
    outlook: "VERY_HIGH",
  };

  const trackPool = occupations.length > 0 ? occupations.slice(0, 3) : [fallbackOcc];
  const currentOcc = trackPool[selectedIdx % trackPool.length] ?? fallbackOcc;
  const outlookLabel = OUTLOOK_LABELS[currentOcc.outlook] ?? OUTLOOK_LABELS.HIGH;

  const entryMilestones = [
    {
      label: isIndonesian ? "Cek Minat & Level Awal" : "5-Min Fit & Skill Check",
      sub: isIndonesian ? "Tahu titik start & kekuatanmu" : "Know your exact starting point",
    },
    {
      label: isIndonesian ? "Tutup Skill Gap Wajib" : "Close Core Skill Gaps",
      sub: isIndonesian ? "Belajar sesuai target mingguan" : "Focused weekly learning plan",
    },
    {
      label: isIndonesian ? "Bikin Proyek Portofolio" : "Ship Real Portfolio Proof",
      sub: isIndonesian ? "Unggah karya nyata ke Skill Passport" : "Upload verified practical work",
    },
    {
      label: isIndonesian ? "Review Mentor & Masuk Kerja" : "Mentor Approval & Entry Role",
      sub: isIndonesian ? "Siap dilamar ke magang & junior role" : "Ready for internships & entry roles",
    },
  ];

  const completionPct = Math.min(100, (stepProgressIdx + 1) * 25);

  return (
    <div className="relative w-full max-w-[396px] rounded-[26px] border border-white/22 bg-[#0B1732]/86 backdrop-blur-2xl p-5 shadow-[0_28px_72px_rgba(3,8,24,0.68)] space-y-4 select-none">
      {/* Compact Track Header + Prev/Next Switcher */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[#93C5FD]">
          {isIndonesian ? "Jalur Karier Pilihanmu" : "Selected Career Track"} · 0{(selectedIdx % trackPool.length) + 1}/0{trackPool.length}
        </span>
        {trackPool.length > 1 && (
          <div className="flex items-center gap-1">
            {trackPool.map((occ, idx) => {
              const active = idx === selectedIdx % trackPool.length;
              return (
                <button
                  key={occ.id}
                  type="button"
                  onClick={() => onSelectIdx(idx)}
                  aria-label={occ.title}
                  title={occ.title}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active ? "w-5 bg-[#FDE68A]" : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Career Outcome Header */}
      <div className="rounded-2xl border border-[#93C5FD]/22 bg-gradient-to-br from-[#0640E5]/28 via-[#0B1B42]/75 to-[#09111F]/90 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#93C5FD] truncate">
            {currentOcc.category}
          </span>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-500/18 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
            <TrendingUp className="h-3 w-3" />
            {isIndonesian ? outlookLabel.id : outlookLabel.en}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-white leading-snug">
          {currentOcc.title}
        </h3>

        {currentOcc.salaryRange && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs pt-0.5">
            <span className="text-white/65 shrink-0">
              {isIndonesian ? "Estimasi gaji" : "Est. salary"}
            </span>
            <span className="font-mono font-semibold text-[#FDE68A] whitespace-nowrap">
              {currentOcc.salaryRange}
            </span>
          </div>
        )}
      </div>

      {/* Visual 4-Step Entry Ladder */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-white/90">
            {isIndonesian ? "Alur Masuk dari Nol" : "Entry Path from Zero"}
          </span>
          <span className="font-mono font-semibold text-[#FDE68A] tabular-nums">
            {completionPct}% {isIndonesian ? "siap kerja" : "ready"}
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] via-[#60A5FA] to-[#FDE68A] transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <div className="space-y-2 pt-1">
          {entryMilestones.map((m, idx) => {
            const done = idx < stepProgressIdx;
            const current = idx === stepProgressIdx;
            return (
              <div
                key={m.label}
                className={`flex items-start gap-2.5 rounded-xl px-3 py-2 border transition-colors ${
                  current
                    ? "bg-[#0640E5]/24 border-[#93C5FD]/40"
                    : done
                    ? "bg-white/[0.04] border-white/10"
                    : "bg-transparent border-white/8 opacity-65"
                }`}
              >
                <span
                  className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    done
                      ? "bg-emerald-400 text-[#09111F]"
                      : current
                      ? "bg-[#FDE68A] text-[#09111F]"
                      : "bg-white/12 text-white/70"
                  }`}
                >
                  {done ? "✓" : idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white leading-tight">{m.label}</div>
                  <div className="text-[11px] text-white/65 truncate mt-0.5">{m.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mentor Verification Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/12">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex -space-x-2 shrink-0">
            {(mentors.length > 0 ? mentors.slice(0, 3) : [{ id: "m1", name: "Sarah Wijaya" }, { id: "m2", name: "Hendra Kusuma" }]).map((m, i) => (
              <span
                key={m.id}
                className={`h-6 w-6 rounded-full border-2 border-[#0B1732] text-[9px] font-bold flex items-center justify-center text-white ${
                  i === 0 ? "bg-[#2563EB]" : i === 1 ? "bg-emerald-600" : "bg-amber-600"
                }`}
              >
                {getInitials(m.name)}
              </span>
            ))}
          </div>
          <span className="text-[11px] text-white/75 truncate">
            {isIndonesian ? "Direview mentor asli" : "Verified by real mentors"}
          </span>
        </div>

        <Link
          href={isAuthenticated ? `/career-map/${currentOcc.slug}` : "/register"}
          className="shrink-0 text-[11px] font-semibold text-[#FDE68A] hover:underline inline-flex items-center gap-1"
        >
          <span>{isIndonesian ? "Cek jalur" : "Explore"}</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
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

  const [selectedHeroOccIdx, setSelectedHeroOccIdx] = useState(0);
  const [personaIdx, setPersonaIdx] = useState(0);
  const [manualDialIdx, setManualDialIdx] = useState<{
    idx: number;
    chapter: number;
  } | null>(null);
  const [manualModulePage, setManualModulePage] = useState<{
    idx: number;
    chapter: number;
  } | null>(null);
  const [spotlightOccIdx, setSpotlightOccIdx] = useState(0);
  const [mobileDialIdx, setMobileDialIdx] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeChapter = resolveLandingChapter(progress);
  const snapToChapter = useMagneticChapterNavigation(
    stageRef,
    activeChapter,
    LANDING_CHAPTER_TARGETS
  );

  const ch1Play = useChapterAutoPlay(activeChapter === 0, 1600);
  const ch2Play = useChapterAutoPlay(activeChapter === 1, 2000);
  const ch3Play = useChapterAutoPlay(activeChapter === 2, 3000);
  const ch4Play = useChapterAutoPlay(activeChapter === 3, 2800);
  const ch5Play = useChapterAutoPlay(activeChapter === 4, 1100);
  const ch6Play = useChapterAutoPlay(activeChapter === 5, 1100);

  const personas = [
    {
      label: t("Mulai dari Nol", "Starting from Zero"),
      beforeTitle: t("Titik Awalmu", "Where You Start"),
      beforeText: t(
        "Belum tahu cocok di bidang apa, CV masih kosong, bingung harus belajar skill yang mana dulu.",
        "Unsure which career fits, blank CV, and overwhelmed by where to start learning."
      ),
      afterTitle: t("Bekal Masuk Dunia Kerja", "What You Graduate With"),
      readinessPct: 86,
      deliverables: [
        t("Peta kecocokan profesi berbasis minat alamimu", "Personal role-fit map from your strengths"),
        t("Roadmap belajar mingguan tanpa buang waktu", "Focused weekly learning plan without fluff"),
        t("Portofolio karya nyata yang dicek mentor asli", "Mentor-approved portfolio ready to apply"),
      ],
    },
    {
      label: t("Beda Jurusan", "Career Switcher"),
      beforeTitle: t("Titik Awalmu", "Where You Start"),
      beforeText: t(
        "Latar belakang jurusan tidak linear dan takut kalah bersaing saat lamar posisi impian.",
        "Non-linear academic background and worried about competing for target tech/business roles."
      ),
      afterTitle: t("Bekal Transisi Karier", "Your Bridge Into the Role"),
      readinessPct: 91,
      deliverables: [
        t("Analisis celah skill: cukup kejar yang belum ada", "Exact skill-gap breakdown vs target role"),
        t("Mini-proyek pembuktian kompetensi di Skill Passport", "Real practical case studies as proof"),
        t("Simulasi wawancara & review CV bareng Kori", "Targeted interview prep & CV review with Kori"),
      ],
    },
    {
      label: t("Siap Magang", "Internship Ready"),
      beforeTitle: t("Titik Awalmu", "Where You Start"),
      beforeText: t(
        "Sudah pernah belajar mandiri atau ikut organisasi, tapi belum punya bukti karya yang tervalidasi.",
        "Already learning independently, yet missing structured verified proof for recruiters."
      ),
      afterTitle: t("Siap Tembus Seleksi", "Stand Out to Recruiters"),
      readinessPct: 95,
      deliverables: [
        t("Validasi langsung dari pembimbing & praktisi", "Human advisor & practitioner endorsement"),
        t("Rekomendasi magang & beasiswa sesuai portofolio", "Internships & scholarships matched by proof"),
        t("Skor kesiapan transparan sebelum kirim lamaran", "Clear match visibility before you apply"),
      ],
    },
  ];

  const activePersona = personas[personaIdx] ?? personas[0];

  const moduleCards = [
    {
      step: "01",
      name: t("Kenali Minat", "Discover Fit"),
      effort: t("5 Menit", "5 Mins"),
      icon: PhCompass,
      title: t("Temukan Peran Paling Cocok", "Find Roles Built For You"),
      output: t("Output: Top 5 Profesi", "Output: Top 5 Roles"),
      desc: t(
        "Tes singkat untuk bongkar gaya kerja dan kekuatan alamimu biar nggak salah pilih jalur.",
        "Quick profiling reveals your natural working style before you invest months."
      ),
      href: "/assessments",
    },
    {
      step: "02",
      name: t("Pilih Tujuan", "Pick Track"),
      effort: `${stats.occupationsCount}+ ${t("Karier", "Roles")}`,
      icon: PhMapTrifold,
      title: t("Cek Gaji & Skill yang Dicari", "Compare Pay & Skills"),
      output: t("Output: Cek Celah Skill", "Output: Skill-Gap Audit"),
      desc: t(
        "Lihat estimasi penghasilan, tuntutan skill HR, dan seberapa dekat posisimu saat ini.",
        "Compare salary bands, real recruiter skills, and how close you are today."
      ),
      href: "/career-map",
    },
    {
      step: "03",
      name: t("Tutup Gap", "Build Skills"),
      effort: t("Mingguan", "Weekly"),
      icon: PhTarget,
      title: t("Roadmap Belajar Tanpa Muter", "Focused Study Roadmap"),
      output: t("Output: Target Mingguan", "Output: Sprint Checklist"),
      desc: t(
        "Fokus latih kompetensi yang masih kurang langkah demi langkah—anti bingung mulai dari mana.",
        "Practice only the missing skills step by step with clear weekly checkpoints."
      ),
      href: "/development-plans",
    },
    {
      step: "04",
      name: t("Bukti Karya", "Show Proof"),
      effort: t("Kurasi Mentor", "Mentor Check"),
      icon: PhMedal,
      title: t("Bangun Skill Passport Nyata", "Ship Verified Portfolio"),
      output: t("Output: Validasi Praktisi", "Output: Mentor Stamp"),
      desc: t(
        "Kumpulkan studi kasus dan sertifikat agar dicek dan disahkan langsung oleh mentor pembimbing.",
        "Upload projects and credentials to be reviewed directly by career mentors."
      ),
      href: "/portfolio",
    },
    {
      step: "05",
      name: t("Masuk Kerja", "Enter Role"),
      effort: `${stats.opportunitiesCount}+ ${t("Peluang", "Open")}`,
      icon: PhBriefcase,
      title: t("Siap Lamar Magang & Kerja", "Unlock Intern & Entry Roles"),
      output: t("Output: Rekomendasi Pas", "Output: Matched Offers"),
      desc: t(
        "Temukan magang, beasiswa, dan junior role yang langsung cocok dengan portofolio nyatamu.",
        "Access internships, scholarships, and junior roles tailored to your proven skills."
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
      label: t("Pemula / Siswa", "Beginner"),
      title: t("Kenali arah tanpa menebak", "Find direction from step one"),
      desc: t("Tuntaskan tes 5 menit & kunci 3 profesi incaranmu.", "Finish 5-min fit check & shortlist 3 roles."),
      gate: t("Profil & minat siap", "Fit mapped"),
    },
    {
      step: "02",
      code: "02 · Punya Target",
      label: t("Pilih Peran", "Target Set"),
      title: t("Tahu persis skill yang kurang", "See exact skill gaps to close"),
      desc: t("Kunci target peran & susun jadwal belajar mingguan.", "Lock target role & weekly sprint roadmap."),
      gate: t("Roadmap mingguan aktif", "Roadmap active"),
    },
    {
      step: "03",
      code: "03 · Bikin Karya",
      label: t("Portofolio", "Projects"),
      title: t("Hasilkan bukti proyek nyata", "Build proof recruiters can inspect"),
      desc: t("Unggah tugas, studi kasus, dan sertifikat ke Skill Passport.", "Upload practical artifacts to Skill Passport."),
      gate: t("Karya terunggah", "Projects uploaded"),
    },
    {
      step: "04",
      code: "04 · Cek Mentor",
      label: t("Validasi", "Approved"),
      title: t("Direview mentor & praktisi ahli", "Reviewed by human career mentors"),
      desc: t("Pembimbing memberi umpan balik & stempel kesiapan karyamu.", "Mentors review and validate your deliverables."),
      gate: t("Disahkan mentor", "Mentor validated"),
    },
    {
      step: "05",
      code: "05 · Siap Masuk",
      label: t("Entry & Magang", "Hire Ready"),
      title: t("Melamar magang & junior role pede", "Step into internships & junior roles"),
      desc: t("Rekomendasi lowongan & beasiswa dihitung langsung dari karyamu.", "Matched opportunities tailored to your verified proof."),
      gate: t("Siap masuk industri", "Entry ready"),
    },
  ];

  const autoDialIdx = Math.min(4, Math.floor(ch4Play * 4.99));
  const useManualDial =
    manualDialIdx !== null && manualDialIdx.chapter === activeChapter;
  const activeDialIndex = useManualDial ? manualDialIdx.idx : autoDialIdx;
  const activeDial = dialStages[activeDialIndex] ?? dialStages[0];

  const occupationPool: PublicOccupationPreview[] =
    featuredOccupations.length > 0
      ? featuredOccupations
      : [
          {
            id: "occ-swe-fallback",
            slug: "software-engineer",
            title: "Software Engineer",
            category: "Teknologi Informasi",
            description:
              "Merancang, membangun, dan memelihara aplikasi web maupun sistem backend modern.",
            educationPaths: "Teknik Informatika, Ilmu Komputer, Sistem Informasi",
            explorationActivities:
              "Bangun proyek web sederhana, pelajari logika & Git, kolaborasi di proyek mini",
            onetCode: "15-1252",
            kbjiCode: "2512",
            salaryRange: "Rp 8.000.000 - Rp 25.000.000",
            outlook: "VERY_HIGH",
          },
        ];

  const activeSpotlightOcc =
    occupationPool[spotlightOccIdx % occupationPool.length] ?? occupationPool[0];
  const activeOccOutlook =
    OUTLOOK_LABELS[activeSpotlightOcc.outlook] ?? OUTLOOK_LABELS.HIGH;
  const activeStarterSteps = splitCommaList(activeSpotlightOcc.explorationActivities, 3);
  const activeEduPaths = splitCommaList(activeSpotlightOcc.educationPaths, 3);

  const faqs = [
    {
      q: t(
        "Aku mulai dari nol atau beda jurusan, apa masih punya jalan masuk?",
        "Can I break into my dream role if I start from zero?"
      ),
      a: t(
        "Bisa. Kutub mulai dari memetakan potensi alamimu, lalu menunjukkan skill apa saja yang masih kurang beserta latihan mingguan yang terukur.",
        "Yes. Kutub maps your natural strengths first, then breaks down missing skills into step-by-step weekly practice."
      ),
    },
    {
      q: t(
        "Gimana caranya karyaku bisa meyakinkan HR, dosen, atau pemberi beasiswa?",
        "How does Kutub help my portfolio stand out to recruiters?"
      ),
      a: t(
        "Setiap proyek dan sertifikatmu dikurasi dalam Skill Passport yang bisa direview langsung oleh pembimbing / mentor manusia—bukan sekadar klaim di CV.",
        "Your projects live in a mentor-reviewed Skill Passport, giving employers verified proof beyond a plain resume."
      ),
    },
    {
      q: t(
        "Apakah Kori AI hanya memberi motivasi kosong atau saran berbasis data?",
        "Does Kori AI invent achievements or give generic tips?"
      ),
      a: t(
        "Tidak pernah mengarang. Kori membaca progres asesmen, roadmap belajar, dan portofolio nyatamu agar latihan interview dan saran selalu relevan.",
        "Never. Kori grounds every tip and mock interview strictly in your verified profile, gaps, and artifacts."
      ),
    },
  ];

  const chapterRailLabels = [
    t("Beranda", "Intro"),
    t("Konsep", "Approach"),
    t("Jalan Masuk", "Roadmap"),
    t("Tangga Karier", "Entry Path"),
    t("Mentor", "Mentors"),
    t("Mulai", "Start"),
  ];

  const currentHeroOcc = occupationPool[selectedHeroOccIdx % occupationPool.length] ?? occupationPool[0];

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

          {/* CHAPTER 01: Hero + Interactive Career Entry Track Preview */}
          <section
            aria-hidden={activeChapter !== 0}
            className={`absolute inset-0 bg-[#09111F] pt-16 pb-8 flex items-center transition-opacity duration-500 ${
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/86 via-[#09111F]/44 to-[#09111F]/58"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/72 via-transparent to-[#09111F]/40"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-7 items-center">
              <div
                className="hidden xl:flex col-span-2 flex-col justify-center gap-8"
                style={{
                  opacity: Math.min(1, 0.55 + ch1Play * 0.45),
                  transform: `translateY(${Math.round((1 - Math.min(1, ch1Play * 1.8)) * 10)}px)`,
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
                className="col-span-7 xl:col-span-6 space-y-5"
                style={{
                  transform: `translateY(${Math.round((1 - ch1Play) * 12)}px)`,
                }}
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#93C5FD]/35 bg-[#0640E5]/25 backdrop-blur-md px-3.5 py-1 text-[11px] font-semibold text-[#DBEAFE]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                  <span>
                    {t(
                      "Dari Nol → Peta Skill → Portofolio Direview Mentor",
                      "From Zero → Skill Map → Mentor-Reviewed Portfolio"
                    )}
                  </span>
                </div>

                <h1 className="text-[3.35rem] xl:text-[4.25rem] font-medium tracking-[-0.035em] leading-[1.06] text-white overflow-visible">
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

                <div className="flex flex-wrap items-center gap-3">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="h-11 px-7 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-sm font-semibold inline-flex items-center gap-2 shadow-[0_14px_36px_rgba(9,17,31,0.45)] transition-colors"
                      >
                        <span>{t("Lanjut perjalanan karierku", "Continue my path")}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/assessments"
                        className="h-11 px-5 rounded-xl border border-white/28 bg-[#09111F]/55 hover:bg-[#09111F]/80 backdrop-blur-md text-white text-sm font-medium inline-flex items-center transition-colors"
                      >
                        {t("Cek minat & skill", "Check fit & skills")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/register"
                        className="h-11 px-7 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/40 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-[0_14px_36px_rgba(6,64,229,0.4)] transition-colors"
                      >
                        <span>{t("Mulai cek jalur karierku", "Find my career track")}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <a
                        href="#ch-orbit"
                        onClick={(e) => {
                          e.preventDefault();
                          snapToChapter(1);
                        }}
                        className="h-11 px-5 rounded-xl border border-white/25 bg-[#101D36]/80 hover:bg-[#101D36] backdrop-blur-md text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
                      >
                        <span>{t("Lihat cara kerjanya", "See how it works")}</span>
                      </a>
                    </>
                  )}
                </div>

                {/* Interactive Dream Goal Quick Selector */}
                <div className="space-y-2 pt-0.5">
                  <div className="text-[11px] font-medium text-white/70">
                    {t(
                      "Ingin masuk bidang apa? Klik untuk intip jalurnya:",
                      "Explore an entry track right now:"
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {occupationPool.slice(0, 4).map((occ, idx) => {
                      const active = idx === selectedHeroOccIdx % occupationPool.length;
                      return (
                        <button
                          key={occ.id}
                          type="button"
                          onClick={() => setSelectedHeroOccIdx(idx)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium border backdrop-blur-md transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? "bg-[#EFF6FF] text-[#09111F] border-white font-semibold shadow-sm"
                              : "bg-[#0B1732]/72 text-white/80 border-white/16 hover:border-white/35 hover:text-white"
                          }`}
                        >
                          <Briefcase className="h-3 w-3 shrink-0" />
                          <span>{occ.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="max-w-lg pt-0.5">
                  <KoriCompanionBanner
                    seamless
                    badge={`Kori · ${t("Target:", "Track:")} ${currentHeroOcc.title}`}
                    step={6}
                    message={t(
                      "Bareng Kori & mentor praktisi, kita petakan skill sampai kamu punya portofolio siap dilamar.",
                      "With Kori and real mentors, turn weekly practice into an entry-ready portfolio."
                    )}
                  />
                </div>
              </div>

              <div
                className="col-span-5 xl:col-span-4 flex justify-end"
                style={{
                  opacity: Math.min(1, 0.45 + ch1Play * 0.55),
                  transform: `translateY(${Math.round((1 - ch1Play) * 14)}px)`,
                }}
              >
                <HeroCareerEntryCard
                  occupations={occupationPool}
                  mentors={featuredMentors}
                  selectedIdx={selectedHeroOccIdx}
                  onSelectIdx={setSelectedHeroOccIdx}
                  isAuthenticated={isAuthenticated}
                  isIndonesian={language === "id"}
                  isActive={activeChapter === 0}
                />
              </div>
            </div>
          </section>

          {/* CHAPTER 02: Before -> After Career Transformation Card */}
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/88 via-[#09111F]/52 to-[#09111F]/66"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A]/35 bg-[#0B1732]/80 px-3.5 py-1 text-[11px] font-semibold text-[#FDE68A]">
                  <span>{t("Kenapa Kutub?", "Why Kutub Works")}</span>
                </div>

                <h2 className="text-[3rem] xl:text-[3.85rem] font-medium tracking-[-0.035em] leading-[1.04] text-white">
                  <span className="block">{t("Mulai dari nol.", "Start from zero.")}</span>
                  <span className="block">{t("Punya arah jelas.", "Build real skills.")}</span>
                  <span className="block text-[#DBEAFE]">{t("Tembus dunia kerja.", "Enter your field.")}</span>
                </h2>

                <p className="text-sm sm:text-base text-white/82 max-w-lg leading-relaxed">
                  {t(
                    "Kamu nggak harus langsung jago. Kutub menunjukkan peran yang cocok denganmu, skill apa yang dicari industri, hingga bukti karya yang bikin lamaranmu menonjol.",
                    "No guesswork required. Kutub reveals your best-fit roles, exact skill gaps recruiters expect, and verified projects that get you noticed."
                  )}
                </p>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-white/65">
                    {t("Pilih kondisimu saat ini:", "Pick your current starting point:")}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {personas.map((p, idx) => {
                      const active = idx === personaIdx;
                      return (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => setPersonaIdx(idx)}
                          className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? "bg-[#EFF6FF] text-[#09111F] border-white shadow-md"
                              : "bg-[#0B1732]/75 text-white/80 border-white/18 hover:border-white/40"
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="col-span-6 flex justify-end">
                <div className="w-full max-w-[490px] rounded-[26px] border border-white/20 bg-[#0B1732]/86 backdrop-blur-2xl p-6 shadow-2xl space-y-5">
                  <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#93C5FD]">
                        {activePersona.label}
                      </span>
                      <h3 className="text-lg font-semibold text-white mt-0.5">
                        {t("Transformasi Langkah Nyata", "Real Entry Transformation")}
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold font-mono text-[#FDE68A] tabular-nums">
                        {activePersona.readinessPct}%
                      </div>
                      <div className="text-[10px] text-white/60">
                        {t("Kesiapan target", "Target readiness")}
                      </div>
                    </div>
                  </div>

                  {/* Before Card */}
                  <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-white/55">
                      {activePersona.beforeTitle}
                    </div>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                      {activePersona.beforeText}
                    </p>
                  </div>

                  {/* After Deliverables Card */}
                  <div className="rounded-2xl border border-[#93C5FD]/35 bg-gradient-to-br from-[#0640E5]/28 via-[#0D2159]/55 to-[#09111F]/80 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                        {activePersona.afterTitle}
                      </span>
                      <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {t("Terstruktur & Terukur", "Guided & Verified")}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {activePersona.deliverables.map((item) => (
                        <div key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/92">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-white/65">
                      {t("Cocok untuk SMA/SMK, Mahasiswa & Fresh Grad", "For High School, Uni & Fresh Grads")}
                    </span>
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isAuthenticated ? t("Buka progresku", "Open progress") : t("Coba gratis", "Start free")}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 03: Bootcamp-Style 5-Step Career Roadmap */}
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/88 via-[#09111F]/44 to-[#09111F]/62"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 space-y-6">
              <div className="flex items-end justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-[2.65rem] xl:text-[3.35rem] font-medium text-white tracking-[-0.03em] leading-[1.04]">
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
                    href={isAuthenticated ? "/assessments" : "/register"}
                    className="h-11 px-6 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 shadow-lg transition-colors"
                  >
                    <span>{isAuthenticated ? t("Buka langkah ini", "Start step") : t("Mulai langkah 01", "Start step 01")}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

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

              <div className="grid grid-cols-5 gap-4">
                {moduleCards.map((card, i) => {
                  const highlighted = i === activeModuleCardIdx;
                  const StageIcon = card.icon;
                  return (
                    <Link
                      key={card.step}
                      href={isAuthenticated ? card.href : "/register"}
                      onMouseEnter={() => setManualModulePage({ idx: i, chapter: 2 })}
                      className={`group rounded-2xl border p-5 min-h-[272px] flex flex-col justify-between transition-all duration-300 ${
                        highlighted
                          ? "bg-[#EFF6FF] text-[#09111F] border-white shadow-[0_22px_54px_rgba(9,17,31,0.55)] -translate-y-1.5"
                          : "bg-[#101D36]/86 hover:bg-[#152544]/94 text-white border-white/22 backdrop-blur-xl shadow-[0_14px_34px_rgba(3,8,22,0.45)]"
                      }`}
                    >
                      <div className="space-y-3">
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
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold inline-flex items-center gap-1 ${
                              highlighted
                                ? "bg-[#0640E5]/10 text-[#0640E5]"
                                : "bg-white/10 text-[#FDE68A]"
                            }`}
                          >
                            <Clock className="h-2.5 w-2.5" />
                            {card.effort}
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
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                            highlighted
                              ? "bg-[#0640E5]/10 text-[#1D4ED8]"
                              : "bg-white/8 text-[#FDE68A]"
                          }`}
                        >
                          {card.output}
                        </div>
                        <div
                          className={`pt-2.5 border-t flex items-center justify-between text-xs font-semibold ${
                            highlighted
                              ? "border-[#09111F]/12 text-[#09111F]"
                              : "border-white/16 text-white/95"
                          }`}
                        >
                          <span>{isAuthenticated ? t("Buka sekarang", "Open step") : t("Coba langkah ini", "Try this step")}</span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-4 text-xs sm:text-sm text-white/90 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#0B1426]/78 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-white font-semibold mr-1.5">
                      {stats.occupationsCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Pilihan karier", "Career tracks")}
                  </span>
                  <span className="rounded-full bg-[#0B1426]/78 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-white font-semibold mr-1.5">
                      {stats.competenciesCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Skill industri", "Industry skills")}
                  </span>
                  <span className="rounded-full bg-[#0B1426]/78 border border-white/15 px-3.5 py-1.5">
                    <strong className="text-[#FDE68A] font-semibold mr-1.5">
                      {stats.opportunitiesCount.toLocaleString("id-ID")}+
                    </strong>
                    {t("Magang & entry role", "Intern & entry roles")}
                  </span>
                </div>
                <span className="text-xs text-white/70 hidden xl:inline">
                  {t("Sorot kartu 01–05 untuk melihat output tiap langkah", "Hover cards 01–05 to preview step deliverables")}
                </span>
              </div>
            </div>
          </section>

          {/* CHAPTER 04: Visual Entry Ladder + Real Career Spotlight Deck */}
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/90 via-[#09111F]/54 to-[#09111F]/68"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              {/* Left: Clear Entry Progression Stepper */}
              <div className="col-span-6 space-y-5">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#FDE68A]">
                    <Award className="h-3.5 w-3.5" />
                    <span>{t("Tangga Siap Kerja & Pilihan Karier", "Entry Readiness & Real Tracks")}</span>
                  </span>
                  <h2 className="text-[2.65rem] xl:text-[3.25rem] font-medium tracking-[-0.035em] leading-[1.06] text-white">
                    {activeDial.title}
                  </h2>
                </div>

                <div className="space-y-2">
                  {dialStages.map((st, idx) => {
                    const active = idx === activeDialIndex;
                    return (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => setManualDialIdx({ idx, chapter: 3 })}
                        className={`w-full text-left rounded-2xl border px-4 py-3 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                          active
                            ? "bg-[#EFF6FF] text-[#09111F] border-white shadow-lg"
                            : "bg-[#0B1732]/72 hover:bg-[#102044]/85 text-white border-white/14"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`h-7 w-7 rounded-full text-xs font-mono font-bold flex items-center justify-center shrink-0 ${
                              active
                                ? "bg-[#0640E5] text-white"
                                : "bg-white/10 text-[#FDE68A]"
                            }`}
                          >
                            {st.step}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">
                              {st.code} · <span className="font-normal opacity-80">{st.label}</span>
                            </div>
                            <div className={`text-[11px] truncate ${active ? "text-[#334155]" : "text-white/70"}`}>
                              {st.desc}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            active
                              ? "bg-[#0640E5]/12 text-[#0640E5]"
                              : "bg-white/8 text-white/75"
                          }`}
                        >
                          {st.gate}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Interactive Career Spotlight Card (Salary + How to Start from Zero) */}
              <div className="col-span-6 flex justify-end">
                <div className="w-full max-w-[540px] rounded-[26px] border border-white/22 bg-[#0B1732]/88 backdrop-blur-2xl p-6 shadow-2xl space-y-5">
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#93C5FD]">
                      {t("Intip Jalur Profesi Nyata (Klik untuk ganti)", "Explore Real Entry Tracks")}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {occupationPool.slice(0, 4).map((occ, idx) => {
                        const selected = idx === spotlightOccIdx % occupationPool.length;
                        return (
                          <button
                            key={occ.id}
                            type="button"
                            onClick={() => setSpotlightOccIdx(idx)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#FDE68A] text-[#09111F] border-[#FDE68A]"
                                : "bg-white/8 text-white/80 border-white/16 hover:bg-white/14"
                            }`}
                          >
                            {occ.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#93C5FD]/25 bg-gradient-to-br from-[#0640E5]/24 via-[#0B1B42]/70 to-[#09111F]/90 p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-semibold text-[#93C5FD]">
                          {activeSpotlightOcc.category}
                        </span>
                        <h3 className="text-xl font-bold text-white mt-0.5">
                          {activeSpotlightOcc.title}
                        </h3>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                        {t(activeOccOutlook.id, activeOccOutlook.en)}
                      </span>
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed line-clamp-2">
                      {activeSpotlightOcc.description}
                    </p>

                    {activeSpotlightOcc.salaryRange && (
                      <div className="rounded-xl bg-[#09111F]/70 border border-white/12 px-3.5 py-2.5 flex items-center justify-between gap-2">
                        <span className="text-xs text-white/70">
                          {t("Estimasi penghasilan pasar:", "Market salary range:")}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#FDE68A]">
                          {activeSpotlightOcc.salaryRange}
                        </span>
                      </div>
                    )}
                  </div>

                  {activeStarterSteps.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-white">
                        {t("Yang bisa langsung kamu mulai dari nol:", "Starter steps you can do from zero:")}
                      </div>
                      <div className="space-y-1.5">
                        {activeStarterSteps.map((act) => (
                          <div key={act} className="flex items-start gap-2 text-xs text-white/85">
                            <CheckCircle2 className="h-4 w-4 text-[#93C5FD] shrink-0 mt-0.5" />
                            <span>{act}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeEduPaths.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <GraduationCap className="h-3.5 w-3.5 text-[#FDE68A] mr-1" />
                      {activeEduPaths.map((edu) => (
                        <span
                          key={edu}
                          className="rounded-lg bg-white/8 border border-white/14 px-2.5 py-1 text-[11px] text-white/80"
                        >
                          {edu}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/12">
                    <span className="text-[11px] text-white/60">
                      {t("Cocokkan dengan profilmu dalam 5 menit", "Match against your strengths in 5 mins")}
                    </span>
                    <Link
                      href={isAuthenticated ? `/career-map/${activeSpotlightOcc.slug}` : "/register"}
                      className="h-10 px-5 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <span>{isAuthenticated ? t("Buka jalur ini", "Open track") : t("Cek kecocokanku", "Check my fit")}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 05: Human Mentor Roster + Live Kori Coaching Dialogue */}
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/90 via-[#09111F]/58 to-[#09111F]/72"
              aria-hidden="true"
            />

            <div
              className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-9 items-center"
              style={{
                opacity: Math.min(1, 0.35 + ch5Play * 0.65),
                transform: `translateY(${Math.round((1 - ch5Play) * 12)}px)`,
              }}
            >
              <div className="col-span-5 space-y-6">
                <h2 className="text-[2.75rem] xl:text-[3.45rem] font-medium text-white tracking-[-0.035em] leading-[1.04]">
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
                          <p className="pb-3.5 text-xs text-white/78 leading-relaxed pr-4">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-7 grid grid-cols-1 gap-4">
                {/* Verified Human Mentors Roster */}
                <div className="rounded-[24px] bg-[#0B1732]/86 backdrop-blur-2xl border border-[#93C5FD]/30 p-5 shadow-2xl space-y-3.5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        <span>{t("Mentor Pembimbing & Praktisi Terverifikasi", "Verified Career Mentors & Advisors")}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-white mt-0.5">
                        {t("Karyamu Direview Manusia Sungguhan", "Real Mentors Reviewing Your Work")}
                      </h3>
                    </div>
                    <Link
                      href={isAuthenticated ? "/mentoring" : "/register"}
                      className="shrink-0 h-9 px-4 rounded-full bg-white hover:bg-[#EFF6FF] text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isAuthenticated ? t("Buka Portal", "Open Portal") : t("Temui mentor", "Meet mentors")}</span>
                    </Link>
                  </div>

                  {featuredMentors.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {featuredMentors.slice(0, 2).map((mentor, mIdx) => {
                        const skills = splitCommaList(mentor.expertise, 3);
                        return (
                          <div
                            key={mentor.id}
                            className="rounded-2xl border border-white/14 bg-white/[0.04] p-3.5 space-y-2.5"
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`h-11 w-11 rounded-2xl border border-white/25 text-xs font-bold text-white flex items-center justify-center shrink-0 shadow-md ${
                                  mIdx === 0
                                    ? "bg-gradient-to-br from-[#2563EB] to-[#0B2475]"
                                    : "bg-gradient-to-br from-emerald-500 to-teal-900"
                                }`}
                              >
                                {getInitials(mentor.name)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-bold text-white leading-snug">{mentor.name}</div>
                                <div className="text-[11px] font-medium text-[#93C5FD] leading-snug mt-0.5">
                                  {mentor.headline}
                                </div>
                                <div className="text-[11px] text-white/60 mt-0.5">
                                  {mentor.organization || "Kutub Mentor"} · {mentor.yearsExperience} {t("thn pengalaman", "yrs exp")}
                                </div>
                              </div>
                            </div>
                            {skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {skills.map((sk) => (
                                  <span
                                    key={sk}
                                    className="rounded-md bg-[#09111F]/70 border border-white/12 px-2 py-0.5 text-[10px] text-white/80"
                                  >
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Live Kori Coaching Preview Conversation */}
                <div className="rounded-[24px] bg-[#0B1426]/84 backdrop-blur-2xl border border-white/18 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-[#FDE68A]" />
                      <span className="text-sm font-semibold text-white">
                        {t("Contoh Diskusi bareng Kori · Teman Karier AI", "Inside Kori AI Career Coach")}
                      </span>
                    </div>
                    <Link
                      href={isAuthenticated ? "/ai-mentor" : "/register"}
                      className="shrink-0 h-9 px-4 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isAuthenticated ? t("Chat Kori", "Ask Kori") : t("Coba chat Kori", "Try Kori")}</span>
                    </Link>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-end">
                      <div className="rounded-2xl rounded-br-sm bg-[#0640E5] text-white px-3.5 py-2 max-w-[85%]">
                        {t(
                          "Kori, aku mulai dari nol dan bingung mau masuk Data Engineer—harus mulai dari mana?",
                          "Kori, I am starting from zero for Data Engineer—where do I begin?"
                        )}
                      </div>
                    </div>
                    <div className="flex justify-start">
                      <div className="rounded-2xl rounded-bl-sm bg-white/10 border border-white/14 text-white/90 px-3.5 py-2 max-w-[90%]">
                        <span className="font-semibold text-[#FDE68A]">Kori: </span>
                        {t(
                          "Tenang! Mulai dari Python & SQL dasar dulu minggu ini, lalu susun 1 mini-proyek portofolio untuk direview mentor.",
                          "Start with foundational Python & SQL this week, then ship 1 mini-project for mentor review."
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 06: Live Entry-Level Opportunities Showcase + Closing */}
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/92 via-[#09111F]/54 to-[#09111F]/70"
              aria-hidden="true"
            />

            <div
              className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 my-auto space-y-10"
              style={{
                opacity: Math.min(1, 0.35 + ch6Play * 0.65),
                transform: `translateY(${Math.round((1 - ch6Play) * 12)}px)`,
              }}
            >
              <div className="grid grid-cols-12 gap-8 items-start border-b border-white/15 pb-9">
                <div className="col-span-7 space-y-5">
                  <h2 className="text-[2.85rem] xl:text-[3.55rem] font-medium tracking-[-0.035em] text-white leading-[1.04]">
                    {t(
                      "Jalan ke karier impianmu dimulai hari ini.",
                      "Your path into your dream career starts today."
                    )}
                  </h2>
                  <p className="text-sm text-white/82 max-w-xl leading-relaxed">
                    {t(
                      "Gratis untuk cek minat, lihat skill yang dicari industri, dan buka akses ke peluang magang, beasiswa, dan entry-level.",
                      "Free to map your strengths, audit skill gaps, and unlock real internships and entry-level opportunities."
                    )}
                  </p>

                  {featuredOpportunities.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
                      {featuredOpportunities.slice(0, 2).map((opp) => {
                        const tLabel = OPP_TYPE_LABELS[opp.type] ?? OPP_TYPE_LABELS.INTERNSHIP;
                        return (
                          <Link
                            key={opp.id}
                            href={isAuthenticated ? `/opportunities/${opp.id}` : "/register"}
                            className="group rounded-2xl border border-white/18 bg-[#0B1732]/84 hover:bg-[#102044] backdrop-blur-xl p-4 space-y-2 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
                              <span className="rounded-full bg-[#0640E5]/35 border border-[#93C5FD]/35 px-2.5 py-0.5 text-[#DBEAFE]">
                                {isIndonesianBadge(language, tLabel)}
                              </span>
                              <span className="text-[#FDE68A] font-mono">{opp.workType}</span>
                            </div>
                            <div className="text-sm font-semibold text-white group-hover:text-[#DBEAFE] leading-snug line-clamp-2">
                              {opp.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-white/65">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">{opp.organization} · {opp.location}</span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="h-11 px-7 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg transition-colors"
                    >
                      <span>
                        {isAuthenticated
                          ? t("Lanjut ke dashboard", "Go to dashboard")
                          : t("Mulai perjalanan karierku", "Start my career path")}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={isAuthenticated ? "/opportunities" : "/login"}
                      className="h-11 px-5 rounded-xl border border-white/22 bg-[#0B1732]/75 hover:bg-[#102044] text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                      <span>{t("Gratis untuk pelajar & mahasiswa", "Free for students")}</span>
                    </Link>
                  </div>
                </div>

                <div className="col-span-2 space-y-3 pt-2">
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
      {/* MOBILE (< lg): HUMANIZED CAREER ENTRY FLOW                            */}
      {/* ===================================================================== */}
      <div className="lg:hidden bg-[#09111F] text-white">
        <section className="snap-start relative px-5 pt-24 pb-12 space-y-6 overflow-hidden">
          <Image
            src="/hero-careerpath-bg.jpg"
            alt={t("Pelajar Kutub di ruang belajar modern", "Kutub student in study studio")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center select-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/76 via-[#09111F]/54 to-[#09111F]"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#93C5FD]/35 bg-[#0640E5]/25 px-3 py-1 text-[10px] font-semibold text-[#DBEAFE]">
              <Sparkles className="h-3 w-3 text-[#FDE68A]" />
              <span>{t("Dari Nol → Portofolio → Masuk Kerja", "Zero → Portfolio → Entry Role")}</span>
            </div>

            <h1 className="text-[2.25rem] font-medium tracking-[-0.03em] text-white leading-[1.1]">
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

          <div className="relative z-10 flex justify-center pt-1">
            <HeroCareerEntryCard
              occupations={occupationPool}
              mentors={featuredMentors}
              selectedIdx={selectedHeroOccIdx}
              onSelectIdx={setSelectedHeroOccIdx}
              isAuthenticated={isAuthenticated}
              isIndonesian={language === "id"}
            />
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
                  href={isAuthenticated ? c.href : "/register"}
                  className={`block rounded-[20px] border p-5 space-y-2 backdrop-blur-xl ${
                    idx === 0
                      ? "bg-[#0B1426]/86 border-[#93C5FD]/40"
                      : "bg-[#09111F]/72 border-white/14"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-white">{c.step} · {c.name}</span>
                    <span className="text-[#FDE68A]">{c.effort}</span>
                  </div>
                  <div className="text-sm font-medium text-white">{c.title}</div>
                  <p className="text-xs text-white/75">{c.desc}</p>
                  <div className="text-[11px] font-semibold text-[#93C5FD]">{c.output}</div>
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
            <h2 className="text-xl font-medium text-white">{t("Tangga Siap Kerja & Profesi", "Entry Readiness & Roles")}</h2>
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
            <div className="rounded-[20px] border border-[#93C5FD]/35 bg-[#0B1426]/86 backdrop-blur-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[#FDE68A]">
                <span>{dialStages[mobileDialIdx]?.code}</span>
                <span>{dialStages[mobileDialIdx]?.gate}</span>
              </div>
              <div className="text-base font-medium text-white">{dialStages[mobileDialIdx]?.title}</div>
              <p className="text-xs text-white/80 leading-relaxed">{dialStages[mobileDialIdx]?.desc}</p>
            </div>

            {featuredMentors.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-[#93C5FD]">
                  {t("Mentor Pembimbing Aktif", "Active Career Mentors")}
                </div>
                {featuredMentors.slice(0, 2).map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-white/14 bg-[#0B1732]/84 p-3.5 flex items-center gap-3"
                  >
                    <span className="h-9 w-9 rounded-xl bg-[#2563EB] text-xs font-bold text-white flex items-center justify-center shrink-0">
                      {getInitials(m.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{m.name}</div>
                      <div className="text-[11px] text-[#93C5FD] truncate">{m.headline}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
            {featuredOpportunities.length > 0 && (
              <div className="space-y-2">
                {featuredOpportunities.slice(0, 2).map((opp) => (
                  <Link
                    key={opp.id}
                    href={isAuthenticated ? `/opportunities/${opp.id}` : "/register"}
                    className="block rounded-xl border border-white/18 bg-[#0B1732]/82 p-3 text-xs"
                  >
                    <div className="font-semibold text-white">{opp.title}</div>
                    <div className="text-[11px] text-white/65 mt-0.5">{opp.organization} · {opp.workType}</div>
                  </Link>
                ))}
              </div>
            )}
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

function isIndonesianBadge(
  language: string,
  pair: { id: string; en: string }
): string {
  return language === "en" ? pair.en : pair.id;
}
