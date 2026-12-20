"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Compass,
  ArrowRight,
  Bot,
  Award,
  CheckCircle2,
  TrendingUp,
  Building2,
  GraduationCap,
  Briefcase,
  FileCheck,
  ExternalLink,
  ChevronRight,
  Info,
  Clock,
  Zap,
  Target,
  X,
  Lock,
  LogIn,
} from "lucide-react";
import { buildLoginGateHref } from "@/lib/auth/gate-href";
import {
  CuteStudentAvatar,
  IconCoolRocket,
  IconCoolShip,
  IconCoolPassport,
  IconCoolAI,
} from "@/components/CustomIcons";

interface CareerNodeDetail {
  id: string;
  title: string;
  category: string;
  organization: string;
  onetCode: string;
  kbjiCode: string;
  fitPercentage: number;
  salaryRange: string;
  timeToAchieve: string;
  popularityText: string;
  description: string;
  whyFit: string;
  badges: string[];
  matchedSkills: string[];
  gapSkills: string[];
  idpPhases: Array<{ phase: string; title: string; tasks: string[] }>;
  recommendedCertifications: string[];
}

interface CareerExplorerGraphProps {
  candidateName?: string;
  candidateRole?: string;
  candidateLevel?: string;
  candidateTrack?: string;
  targetCareer?: string;
  requireAuthForInteraction?: boolean;
}

export default function CareerExplorerGraph({
  candidateName = "Profil Talenta Digital",
  candidateRole = "Mahasiswa / Lulusan Vokasi",
  candidateLevel = "Tingkat 4: READY",
  candidateTrack = "Pendidikan Vokasi & Rekayasa TI",
  targetCareer = "Software Engineer & Tech Lead",
  requireAuthForInteraction = false,
}: CareerExplorerGraphProps = {}) {
  const [filter, setFilter] = useState<"all" | "job" | "education" | "featured">("all");
  const [selectedNode, setSelectedNode] = useState<CareerNodeDetail | null>(null);
  const [activeBranch, setActiveBranch] = useState<string>("se");
  const [authModalNext, setAuthModalNext] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [canvasVisible, setCanvasVisible] = useState(false);

  useEffect(() => {
    const node = canvasRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setCanvasVisible(true));
      return () => cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setCanvasVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedNode && !authModalNext) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (authModalNext) setAuthModalNext(null);
        else if (selectedNode) setSelectedNode(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNode, authModalNext]);

  function openNodeOrAuth(node: CareerNodeDetail, nextPath = "/career-map") {
    if (requireAuthForInteraction) {
      setAuthModalNext(nextPath);
      return;
    }
    setSelectedNode(node);
  }

  function changeFilterOrAuth(nextFilter: "all" | "job" | "education" | "featured") {
    if (requireAuthForInteraction) {
      setAuthModalNext("/career-map");
      return;
    }
    setFilter(nextFilter);
  }

  const CAREER_NODES: Record<string, CareerNodeDetail> = {
    se: {
      id: "se",
      title: "Software Engineer & Tech Lead",
      category: "Rekayasa Perangkat Lunak & Sistem Enterprise",
      organization: "Industri Perangkat Lunak & Sistem Enterprise",
      onetCode: "15-1252.00 (Software Developers)",
      kbjiCode: "2512 (Pengembang Perangkat Lunak)",
      fitPercentage: 94,
      salaryRange: "Rp 12.000.000 - Rp 22.000.000 / bln",
      timeToAchieve: "6 - 12 Bulan (3 Fase IDP)",
      popularityText: "94% talenta dengan profil RIASEC I-E-R sukses di jalur ini",
      description:
        "Merancang, mengembangkan, dan memimpin arsitektur sistem informasi enterprise modern. Bertanggung jawab atas skalabilitas aplikasi, arsitektur microservices, keandalan basis data, dan kepatuhan standar rekayasa perangkat lunak internasional.",
      whyFit:
        "Sangat selaras dengan keahlian Full-Stack modern (Next.js, TypeScript, Laravel, PostgreSQL) dan dimensi Holland Investigative-Enterprising (analisis teknis + kepemimpinan tim).",
      badges: ["Gaji Tertinggi", "Paling Direkomendasikan", "High Growth Tech"],
      matchedSkills: [
        "Next.js & React.js",
        "TypeScript",
        "Laravel & PHP",
        "PostgreSQL",
        "RESTful API",
        "Git Workflow",
      ],
      gapSkills: [
        "Docker & Containerization",
        "Microservices Architecture",
        "Security & CI/CD Pipeline",
      ],
      idpPhases: [
        {
          phase: "Fase 1 (Bulan 1-3)",
          title: "Fondasi & Sertifikasi Kompetensi Nasional",
          tasks: [
            "Penyelesaian Sertifikasi BNSP Rekayasa Perangkat Lunak",
            "Deep dive Docker & containerization untuk backend sistem enterprise",
          ],
        },
        {
          phase: "Fase 2 (Bulan 4-6)",
          title: "Penguatan Portofolio Industri Enterprise",
          tasks: [
            "Pengembangan modul analitik sistem monitoring berskala enterprise",
            "Audit performa kueri basis data PostgreSQL dan optimasi indexing",
          ],
        },
        {
          phase: "Fase 3 (Bulan 7-12)",
          title: "Kesiapan Seleksi Rekrutmen Profesional & Lead",
          tasks: [
            "Simulasi technical interview & live coding arsitektur sistem",
            "Validasi portofolio dengan praktisi industri & asesor kompetensi",
          ],
        },
      ],
      recommendedCertifications: [
        "BNSP Rekayasa Perangkat Lunak (Software Development)",
        "AWS Certified Solutions Architect / Cloud Practitioner",
        "PostgreSQL Certified Professional",
      ],
    },
    fswd: {
      id: "fswd",
      title: "Full-Stack Web Developer",
      category: "Teknologi Informasi & Aplikasi Web Modern",
      organization: "Industri Teknologi & Web Enterprise Nasional",
      onetCode: "15-1254.00 (Web Developers)",
      kbjiCode: "2512 (Pengembang Web)",
      fitPercentage: 92,
      salaryRange: "Rp 10.000.000 - Rp 15.000.000 / bln",
      timeToAchieve: "3 - 6 Bulan (Fastest Path)",
      popularityText: "Jalur tercepat dengan 92% kesesuaian kurikulum vokasi teknologi informasi",
      description:
        "Membangun antarmuka interaktif responsif berbasis Next.js/Tailwind CSS dan backend modular berkecepatan tinggi dengan integrasi API enterprise.",
      whyFit:
        "Mengoptimalkan keahlian inti pengembangan web modern yang terverifikasi (Next.js, Laravel, Tailwind CSS).",
      badges: ["Fastest Path", "In-Demand"],
      matchedSkills: [
        "Next.js & React.js",
        "Tailwind CSS",
        "Laravel",
        "REST API",
        "Figma UI/UX",
      ],
      gapSkills: ["Automated Testing (Jest / Playwright)", "Redis Caching"],
      idpPhases: [
        {
          phase: "Fase 1",
          title: "Peningkatan Standar Codebase",
          tasks: ["Implementasi E2E testing dan CI/CD workflow pada repositori GitHub."],
        },
      ],
      recommendedCertifications: ["BNSP Pemrograman Web (Web Developer)"],
    },
    devops: {
      id: "devops",
      title: "Cloud & DevOps Systems Engineer",
      category: "Infrastruktur & Cloud Automation",
      organization: "Infrastruktur Sistem & Server Enterprise",
      onetCode: "15-1251.00 (Computer Programmers & DevOps)",
      kbjiCode: "2513 (Teknisi Jaringan & Sistem)",
      fitPercentage: 88,
      salaryRange: "Rp 13.000.000 - Rp 19.000.000 / bln",
      timeToAchieve: "6 - 9 Bulan",
      popularityText: "Permintaan tinggi untuk otomatisasi deployment sistem maritim",
      description:
        "Mengelola deployment pipeline, orchestrasi container Docker/Kubernetes, monitoring performa server, dan keandalan sistem galangan kapal 24/7.",
      whyFit:
        "Didukung kemampuan analitis tinggi dan pengalaman mengelola basis data PostgreSQL.",
      badges: ["Emerging Tech", "High Salary"],
      matchedSkills: ["Linux Basics", "PostgreSQL", "Git Workflow"],
      gapSkills: ["Docker & Kubernetes", "CI/CD Pipeline (GitHub Actions)", "Nginx Reverse Proxy"],
      idpPhases: [
        {
          phase: "Fase 1",
          title: "Containerization & Server Hardening",
          tasks: ["Konfigurasi container Docker untuk aplikasi web multi-service."],
        },
      ],
      recommendedCertifications: ["Certified Kubernetes Administrator (CKA)", "Linux Professional Institute (LPIC-1)"],
    },
    data: {
      id: "data",
      title: "Data & Systems Architect",
      category: "Manajemen Data & Analisis Bisnis",
      organization: "Enterprise Big Data & Maritime Intelligence",
      onetCode: "15-1242.00 (Database Administrators)",
      kbjiCode: "2521 (Desainer & Administrator Basis Data)",
      fitPercentage: 85,
      salaryRange: "Rp 14.000.000 - Rp 20.000.000 / bln",
      timeToAchieve: "9 - 14 Bulan",
      popularityText: "Kebutuhan transformasi digital sistem logistik maritim",
      description:
        "Merancang skema basis data terdistribusi, optimasi query berkecepatan tinggi, integrasi data manufaktur kapal, dan pelaporan intelijen eksekutif.",
      whyFit:
        "Sesuai latar belakang Sistem Informasi Bisnis (SIB) yang menggabungkan analisis proses bisnis dan basis data teknis.",
      badges: ["High Strategic Value"],
      matchedSkills: ["PostgreSQL", "Database Design", "Business Process Modeling"],
      gapSkills: ["Data Warehousing", "ETL Pipelines", "Big Data Analytics"],
      idpPhases: [
        {
          phase: "Fase 1",
          title: "Database Optimization & Indexing",
          tasks: ["Optimasi struktur relasi tabel dan analisis performa query log."],
        },
      ],
      recommendedCertifications: ["Oracle / PostgreSQL Certified Professional"],
    },
  };

  return (
    <div className="w-full space-y-6">
      {/* ========================================================= */}
      {/* 1. HEADER & FILTER SECTION (Matching Reference Image)    */}
      {/* ========================================================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h4 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-950">
            Start exploring career paths!
          </h4>
          <p className="text-xs sm:text-sm text-[#475569] mt-1 font-medium">
            Suggestions based on your preferences · Holland RIASEC:{" "}
            <span className="font-bold text-[#0640E5]">Investigative (I) · Enterprising (E) · Realistic (R)</span>
          </p>
        </div>

        {/* Filter Pills (Single-line chips across all viewports) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 shrink-0">
          <button
            onClick={() => changeFilterOrAuth("all")}
            className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filter === "all"
                ? "bg-[#0640E5] text-white"
                : "bg-white border border-[#A7F3D0] text-[#475569] hover:border-[#0640E5]"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => changeFilterOrAuth("job")}
            className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filter === "job"
                ? "bg-[#0640E5] text-white"
                : "bg-white border border-[#A7F3D0] text-[#475569] hover:border-[#0640E5]"
            }`}
          >
            Profesi (O*NET)
          </button>
          <button
            onClick={() => changeFilterOrAuth("education")}
            className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filter === "education"
                ? "bg-[#0640E5] text-white"
                : "bg-white border border-[#A7F3D0] text-[#475569] hover:border-[#0640E5]"
            }`}
          >
            Jalur Vokasi
          </button>
          <button
            onClick={() => changeFilterOrAuth("featured")}
            className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filter === "featured"
                ? "bg-[#0640E5] text-white"
                : "bg-white border border-[#A7F3D0] text-[#475569] hover:border-[#0640E5]"
            }`}
          >
            Unggulan
          </button>
        </div>
      </div>

      {requireAuthForInteraction && (
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#0B1220]">
            <Lock className="h-4 w-4 text-[#0640E5] shrink-0" />
            <span>
              Mode pratinjau publik: silakan masuk akun terlebih dahulu untuk membuka detail okupasi, filter, dan simulasi IDP interaktif.
            </span>
          </div>
          <Link
            href={buildLoginGateHref("/career-map")}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-[8px] bg-[#0640E5] hover:bg-[#1E40AF] px-3.5 py-2 text-[11px] font-bold text-white transition-colors"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Masuk untuk Eksplorasi</span>
          </Link>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2A. MOBILE & TABLET RESPONSIVE VIEW (lg:hidden)           */}
      {/* ========================================================= */}
      <div className="lg:hidden space-y-4">
        {/* Candidate Profile Card */}
        <div className="rounded-3xl border-2 border-[#A7F3D0] bg-white p-5 space-y-3">
          <div className="flex items-center gap-3">
            <CuteStudentAvatar className="w-12 h-12" showBadge={true} />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#1E40AF] bg-[#EFF6FF] px-2 py-0.5 rounded-full inline-block">
                {candidateLevel}
              </div>
              <h3 className="font-extrabold text-zinc-950 text-sm mt-0.5">
                {candidateName}
              </h3>
            </div>
          </div>
          <div className="border-t border-zinc-100 pt-2.5 space-y-0.5">
            <span className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">
              Target Jangka Panjang:
            </span>
            <p className="font-black text-zinc-900 text-sm">{targetCareer}</p>
            <p className="text-[11px] text-zinc-500">{candidateRole} · {candidateTrack}</p>
          </div>
        </div>

        {/* Sector Target Snapshot */}
        <div className="rounded-2xl bg-amber-50/95 border border-amber-200/90 p-4 text-amber-950 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-amber-700" />
              <span>Sektor Target:</span>
            </div>
            <span className="font-black text-amber-950">Enterprise Software</span>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-amber-200/60 pt-2">
            <span className="text-amber-800">Estimasi Gaji Pasar:</span>
            <span className="font-black text-amber-950">Rp 12jt - Rp 22jt / bln</span>
          </div>
        </div>

        {/* 4 Career Pathway Destination Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-600">
              Rekomendasi Jalur Okupasi ({Object.keys(CAREER_NODES).length})
            </span>
            <span className="text-[11px] font-semibold text-zinc-500">Ketuk untuk detail</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {Object.values(CAREER_NODES).map((node) => (
              <div
                key={node.id}
                onClick={() => openNodeOrAuth(node)}
                className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#0640E5] transition-colors cursor-pointer space-y-2.5 active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-[#0B1220]">{node.title}</h4>
                    <p className="text-[11px] text-[#475569] font-medium">{node.category}</p>
                    <p className="text-[10px] text-[#475569] font-mono mt-0.5">{node.onetCode}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#0640E5] text-white shrink-0">
                    {node.fitPercentage}% Fit
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {node.badges.map((b) => (
                    <span key={b} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F4F6FB] text-[#0B1220] border border-[#E2E8F0]">
                      {b}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="w-full py-2 px-3 rounded-[8px] bg-[#F4F6FB] hover:bg-[#EFF6FF] text-[#0B1220] hover:text-[#0640E5] border border-[#E2E8F0] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 mt-2"
                >
                  <span>Lihat Analisis Kecocokan &amp; IDP</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
          ))}
          </div>
        </div>
      </div>

      <div ref={canvasRef} className="hidden lg:block w-full max-w-full overflow-hidden">
        <div className="relative w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 shadow-xs overflow-x-auto min-h-[660px]">

        {/* SVG Ribbon Curves Connection Layer */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none hidden md:block"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Primary Teal-Sky Gradient for Software Engineer Path */}
            <linearGradient id="curveGradientRed" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0640E5" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#0640E5" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#0640E5" stopOpacity="1" />
            </linearGradient>

            {/* Sky/Navy Gradient for Alternative Paths */}
            <linearGradient id="curveGradientIndigo" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0640E5" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#0640E5" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0B1220" stopOpacity="0.75" />
            </linearGradient>

            <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0640E5" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Ribbon 1: Origin Card -> Primary Path (Software Engineer & Tech Lead - Top) */}
          <path
            d="M 280 230 C 440 230, 480 90, 720 90"
            stroke="url(#curveGradientRed)"
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
            filter="url(#glowEffect)"
            className={`transition-opacity duration-500 ${canvasVisible ? "animate-ribbonDraw opacity-90" : "opacity-0"}`}
            style={{ animationDelay: "0ms" }}
          />

          {/* Ribbon 2: Origin Card -> Full-Stack Web Developer (Middle) */}
          <path
            d="M 280 250 C 460 250, 520 290, 720 290"
            stroke="url(#curveGradientIndigo)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            className={`transition-opacity duration-500 ${canvasVisible ? "animate-ribbonDraw opacity-60" : "opacity-0"}`}
            style={{ animationDelay: "140ms" }}
          />

          {/* Ribbon 3: Origin Card -> Cloud & DevOps Engineer (Bottom) */}
          <path
            d="M 280 270 C 460 270, 540 450, 720 450"
            stroke="#cbd5e1"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            className={`transition-opacity duration-500 ${canvasVisible ? "animate-ribbonDraw opacity-70" : "opacity-0"}`}
            style={{ animationDelay: "280ms" }}
          />

          {/* Ribbon 4: Origin Card -> Data Architect (Far Bottom) */}
          <path
            d="M 280 280 C 440 280, 560 570, 750 570"
            stroke="#E2E8F0"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            className={`transition-opacity duration-500 ${canvasVisible ? "animate-ribbonDraw opacity-50" : "opacity-0"}`}
            style={{ animationDelay: "420ms" }}
          />
        </svg>

        {/* Content Flow Container */}
        <div className="relative z-10 flex flex-col md:flex-row items-start justify-between gap-8 min-w-[980px]">
          {/* ===================================================== */}
          {/* LEFT: CANDIDATE / STUDENT ORIGIN NODE                 */}
          {/* ===================================================== */}
          <div className="w-64 shrink-0 space-y-4">
            <div className="rounded-3xl border-2 border-[#A7F3D0] bg-white p-5 relative space-y-4 hover:border-[#0640E5] transition-colors">
              {/* Avatar & Level Tag */}
              <div className="flex items-center gap-3">
                <CuteStudentAvatar className="w-13 h-13" showBadge={true} />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#1E40AF] bg-[#EFF6FF] px-2 py-0.5 rounded-full inline-block">
                    {candidateLevel}
                  </div>
                  <h3 className="font-bold text-[#0B1220] text-sm mt-0.5">
                    {candidateName}
                  </h3>
                </div>
              </div>

              {/* Goal Description */}
              <div className="border-t border-[#E2E8F0] pt-3 space-y-1">
                <span className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">
                  Target Jangka Panjang:
                </span>
                <p className="font-bold text-[#0B1220] text-sm leading-snug">
                  {targetCareer}
                </p>
                <p className="text-[11px] text-[#475569]">
                  {candidateRole} · {candidateTrack}
                </p>
              </div>

              {/* Actions Inside Card */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => {
                    setActiveBranch("se");
                    openNodeOrAuth(CAREER_NODES.se);
                  }}
                  className="w-full py-2 px-3 rounded-[8px] border border-[#CBD5E1] hover:border-[#0640E5] hover:text-[#0640E5] bg-[#F4F6FB] hover:bg-[#EFF6FF] text-[#0B1220] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <IconCoolRocket className="w-3.5 h-3.5" />
                  <span>Eksplorasi Jalur Terkait</span>
                </button>
                <div className="text-center">
                  <button
                    onClick={() => openNodeOrAuth(CAREER_NODES.se)}
                    className="text-[11px] font-bold text-[#0640E5] hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <IconCoolAI className="w-3 h-3" />
                    <span>Konsultasi AI Mentor?</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Stepping Stone 1: Certification Milestones */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-[#0B1220]">
                  <IconCoolPassport className="w-4 h-4" />
                  <span>Sertifikasi BNSP</span>
                </div>
                <span className="text-[9px] font-bold bg-[#ECFDF5] text-[#047857] px-1.5 py-0.5 rounded-md">
                  Fastest Path
                </span>
              </div>
              <p className="text-[11px] text-[#475569]">
                Bidang: Rekayasa Perangkat Lunak (Kurikulum Vokasi)
              </p>
              <button
                onClick={() => openNodeOrAuth(CAREER_NODES.se)}
                className="text-[10px] font-bold text-[#0640E5] hover:underline pt-0.5 flex items-center gap-1"
              >
                <span>Lihat Detail Modul</span>
                <ArrowRight className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>

          {/* ===================================================== */}
          {/* MIDDLE: FLOATING YELLOW/AMBER INFO CARD               */}
          {/* (Exact counterpart to Delhi University card in image) */}
          {/* ===================================================== */}
          <div className="w-64 shrink-0 pt-4 md:pt-14 space-y-5">
            {/* The Sticky Amber Tooltip Card */}
            <div className="rounded-2xl bg-amber-50/95 border border-amber-200/90 p-4 shadow-md shadow-amber-500/5 text-amber-950 space-y-3 transition-transform hover:-translate-y-1">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                  <Building2 className="w-4 h-4 text-amber-700" />
                  <span>Sektor Target:</span>
                </div>
                <div className="font-black text-xs text-amber-950 pl-5">
                  Enterprise Software & Digital Industry
                </div>
              </div>

              <div className="space-y-1 border-t border-amber-200/60 pt-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                  <Award className="h-3.5 w-3.5 text-amber-600" />
                  <span>Estimasi Gaji Pasar:</span>
                </div>
                <div className="font-black text-xs text-amber-950 pl-5">
                  Rp 12.000.000 - Rp 22.000.000
                </div>
              </div>

              <div className="space-y-1 border-t border-amber-200/60 pt-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>Waktu Capai Target:</span>
                </div>
                <div className="font-black text-xs text-amber-950 pl-5">
                  6 - 12 Bulan (3 Fase IDP)
                </div>
              </div>

              <div className="space-y-1 border-t border-amber-200/60 pt-2 text-[11px]">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
                  <span>Popularitas & Fit:</span>
                </div>
                <p className="text-[10px] text-amber-900 leading-tight pl-5">
                  94% lulusan dengan Holland RIASEC I-E-R sukses di jalur rekayasa sistem enterprise & software.
                </p>
              </div>
            </div>

            {/* Stepping Stone 2: Internship Card */}
            <div className="rounded-2xl border border-zinc-200 bg-white/90 p-3.5 shadow-xs space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-zinc-900">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  <span>Magang MSIB Bersertifikat</span>
                </div>
                <span className="text-[9px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md">
                  In-Demand
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Unit Bisnis: Transformasi Digital & Rekayasa Sistem
              </p>
              <button
                onClick={() => openNodeOrAuth(CAREER_NODES.se)}
                className="text-[10px] font-bold text-[#0640E5] hover:underline pt-0.5 flex items-center gap-1"
              >
                <span>Lihat Panduan Seleksi</span>
                <ArrowRight className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>

          {/* ===================================================== */}
          {/* RIGHT: DESTINATION CAREER NODES (Branching Tree)      */}
          {/* ===================================================== */}
          <div className="flex-1 w-full max-w-md space-y-4">
            {/* Destination 1 (Primary - Top): Software Engineer */}
            <div className="relative group">
              <div className="rounded-3xl border-2 border-[#0640E5] bg-white p-5 space-y-3 transition-colors hover:border-[#1E40AF]">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#0B1220]">
                      Software Engineer &amp; Tech Lead
                    </h3>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#0640E5] text-white">
                        94% Fit
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#475569] font-medium">
                    Industri Perangkat Lunak &amp; Sistem Enterprise
                  </p>
                  <p className="text-[11px] text-[#475569] font-mono mt-0.5">
                    O*NET 15-1252.00 · KBJI 2512
                  </p>
                </div>

                {/* Badges (WCAG AA >= 4.5:1 text contrast) */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                    Highest Paid
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1E40AF] border border-[#A7F3D0]">
                    Most Popular
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
                    Recommended
                  </span>
                </div>

                {/* Primary CTA */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    onClick={() => openNodeOrAuth(CAREER_NODES.se)}
                    className="flex-1 py-2.5 px-4 rounded-[10px] bg-[#0640E5] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>More Details &amp; IDP</span>
                  </button>

                  <Link
                    href={requireAuthForInteraction ? buildLoginGateHref("/development-plans") : "/development-plans"}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[10px] bg-[#0B1220] hover:bg-[#1F2937] text-white text-xs font-bold transition-colors shrink-0 group"
                  >
                    <IconCoolRocket className="w-3.5 h-3.5 text-[#0640E5] group-hover:translate-x-0.5 transition-transform" />
                    <span>What&apos;s Next?</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Destination 2: Full-Stack Web Developer */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-2 hover:border-zinc-300 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-zinc-950">
                    Full-Stack Web Developer
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Ekosistem Web & Aplikasi Enterprise Nasional
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                  92% Fit
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                  Fastest Path
                </span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600">
                  KBJI 2512
                </span>
              </div>
              <button
                onClick={() => openNodeOrAuth(CAREER_NODES.fswd)}
                className="w-full mt-1 py-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                More Details
              </button>
            </div>

            {/* Destination 3: Cloud & DevOps Systems Engineer */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-2 hover:border-zinc-300 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-zinc-950">
                    Cloud & DevOps Systems Engineer
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Infrastruktur & Deployment Enterprise
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                  88% Fit
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700">
                  In-Demand
                </span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600">
                  O*NET 15-1251.00
                </span>
              </div>
              <button
                onClick={() => openNodeOrAuth(CAREER_NODES.devops)}
                className="w-full mt-1 py-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                More Details
              </button>
            </div>

            {/* Destination 4: Data & Systems Architect */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-2 hover:border-zinc-300 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-zinc-950">
                    Data & Systems Architect
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Enterprise Big Data & Maritime Intelligence
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
                  85% Fit
                </span>
              </div>
              <button
                onClick={() => openNodeOrAuth(CAREER_NODES.data)}
                className="w-full mt-1 py-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                More Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* ========================================================= */}
      {/* 3. INTERACTIVE DETAIL DRAWER / MODAL                      */}
      {/* ========================================================= */}
      {selectedNode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1220]/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-node-modal-title"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-white border border-zinc-200 p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleUp">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-zinc-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-[8px] text-xs font-black bg-[#0640E5] text-white">
                    {selectedNode.fitPercentage}% Match
                  </span>
                  <span className="text-xs text-[#475569] font-mono">
                    {selectedNode.onetCode}
                  </span>
                </div>
                <h2 id="career-node-modal-title" className="text-xl sm:text-2xl font-black text-[#0B1220] mt-1">
                  {selectedNode.title}
                </h2>
                <p className="text-xs text-[#475569] font-medium">
                  {selectedNode.organization}
                </p>
              </div>

              <button
                type="button"
                aria-label="Tutup detail karier"
                onClick={() => setSelectedNode(null)}
                className="p-1.5 rounded-xl text-[#475569] hover:text-[#0B1220] hover:bg-[#F4F6FB] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#F4F6FB] border border-[#E2E8F0]">
                <div className="text-[10px] font-bold text-[#475569] uppercase">Rentang Gaji</div>
                <div className="text-xs font-black text-[#0B1220] mt-0.5">{selectedNode.salaryRange}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F6FB] border border-[#E2E8F0]">
                <div className="text-[10px] font-bold text-[#475569] uppercase">Waktu Capai</div>
                <div className="text-xs font-black text-[#0B1220] mt-0.5">{selectedNode.timeToAchieve}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F6FB] border border-[#E2E8F0] col-span-2 sm:col-span-1">
                <div className="text-[10px] font-bold text-[#475569] uppercase">Standar Baku</div>
                <div className="text-xs font-black text-[#0B1220] mt-0.5">{selectedNode.kbjiCode}</div>
              </div>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div>
                <div className="font-bold text-[#0B1220] mb-1">Deskripsi Peran Industri:</div>
                <p className="text-[#475569]">{selectedNode.description}</p>
              </div>
              <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3.5 space-y-1">
                <div className="font-bold text-[#1E40AF] flex items-center gap-1.5">
                  <Bot className="h-3.5 w-3.5 text-[#0640E5]" />
                  <span>Mengapa Anda Sangat Cocok (Analisis Kecocokan):</span>
                </div>
                <p className="text-[#0B1220]">{selectedNode.whyFit}</p>
              </div>
            </div>

            {/* Matched vs Gap Skills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl border border-zinc-200 p-4 space-y-2">
                <div className="font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Keahlian Dikuasai (Matched):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.matchedSkills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 p-4 space-y-2">
                <div className="font-bold text-amber-700 flex items-center gap-1.5">
                  <Target className="h-4 w-4" />
                  <span>Keahlian Perlu Dikembangkan (Gap):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.gapSkills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
                      + {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 3-Phase IDP Roadmap Preview */}
            <div className="border-t border-zinc-100 pt-4 space-y-3">
              <div className="font-bold text-zinc-900 text-xs flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#0640E5]" />
                <span>Rencana Aksi Individu (IDP) Terkurasi:</span>
              </div>
              <div className="space-y-2">
                {selectedNode.idpPhases.map((phase) => (
                  <div key={phase.phase} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1">
                    <div className="font-bold text-zinc-900">{phase.phase}: {phase.title}</div>
                    <ul className="list-disc list-inside text-zinc-600 text-[11px] space-y-0.5 pl-1">
                      {phase.tasks.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
              <button
                onClick={() => setSelectedNode(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-100"
              >
                Tutup
              </button>
              <Link
                href="/development-plans"
                onClick={() => setSelectedNode(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#0640E5] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors"
              >
                <span>Buka Rencana Aksi IDP Lengkap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. AUTHENTICATION GATE MODAL (PUBLIC LANDING INTERACTION)  */}
      {/* ========================================================= */}
      {authModalNext && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1220]/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-auth-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1E40AF] shrink-0">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h3 id="career-auth-modal-title" className="text-base font-bold text-[#0B1220]">
                    Masuk Akun Diperlukan
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Eksplorasi detail &amp; simulasi karier membutuhkan akun CareerPath.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalNext(null)}
                className="p-1.5 rounded-lg text-[#475569] hover:text-[#0B1220] hover:bg-[#F4F6FB]"
                aria-label="Tutup modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[#0B1220] leading-relaxed">
              Silakan masuk terlebih dahulu atau daftar akun baru untuk membuka peta okupasi O*NET &amp; KBJI, asesmen RIASEC, skill gap analysis, dan penyusunan Rencana Aksi IDP personal Anda.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <Link
                href={buildLoginGateHref(authModalNext)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0640E5] hover:bg-[#1E40AF] px-4 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk ke Akun</span>
              </Link>
              <Link
                href="/register"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0640E5] hover:bg-[#0369A1] px-4 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <Bot className="h-4 w-4" />
                <span>Daftar Akun Baru</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

