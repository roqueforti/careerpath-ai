"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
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
  VERY_HIGH: { id: "Permintaan sangat tinggi", en: "Very high demand" },
  HIGH: { id: "Banyak dicari", en: "High demand" },
  GROWING: { id: "Terus tumbuh", en: "Growing" },
  MODERATE: { id: "Stabil", en: "Steady" },
};

const OPP_TYPE_LABELS: Record<string, { id: string; en: string }> = {
  INTERNSHIP: { id: "Magang", en: "Internship" },
  SCHOLARSHIP: { id: "Beasiswa", en: "Scholarship" },
  TRAINING: { id: "Pelatihan", en: "Training" },
  JOB: { id: "Entry-level", en: "Entry-level" },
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

function HeroTrackSheet({
  occupations,
  selectedIdx,
  onSelectIdx,
  isAuthenticated,
  isIndonesian,
  isActive = true,
}: {
  occupations: PublicOccupationPreview[];
  selectedIdx: number;
  onSelectIdx: (idx: number) => void;
  isAuthenticated: boolean;
  isIndonesian: boolean;
  isActive?: boolean;
}) {
  const [stepIdx, setStepIdx] = useState(2);

  useEffect(() => {
    if (!isActive) return;
    const timers = [
      setTimeout(() => setStepIdx(1), 220),
      setTimeout(() => setStepIdx(2), 720),
      setTimeout(() => setStepIdx(3), 1250),
    ];
    return () => timers.forEach(clearTimeout);
  }, [isActive, selectedIdx]);

  const fallbackOcc: PublicOccupationPreview = {
    id: "fallback-swe",
    slug: "software-engineer",
    title: "Software Engineer",
    category: "Teknologi Informasi",
    description: "Merancang dan membangun perangkat lunak produksi.",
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

  const steps = [
    {
      num: "01",
      title: isIndonesian ? "Cek minat dan level awal" : "Map strengths and baseline",
      meta: isIndonesian ? "5 menit" : "5 min",
    },
    {
      num: "02",
      title: isIndonesian ? "Lihat celah skill yang dicari HR" : "Audit required entry skills",
      meta: isIndonesian ? "Sesuai peran" : "Role-matched",
    },
    {
      num: "03",
      title: isIndonesian ? "Bangun proyek portofolio nyata" : "Ship practical projects",
      meta: isIndonesian ? "Mingguan" : "Weekly",
    },
    {
      num: "04",
      title: isIndonesian ? "Review mentor dan siap melamar" : "Mentor review and job match",
      meta: isIndonesian ? "Tervalidasi" : "Verified",
    },
  ];

  return (
    <div className="w-full max-w-[368px] rounded-2xl border border-white/10 bg-[#0C1526]/90 p-6 space-y-5 select-none">
      {/* Header without nested boxes */}
      <div className="space-y-1.5 border-b border-white/10 pb-4">
        <div className="flex items-center justify-between gap-3 text-xs text-white/55">
          <span>{currentOcc.category}</span>
          <span>{isIndonesian ? outlookLabel.id : outlookLabel.en}</span>
        </div>
        <h3 className="text-lg font-medium tracking-tight text-white">
          {currentOcc.title}
        </h3>
        {currentOcc.salaryRange && (
          <div className="font-mono text-xs text-[#FDE68A] tabular-nums pt-0.5">
            {currentOcc.salaryRange}
          </div>
        )}
      </div>

      {/* 4 clean hairline steps */}
      <div className="divide-y divide-white/8">
        {steps.map((s, idx) => {
          const reached = idx <= stepIdx;
          const active = idx === stepIdx;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`w-full py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                active ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    active
                      ? "text-[#FDE68A] font-medium"
                      : reached
                      ? "text-white/80"
                      : "text-white/40"
                  }`}
                >
                  {s.num}
                </span>
                <span
                  className={`text-xs truncate ${
                    active ? "text-white font-medium" : reached ? "text-white/80" : "text-white/45"
                  }`}
                >
                  {s.title}
                </span>
              </div>
              <span className="font-mono text-[11px] text-white/45 shrink-0">{s.meta}</span>
            </button>
          );
        })}
      </div>

      {/* Flat underline role switcher tabs */}
      {trackPool.length > 1 && (
        <div className="grid grid-cols-3 border-b border-white/10 pt-1">
          {trackPool.map((occ, idx) => {
            const active = idx === selectedIdx % trackPool.length;
            const shortName = occ.title.split(/\s*[&·-]\s*/)[0]?.trim() || occ.title;
            return (
              <button
                key={occ.id}
                type="button"
                onClick={() => onSelectIdx(idx)}
                title={occ.title}
                className={`pb-2 px-1 text-[11px] truncate cursor-pointer border-b-2 -mb-[1px] transition-colors ${
                  active
                    ? "border-white text-white font-medium"
                    : "border-transparent text-white/50 hover:text-white/80"
                }`}
              >
                {shortName}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-xs pt-0.5">
        <span className="text-white/55">
          {isIndonesian ? "Disahkan mentor pembimbing" : "Reviewed by mentors"}
        </span>
        <Link
          href={isAuthenticated ? `/career-map/${currentOcc.slug}` : "/register"}
          className="text-white font-medium hover:text-[#FDE68A] inline-flex items-center gap-1 transition-colors"
        >
          <span>{isIndonesian ? "Lihat jalur" : "Explore"}</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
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

  const ch1Play = useChapterAutoPlay(activeChapter === 0, 1400);
  const ch2Play = useChapterAutoPlay(activeChapter === 1, 1800);
  const ch3Play = useChapterAutoPlay(activeChapter === 2, 3000);
  const ch4Play = useChapterAutoPlay(activeChapter === 3, 2800);
  const ch5Play = useChapterAutoPlay(activeChapter === 4, 1000);
  const ch6Play = useChapterAutoPlay(activeChapter === 5, 1000);

  useEffect(() => {
    document.title =
      language === "en"
        ? "Kutub | Structured Career Guidance Platform for Students"
        : "Kutub | Platform Bimbingan Karier Terstruktur Siswa & Mahasiswa";
  }, [language]);

  const personas = [
    {
      label: t("Mulai dari nol", "From zero"),
      beforeTitle: t("Titik awalmu", "Where you start"),
      beforeText: t(
        "Belum tahu cocok di peran apa, belum punya portofolio, dan bingung skill mana yang diprioritaskan lebih dulu.",
        "Unsure which career fits, no portfolio yet, and uncertain which skills to learn first."
      ),
      afterTitle: t("Bekal masuk kerja", "What you leave with"),
      readinessPct: 86,
      deliverables: [
        t("Peta kecocokan peran berdasarkan minat alamimu", "Personal role-fit map from your strengths"),
        t("Jadwal belajar mingguan agar langsung fokus", "Focused weekly study milestones"),
        t("Karya nyata yang sudah direview mentor industri", "Real projects reviewed by human mentors"),
      ],
    },
    {
      label: t("Beda jurusan", "Career switcher"),
      beforeTitle: t("Titik awalmu", "Where you start"),
      beforeText: t(
        "Latar belakang pendidikan tidak linear dan khawatir kalah saing ketika melamar ke bidang tujuan.",
        "Non-linear academic background and worried about competing for target industry roles."
      ),
      afterTitle: t("Jembatan ke peran baru", "Your transition bridge"),
      readinessPct: 91,
      deliverables: [
        t("Pemetaan celah skill: kejar hanya yang masih kurang", "Exact skill-gap breakdown vs target role"),
        t("Studi kasus terapan untuk membuktikan kemampuanmu", "Applied case studies proving real skill"),
        t("Simulasi wawancara dan bedah CV bersama Kori", "Role-specific interview prep with Kori"),
      ],
    },
    {
      label: t("Siap magang", "Internship ready"),
      beforeTitle: t("Titik awalmu", "Where you start"),
      beforeText: t(
        "Sudah belajar mandiri di luar kelas, namun belum punya bukti terstruktur untuk meyakinkan rekruter.",
        "Already learning independently, yet lacking structured proof for employers."
      ),
      afterTitle: t("Siap lolos seleksi", "Ready for selection"),
      readinessPct: 95,
      deliverables: [
        t("Validasi langsung dari guru BK, dosen, atau praktisi", "Verified endorsement from advisors"),
        t("Peluang magang dan beasiswa yang cocok dengan karyamu", "Matched internships and scholarships"),
        t("Skor kesiapan transparan sebelum mengirim lamaran", "Clear readiness score before applying"),
      ],
    },
  ];

  const activePersona = personas[personaIdx] ?? personas[0];

  const moduleCards = [
    {
      step: "01",
      name: t("Kenali minat", "Discover fit"),
      effort: t("5 menit", "5 min"),
      icon: PhCompass,
      title: t("Temukan peran yang paling pas", "Find roles built for you"),
      output: t("Top 5 profesi terukur", "Top 5 matched roles"),
      desc: t(
        "Tes singkat untuk membaca gaya kerja dan kekuatan alamimu sebelum memilih jalur belajar.",
        "Quick profiling reveals your natural strengths before you commit months."
      ),
      href: "/assessments",
    },
    {
      step: "02",
      name: t("Pilih tujuan", "Pick track"),
      effort: `${stats.occupationsCount}+ ${t("peran", "roles")}`,
      icon: PhMapTrifold,
      title: t("Bandingkan gaji dan syaratnya", "Compare pay and skills"),
      output: t("Daftar celah skill", "Skill-gap checklist"),
      desc: t(
        "Lihat kisaran penghasilan pasar, kompetensi wajib, dan seberapa dekat posisimu saat ini.",
        "See salary bands, required skills, and how close your baseline is today."
      ),
      href: "/career-map",
    },
    {
      step: "03",
      name: t("Tutup gap", "Build skills"),
      effort: t("Mingguan", "Weekly"),
      icon: PhTarget,
      title: t("Roadmap belajar yang terarah", "Focused study roadmap"),
      output: t("Target belajar mingguan", "Weekly milestones"),
      desc: t(
        "Fokus berlatih pada kompetensi yang belum kamu kuasai langkah demi langkah.",
        "Practice only the competencies you still miss step by step."
      ),
      href: "/development-plans",
    },
    {
      step: "04",
      name: t("Bukti karya", "Show proof"),
      effort: t("Review mentor", "Mentor check"),
      icon: PhMedal,
      title: t("Bangun Skill Passport nyata", "Build verified portfolio"),
      output: t("Validasi pembimbing", "Advisor endorsement"),
      desc: t(
        "Unggah proyek dan sertifikat agar ditinjau dan disahkan oleh mentor pembimbing.",
        "Upload projects and certificates for direct review by career mentors."
      ),
      href: "/portfolio",
    },
    {
      step: "05",
      name: t("Masuk kerja", "Enter role"),
      effort: `${stats.opportunitiesCount}+ ${t("peluang", "open")}`,
      icon: PhBriefcase,
      title: t("Lamar magang dan entry role", "Unlock intern and entry roles"),
      output: t("Peluang sesuai bukti", "Proof-matched roles"),
      desc: t(
        "Akses lowongan magang, beasiswa, dan posisi pemula yang langsung sesuai portofoliomu.",
        "Access internships, scholarships, and junior roles matched to your proof."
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
      code: t("Mulai dari nol", "Start from zero"),
      title: t("Kenali arah tanpa menebak", "Find direction from step one"),
      desc: t("Tuntaskan tes 5 menit dan pilih tiga profesi incaranmu.", "Finish the 5-minute check and shortlist three roles."),
      gate: t("Minat dipetakan", "Fit mapped"),
    },
    {
      step: "02",
      code: t("Punya target", "Target set"),
      title: t("Tahu persis skill yang kurang", "See exact skill gaps to close"),
      desc: t("Kunci satu peran tujuan dan aktifkan target mingguanmu.", "Lock one target role and activate weekly milestones."),
      gate: t("Roadmap aktif", "Roadmap live"),
    },
    {
      step: "03",
      code: t("Bangun karya", "Build proof"),
      title: t("Hasilkan bukti proyek nyata", "Ship proof recruiters can inspect"),
      desc: t("Dokumentasikan tugas, studi kasus, dan sertifikat ke Skill Passport.", "Document applied work inside your Skill Passport."),
      gate: t("Karya terunggah", "Work uploaded"),
    },
    {
      step: "04",
      code: t("Validasi mentor", "Mentor check"),
      title: t("Direview mentor dan praktisi", "Reviewed by human career mentors"),
      desc: t("Pembimbing memeriksa karyamu dan memberi umpan balik langsung.", "Mentors review your deliverables and endorse readiness."),
      gate: t("Disahkan mentor", "Mentor approved"),
    },
    {
      step: "05",
      code: t("Siap masuk kerja", "Entry ready"),
      title: t("Melamar magang dan kerja lebih siap", "Apply for internships and entry roles"),
      desc: t("Cocokkan portofoliomu dengan lowongan dan beasiswa yang terbuka.", "Match your portfolio to open internships and junior roles."),
      gate: t("Siap melamar", "Ready to apply"),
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
        "Kalau mulai dari nol atau beda jurusan, apa masih punya peluang?",
        "Can I break into my dream role if I start from zero?"
      ),
      a: t(
        "Bisa. Kutub membaca kekuatan alamimu lebih dulu, lalu menyusun daftar skill dan latihan mingguan yang perlu kamu kejar bertahap.",
        "Yes. Kutub maps your natural strengths first, then breaks down missing skills into weekly milestones."
      ),
    },
    {
      q: t(
        "Bagaimana karyaku di Skill Passport membantu saat melamar?",
        "How does Skill Passport help when applying for roles?"
      ),
      a: t(
        "Setiap proyek dan sertifikatmu dapat ditinjau oleh guru BK, dosen, atau mentor praktisi sehingga perekrut melihat bukti kerja yang terverifikasi.",
        "Advisors and practitioners review your projects so employers see verified evidence beyond a resume."
      ),
    },
    {
      q: t(
        "Apakah Kori AI memberi saran berdasarkan data akunku sendiri?",
        "Does Kori AI base feedback on my real records?"
      ),
      a: t(
        "Ya. Kori hanya membaca profil, hasil asesmen, progres belajar, dan bukti karyamu tanpa mengarang pencapaian.",
        "Yes. Kori reads strictly from your verified profile, assessments, and submitted artifacts."
      ),
    },
  ];

  const chapterRailLabels = [
    t("Beranda", "Intro"),
    t("Konsep", "Approach"),
    t("Jalan masuk", "Roadmap"),
    t("Jalur profesi", "Tracks"),
    t("Mentor", "Mentors"),
    t("Mulai", "Start"),
  ];

  const currentHeroOcc = occupationPool[selectedHeroOccIdx % occupationPool.length] ?? occupationPool[0];

  return (
    <div id="home" className="relative bg-[#09111F] text-white">
      {/* ===================================================================== */}
      {/* DESKTOP (lg+): EDITORIAL 1-PAGE SCROLLYTELLING STAGE                  */}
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
                        ? "w-1.5 h-6 bg-[#FDE68A]"
                        : "w-1.5 h-1.5 bg-white/35 group-hover:bg-white/80"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* CHAPTER 01: Calm Photographic Hero + Unboxed Track Ledger */}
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
                transform: `scale(${1.04 - ch1Play * 0.04})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/88 via-[#09111F]/44 to-[#09111F]/54"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/72 via-transparent to-[#09111F]/35"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              <div
                className="hidden xl:flex col-span-2 flex-col justify-center gap-8"
                style={{
                  opacity: Math.min(1, 0.55 + ch1Play * 0.45),
                  transform: `translateY(${Math.round((1 - ch1Play) * 8)}px)`,
                }}
              >
                <div>
                  <div className="text-3xl font-medium tracking-tight text-white tabular-nums">5</div>
                  <div className="text-xs text-white/68 mt-1">{t("Langkah siap kerja", "Steps to entry")}</div>
                </div>
                <div>
                  <div className="text-3xl font-medium tracking-tight text-white tabular-nums">
                    {stats.occupationsCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-white/68 mt-1">{t("Jalur karier nyata", "Real career tracks")}</div>
                </div>
                <div>
                  <div className="text-3xl font-medium tracking-tight text-[#FDE68A] tabular-nums">
                    {stats.opportunitiesCount.toLocaleString("id-ID")}+
                  </div>
                  <div className="text-xs text-white/68 mt-1">{t("Peluang magang & kerja", "Live opportunities")}</div>
                </div>
              </div>

              <div
                className="col-span-7 xl:col-span-6 space-y-6"
                style={{
                  transform: `translateY(${Math.round((1 - ch1Play) * 10)}px)`,
                }}
              >
                <div className="space-y-4">
                  <h1 className="text-[3.25rem] xl:text-[4.15rem] font-medium tracking-[-0.035em] leading-[1.08] text-[#F8FAFC]">
                    {t(
                      "Temukan jalan masuk ke karier impianmu",
                      "Find your path into your dream career"
                    )}
                  </h1>
                  <p className="text-sm sm:text-base text-white/76 max-w-md leading-relaxed">
                    {t(
                      "Dari nol hingga punya portofolio yang direview mentor industri. Terarah untuk siswa, mahasiswa, dan lulusan baru.",
                      "Go from beginner to a mentor-reviewed portfolio. Built for students and early-career talent."
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/register"}
                    className="h-11 px-6 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-sm font-medium inline-flex items-center gap-2 transition-colors"
                  >
                    <span>
                      {isAuthenticated
                        ? t("Lanjut ke dashboard", "Open dashboard")
                        : t("Mulai cek jalur karierku", "Find my career track")}
                    </span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                  <a
                    href="#ch-orbit"
                    onClick={(e) => {
                      e.preventDefault();
                      snapToChapter(1);
                    }}
                    className="h-11 px-5 rounded-xl border border-white/20 text-white/90 hover:bg-white/10 text-sm font-normal inline-flex items-center transition-colors"
                  >
                    {t("Lihat cara kerjanya", "See how it works")}
                  </a>
                </div>

                <div className="max-w-md pt-1">
                  <KoriCompanionBanner
                    seamless
                    badge={`Kori · ${currentHeroOcc.title}`}
                    step={6}
                    message={t(
                      "Bareng Kori dan mentor pembimbing, susun skill dan portofolio sesuai bidang yang kamu tuju.",
                      "With Kori and human advisors, build skills and proof tailored to your target role."
                    )}
                  />
                </div>
              </div>

              <div
                className="col-span-5 xl:col-span-4 flex justify-end"
                style={{
                  opacity: Math.min(1, 0.5 + ch1Play * 0.5),
                  transform: `translateY(${Math.round((1 - ch1Play) * 10)}px)`,
                }}
              >
                <HeroTrackSheet
                  occupations={occupationPool}
                  selectedIdx={selectedHeroOccIdx}
                  onSelectIdx={setSelectedHeroOccIdx}
                  isAuthenticated={isAuthenticated}
                  isIndonesian={language === "id"}
                  isActive={activeChapter === 0}
                />
              </div>
            </div>
          </section>

          {/* CHAPTER 02: Before -> After Career Clarity (Single Layer, No Nested Boxes) */}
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
                transform: `scale(${1.04 - ch2Play * 0.04})`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09111F]/90 via-[#09111F]/54 to-[#09111F]/68"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 space-y-6">
                <h2 className="text-[2.95rem] xl:text-[3.65rem] font-medium tracking-[-0.035em] leading-[1.06] text-[#F8FAFC]">
                  {t(
                    "Mulai dari nol. Punya arah jelas sampai siap melamar.",
                    "Start from zero. Build proof until you are ready to apply."
                  )}
                </h2>

                <p className="text-sm sm:text-base text-white/78 max-w-lg leading-relaxed">
                  {t(
                    "Kamu tidak harus langsung menguasai semuanya. Kutub menunjukkan peran yang cocok denganmu, skill yang dicari perekrut, dan karya nyata yang membuat profilmu dipercaya.",
                    "You do not need to know everything upfront. Kutub shows roles that fit, skills recruiters seek, and verified work that builds trust."
                  )}
                </p>

                <div className="inline-flex border-b border-white/15 gap-6">
                  {personas.map((p, idx) => {
                    const active = idx === personaIdx;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setPersonaIdx(idx)}
                        className={`pb-2.5 text-sm cursor-pointer border-b-2 -mb-[1px] transition-colors ${
                          active
                            ? "border-[#FDE68A] text-white font-medium"
                            : "border-transparent text-white/55 hover:text-white/85"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-6 flex justify-end">
                <div className="w-full max-w-[460px] rounded-2xl border border-white/10 bg-[#0C1526]/90 p-6 sm:p-7 space-y-6">
                  <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                    <div>
                      <div className="text-xs text-white/55">{activePersona.label}</div>
                      <h3 className="text-lg font-medium text-white mt-0.5">
                        {t("Perubahan yang kamu bawa", "What changes for you")}
                      </h3>
                    </div>
                    <div className="font-mono text-2xl font-medium text-[#FDE68A] tabular-nums">
                      {activePersona.readinessPct}%
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-white/50">{activePersona.beforeTitle}</div>
                    <p className="text-sm text-white/75 leading-relaxed">
                      {activePersona.beforeText}
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-5 space-y-3">
                    <div className="text-xs font-medium text-[#FDE68A]">{activePersona.afterTitle}</div>
                    <ul className="space-y-2.5">
                      {activePersona.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                          <Check className="h-4 w-4 text-white/60 shrink-0 mt-0.5" strokeWidth={1.5} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-white/10 pt-4 flex items-center justify-between text-xs">
                    <span className="text-white/55">
                      {t("Terhubung ke kurikulum industri", "Aligned with industry roles")}
                    </span>
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="text-white font-medium hover:text-[#FDE68A] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{isAuthenticated ? t("Buka progresku", "Open progress") : t("Coba gratis", "Start free")}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 03: Quiet 5-Step Career Sequence */}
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111F]/90 via-[#09111F]/48 to-[#09111F]/66"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 space-y-6">
              <div className="flex items-end justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <h2 className="text-[2.6rem] xl:text-[3.25rem] font-medium text-[#F8FAFC] tracking-[-0.03em] leading-[1.06]">
                    {t("Lima langkah berurutan hingga siap kerja", "Five sequential steps to career entry")}
                  </h2>
                </div>

                <Link
                  href={isAuthenticated ? "/assessments" : "/register"}
                  className="shrink-0 h-10 px-5 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{isAuthenticated ? t("Buka langkah ini", "Open step") : t("Mulai langkah 01", "Start step 01")}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>

              <div className="relative grid grid-cols-5 gap-4 pt-1">
                <div className="pointer-events-none absolute top-[18px] left-[10%] right-[10%] h-px bg-white/15" aria-hidden="true">
                  <div
                    className="h-full bg-[#FDE68A] transition-all duration-300"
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
                      className="relative z-10 flex flex-col items-center cursor-pointer group focus:outline-none"
                    >
                      <span
                        className={`h-7 px-3 rounded-lg text-[11px] font-mono inline-flex items-center border transition-colors ${
                          current
                            ? "bg-[#EFF6FF] text-[#09111F] border-white font-medium"
                            : passed
                            ? "bg-[#0C1526] text-[#FDE68A] border-white/25"
                            : "bg-[#0C1526]/90 text-white/55 border-white/12 group-hover:text-white"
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
                      className={`group rounded-2xl border p-5 min-h-[248px] flex flex-col justify-between ${
                        highlighted
                          ? "bg-[#EFF6FF] text-[#09111F] border-white"
                          : "bg-[#0C1526]/90 hover:bg-[#111D33] text-white border-white/10"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <div className="inline-flex items-center gap-2">
                            <StageIcon
                              weight="regular"
                              className={`h-4 w-4 ${highlighted ? "text-[#09111F]" : "text-white/65"}`}
                              aria-hidden="true"
                            />
                            <span className={`font-medium ${highlighted ? "text-[#09111F]" : "text-white"}`}>
                              {card.name}
                            </span>
                          </div>
                          <span className={`font-mono text-[11px] ${highlighted ? "text-[#09111F]/65" : "text-white/50"}`}>
                            {card.effort}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className={`text-base font-medium leading-snug ${highlighted ? "text-[#09111F]" : "text-white"}`}>
                            {card.title}
                          </h3>
                          <p className={`text-xs leading-relaxed ${highlighted ? "text-[#334155]" : "text-white/70"}`}>
                            {card.desc}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-4">
                        <div className={`text-[11px] font-mono ${highlighted ? "text-[#1E40AF]" : "text-[#FDE68A]"}`}>
                          {card.output}
                        </div>
                        <div
                          className={`pt-2.5 border-t flex items-center justify-between text-xs font-medium ${
                            highlighted
                              ? "border-[#09111F]/12 text-[#09111F]"
                              : "border-white/10 text-white/90"
                          }`}
                        >
                          <span>{isAuthenticated ? t("Buka", "Open") : t("Pelajari", "Explore")}</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-white/70 pt-1">
                <span>
                  <strong className="text-white font-medium mr-1 tabular-nums">
                    {stats.occupationsCount.toLocaleString("id-ID")}+
                  </strong>
                  {t("Pilihan karier", "Career tracks")}
                </span>
                <span>
                  <strong className="text-white font-medium mr-1 tabular-nums">
                    {stats.competenciesCount.toLocaleString("id-ID")}+
                  </strong>
                  {t("Kompetensi industri", "Industry skills")}
                </span>
                <span>
                  <strong className="text-[#FDE68A] font-medium mr-1 tabular-nums">
                    {stats.opportunitiesCount.toLocaleString("id-ID")}+
                  </strong>
                  {t("Peluang terbuka", "Active roles")}
                </span>
              </div>
            </div>
          </section>

          {/* CHAPTER 04: Editorial Milestone List + Un-nested Career Track Sheet */}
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

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-10 items-center">
              <div className="col-span-5 space-y-5">
                <div className="space-y-2.5">
                  <h2 className="text-[2.5rem] xl:text-[3.1rem] font-medium tracking-[-0.035em] leading-[1.06] text-[#F8FAFC]">
                    {activeDial.title}
                  </h2>
                  <p className="text-sm text-white/70 leading-relaxed max-w-md">
                    {t(
                      "Lima tolok ukur berbasis bukti dari eksplorasi awal hingga siap melamar magang dan kerja.",
                      "Five evidence-backed milestones taking you from exploration to entry readiness."
                    )}
                  </p>
                </div>

                <div className="divide-y divide-white/10 border-y border-white/10">
                  {dialStages.map((st, idx) => {
                    const active = idx === activeDialIndex;
                    return (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => setManualDialIdx({ idx, chapter: 3 })}
                        className={`w-full py-3.5 text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                          active ? "text-white" : "text-white/50 hover:text-white/80"
                        }`}
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span className={`font-mono text-xs tabular-nums ${active ? "text-[#FDE68A]" : "text-white/40"}`}>
                            {st.step}
                          </span>
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-sm font-medium">{st.code}</div>
                            {active && (
                              <p className="text-xs text-white/75 leading-relaxed pr-2">{st.desc}</p>
                            )}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] shrink-0 text-white/55">{st.gate}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Single-Layer Career Track Sheet */}
              <div className="col-span-7 flex justify-end">
                <div className="w-full max-w-[540px] rounded-2xl border border-white/10 bg-[#0C1526]/92 p-6 sm:p-7 space-y-5">
                  <div className="grid grid-cols-3 border-b border-white/10 gap-2">
                    {occupationPool.slice(0, 3).map((occ, idx) => {
                      const selected = idx === spotlightOccIdx % Math.min(3, occupationPool.length);
                      return (
                        <button
                          key={occ.id}
                          type="button"
                          onClick={() => setSpotlightOccIdx(idx)}
                          title={occ.title}
                          className={`pb-2.5 text-xs text-left truncate cursor-pointer border-b-2 -mb-[1px] transition-colors ${
                            selected
                              ? "border-[#FDE68A] text-white font-medium"
                              : "border-transparent text-white/50 hover:text-white/80"
                          }`}
                        >
                          {occ.title}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2 border-b border-white/10 pb-5">
                    <div className="flex items-center justify-between gap-3 text-xs text-white/55">
                      <span>{activeSpotlightOcc.category}</span>
                      <span>{t(activeOccOutlook.id, activeOccOutlook.en)}</span>
                    </div>
                    <h3 className="text-xl font-medium text-white">
                      {activeSpotlightOcc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed line-clamp-2">
                      {activeSpotlightOcc.description}
                    </p>
                    {activeSpotlightOcc.salaryRange && (
                      <div className="pt-1 flex items-baseline gap-2 text-xs">
                        <span className="text-white/55">{t("Kisaran penghasilan:", "Salary range:")}</span>
                        <span className="font-mono text-sm text-[#FDE68A] tabular-nums">
                          {activeSpotlightOcc.salaryRange}
                        </span>
                      </div>
                    )}
                  </div>

                  {activeStarterSteps.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="text-xs font-medium text-white/65">
                        {t("Langkah awal yang bisa langsung dicoba", "First steps you can try from zero")}
                      </div>
                      <ol className="space-y-2">
                        {activeStarterSteps.map((act, aIdx) => (
                          <li key={act} className="flex items-baseline gap-3 text-xs sm:text-sm text-white/85">
                            <span className="font-mono text-[11px] text-white/45 shrink-0">0{aIdx + 1}</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {activeEduPaths.length > 0 && (
                    <div className="text-xs text-white/60 border-t border-white/10 pt-4">
                      <span className="text-white/45">{t("Jalur studi relevan:", "Relevant majors:")}</span>{" "}
                      <span className="text-white/80">{activeEduPaths.join(" · ")}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-white/55">
                      {t("Cocokkan dengan profilmu dalam 5 menit", "Compare with your profile in 5 min")}
                    </span>
                    <Link
                      href={isAuthenticated ? `/career-map/${activeSpotlightOcc.slug}` : "/register"}
                      className="h-9 px-4 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <span>{isAuthenticated ? t("Buka jalur", "Open track") : t("Cek kecocokanku", "Check fit")}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 05: Human Mentors Roster + Grounded FAQ & Kori Guidance */}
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
              className="relative z-10 max-w-[1280px] mx-auto w-full px-6 sm:px-10 grid grid-cols-12 gap-10 items-center"
              style={{
                opacity: Math.min(1, 0.35 + ch5Play * 0.65),
                transform: `translateY(${Math.round((1 - ch5Play) * 10)}px)`,
              }}
            >
              <div className="col-span-5 space-y-6">
                <h2 className="text-[2.65rem] xl:text-[3.3rem] font-medium text-[#F8FAFC] tracking-[-0.035em] leading-[1.06]">
                  {t("Didampingi mentor sungguhan dan Kori AI", "Guided by human mentors and Kori")}
                </h2>

                <div className="divide-y divide-white/12 border-y border-white/12">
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
                          <span className="text-white/60 shrink-0">
                            {open ? <Minus className="h-4 w-4" strokeWidth={1.5} /> : <Plus className="h-4 w-4" strokeWidth={1.5} />}
                          </span>
                        </button>
                        {open && (
                          <p className="pb-3.5 text-xs text-white/75 leading-relaxed pr-4">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-7 flex justify-end">
                <div className="w-full max-w-[540px] rounded-2xl border border-white/10 bg-[#0C1526]/92 p-6 sm:p-7 space-y-6">
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <div className="text-xs text-white/55">
                        {t("Pembimbing dan praktisi aktif", "Active advisors and practitioners")}
                      </div>
                      <h3 className="text-lg font-medium text-white mt-0.5">
                        {t("Karyamu ditinjau manusia, bukan sekadar skor otomatis", "Real people reviewing your work")}
                      </h3>
                    </div>
                    <Link
                      href={isAuthenticated ? "/mentoring" : "/register"}
                      className="shrink-0 text-xs font-medium text-white hover:text-[#FDE68A] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{isAuthenticated ? t("Portal mentor", "Mentor portal") : t("Temui mentor", "Meet mentors")}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>

                  {featuredMentors.length > 0 && (
                    <div className="divide-y divide-white/10">
                      {featuredMentors.slice(0, 2).map((mentor) => {
                        const skills = splitCommaList(mentor.expertise, 3);
                        return (
                          <div key={mentor.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5">
                            <div className="h-10 w-10 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-white flex items-center justify-center shrink-0">
                              {getInitials(mentor.name)}
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <div className="text-sm font-medium text-white">{mentor.name}</div>
                                <span className="font-mono text-[11px] text-white/50 shrink-0 tabular-nums">
                                  {mentor.yearsExperience} {t("thn", "yrs")}
                                </span>
                              </div>
                              <div className="text-xs text-white/75">{mentor.headline} · {mentor.organization || "Kutub"}</div>
                              {skills.length > 0 && (
                                <div className="text-[11px] text-white/55">
                                  {skills.join(" · ")}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-5 flex items-start justify-between gap-5">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-[#FDE68A]">
                        {t("Kori · Konsultasi CV & simulasi wawancara", "Kori · CV review & mock interviews")}
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">
                        {t(
                          "Membantu merapikan langkah belajarmu setiap minggu berdasarkan progres asesmen dan karya yang sudah kamu unggah.",
                          "Guides weekly study steps grounded strictly in your assessments and uploaded portfolio."
                        )}
                      </p>
                    </div>
                    <Link
                      href={isAuthenticated ? "/ai-mentor" : "/register"}
                      className="shrink-0 h-9 px-4 rounded-xl border border-white/20 hover:bg-white/10 text-xs font-medium text-white inline-flex items-center transition-colors"
                    >
                      {isAuthenticated ? t("Chat Kori", "Open chat") : t("Coba", "Try")}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 06: Closing + Quiet Entry Opportunities Row */}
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
                opacity: Math.min(1, 0.4 + ch6Play * 0.6),
                transform: `translateY(${Math.round((1 - ch6Play) * 10)}px)`,
              }}
            >
              <div className="grid grid-cols-12 gap-8 items-start border-b border-white/15 pb-9">
                <div className="col-span-7 space-y-5">
                  <h2 className="text-[2.75rem] xl:text-[3.45rem] font-medium tracking-[-0.035em] text-[#F8FAFC] leading-[1.06]">
                    {t(
                      "Mulai susun jalan masuk kariermu hari ini",
                      "Start building your career entry path today"
                    )}
                  </h2>
                  <p className="text-sm text-white/78 max-w-lg leading-relaxed">
                    {t(
                      "Gratis untuk cek minat, memetakan celah skill, dan menjangkau peluang magang maupun beasiswa aktif.",
                      "Free to map strengths, close skill gaps, and connect to open internships and scholarships."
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
                            className="group rounded-xl border border-white/12 bg-[#0C1526]/86 hover:bg-[#111D33] p-4 space-y-1.5 transition-colors"
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono text-white/55">
                              <span>{isIndonesianBadge(language, tLabel)}</span>
                              <span>{opp.workType}</span>
                            </div>
                            <div className="text-sm font-medium text-white leading-snug line-clamp-2">
                              {opp.title}
                            </div>
                            <div className="text-xs text-white/60 truncate">
                              {opp.organization} · {opp.location}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-1">
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="h-11 px-6 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-sm font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <span>
                        {isAuthenticated
                          ? t("Lanjut ke dashboard", "Go to dashboard")
                          : t("Buat akun gratis", "Create free account")}
                      </span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>

                <div className="col-span-2 space-y-3 pt-2">
                  <h3 className="text-xs font-medium text-white">{t("Modul platform", "Platform modules")}</h3>
                  <ul className="space-y-2 text-xs text-white/70">
                    <li><Link href="/assessments" className="hover:text-white">Assess</Link></li>
                    <li><Link href="/career-map" className="hover:text-white">Career Map</Link></li>
                    <li><Link href="/development-plans" className="hover:text-white">Develop IDP</Link></li>
                    <li><Link href="/portfolio" className="hover:text-white">Skill Passport</Link></li>
                    <li><Link href="/opportunities" className="hover:text-white">Match Opportunities</Link></li>
                  </ul>
                </div>

                <div className="col-span-3 space-y-3 pt-2">
                  <h3 className="text-xs font-medium text-white">{t("Informasi", "Information")}</h3>
                  <ul className="space-y-2 text-xs text-white/70">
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
      {/* MOBILE (< lg): CLEAN EDITORIAL READING FLOW                           */}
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
            <h1 className="text-[2.2rem] font-medium tracking-[-0.03em] text-[#F8FAFC] leading-[1.1]">
              {t("Temukan jalan masuk ke karier impianmu", "Find your path into your dream career")}
            </h1>
            <p className="text-xs text-white/75 leading-relaxed">
              {t(
                "Dari nol hingga punya portofolio yang direview mentor industri.",
                "Go from zero to a mentor-reviewed portfolio."
              )}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/register"}
                className="h-11 px-6 rounded-xl bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-medium inline-flex items-center transition-colors"
              >
                {isAuthenticated ? t("Buka dashboard", "Open dashboard") : t("Cek jalur karierku", "Find my track")}
              </Link>
              <a
                href="#mobile-stages"
                className="h-11 px-5 rounded-xl border border-white/22 text-xs text-white inline-flex items-center gap-1.5"
              >
                <span>{t("Lihat cara kerjanya", "See how it works")}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>

            <div className="pt-1">
              <KoriCompanionBanner
                seamless
                badge={`Kori · ${currentHeroOcc.title}`}
                step={6}
                message={t(
                  "Bareng Kori dan mentor, susun skill hingga portofoliomu siap dilamar.",
                  "With Kori and mentors, turn skills into a job-ready portfolio."
                )}
              />
            </div>
          </div>

          <div className="relative z-10 flex justify-center pt-1">
            <HeroTrackSheet
              occupations={occupationPool}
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
              {t("Lima langkah hingga siap kerja", "Five steps to career entry")}
            </h2>
            <div className="space-y-3">
              {moduleCards.map((c, idx) => (
                <Link
                  key={c.step}
                  href={isAuthenticated ? c.href : "/register"}
                  className={`block rounded-xl border p-5 space-y-1.5 ${
                    idx === 0
                      ? "bg-[#EFF6FF] text-[#09111F] border-white"
                      : "bg-[#0C1526]/90 text-white border-white/12"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{c.step} · {c.name}</span>
                    <span className={`font-mono ${idx === 0 ? "text-[#09111F]/65" : "text-white/55"}`}>{c.effort}</span>
                  </div>
                  <div className="text-sm font-medium">{c.title}</div>
                  <p className={`text-xs ${idx === 0 ? "text-[#334155]" : "text-white/70"}`}>{c.desc}</p>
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
            <h2 className="text-xl font-medium text-white">{t("Tangga siap kerja", "Entry readiness")}</h2>
            <div className="flex gap-4 overflow-x-auto border-b border-white/15 pb-0">
              {dialStages.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setMobileDialIdx(idx)}
                  className={`pb-2 text-xs whitespace-nowrap cursor-pointer border-b-2 -mb-[1px] ${
                    idx === mobileDialIdx
                      ? "border-[#FDE68A] text-white font-medium"
                      : "border-transparent text-white/55"
                  }`}
                >
                  {st.code}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-white/12 bg-[#0C1526]/90 p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>{dialStages[mobileDialIdx]?.code}</span>
                <span className="font-mono text-[#FDE68A]">{dialStages[mobileDialIdx]?.gate}</span>
              </div>
              <div className="text-base font-medium text-white">{dialStages[mobileDialIdx]?.title}</div>
              <p className="text-xs text-white/75 leading-relaxed">{dialStages[mobileDialIdx]?.desc}</p>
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
            <h2 className="text-2xl font-medium">{t("Mulai susun jalan masuk kariermu hari ini", "Start your career path today")}</h2>
            {featuredOpportunities.length > 0 && (
              <div className="space-y-2.5">
                {featuredOpportunities.slice(0, 2).map((opp) => (
                  <Link
                    key={opp.id}
                    href={isAuthenticated ? `/opportunities/${opp.id}` : "/register"}
                    className="block rounded-xl border border-white/12 bg-[#0C1526]/88 p-3.5 text-xs"
                  >
                    <div className="font-medium text-white">{opp.title}</div>
                    <div className="text-[11px] text-white/60 mt-0.5">{opp.organization} · {opp.workType}</div>
                  </Link>
                ))}
              </div>
            )}
            <div>
              <Link href={isAuthenticated ? "/dashboard" : "/register"} className="w-full h-11 rounded-xl bg-[#EFF6FF] text-[#09111F] text-xs font-medium inline-flex items-center justify-center">
                {isAuthenticated ? t("Buka dashboard", "Open dashboard") : t("Buat akun gratis", "Create free account")}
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
