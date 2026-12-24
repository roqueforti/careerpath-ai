"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Lock,
  Printer,
  ShieldCheck,
  Sliders,
  Target,
  Workflow,
} from "lucide-react";
import {
  CuteMentorAvatar,
  CuteStudentAvatar,
  IconCoolAI,
  IconCoolCompass,
} from "@/components/CustomIcons";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ArchitecturePage() {
  const { language, setLanguage, t } = useLanguage();
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      num: 1,
      title: t("Input & Profiling", "Input & Profiling"),
      icon: CuteStudentAvatar,
      desc: t("Asesmen Minat, Holland & Modal Awal", "Interest, Holland RIASEC & Prior Skills"),
    },
    {
      num: 2,
      title: t("Sumber Data Master", "Master Data Sources"),
      icon: Database,
      desc: t("Taksonomi O*NET, KBJI, KBLI & SKKNI", "O*NET, KBJI, KBLI & SKKNI Taxonomies"),
    },
    {
      num: 3,
      title: t("Algoritma Pencocokan", "Matching Algorithm"),
      icon: Cpu,
      desc: t("Multi-Criteria Matching & Skill Gap", "Multi-Criteria Fit & Mathematical Skill Gap"),
    },
    {
      num: 4,
      title: t("Reasoning AI Terstruktur", "Structured AI Reasoning"),
      icon: IconCoolAI,
      desc: t("Sintesis Rekomendasi & Explainability", "Recommendation Synthesis & Explainability"),
    },
    {
      num: 5,
      title: t("5 Pilar Grand Design", "5 Grand Design Pillars"),
      icon: Workflow,
      desc: t("Assess, Map, Develop, Prove, Match", "Assess, Map, Develop, Prove, Match"),
    },
    {
      num: 6,
      title: t("Evaluasi Confusion Matrix", "Confusion Matrix Evaluation"),
      icon: BarChart3,
      desc: t("Metrik Akurasi, F1-Score & Penelitian", "Accuracy, Precision, Recall & F1-Score"),
    },
    {
      num: 7,
      title: t("Tata Kelola & Keamanan", "Governance & Security"),
      icon: ShieldCheck,
      desc: t("Audit Log & Human-in-the-Loop", "Immutable Audit Logs & Human-in-the-Loop"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans pb-16">
      {/* Masthead */}
      <section className="relative border-b border-[#E2E8F0] bg-white pt-10 pb-10">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                <Layers className="h-3.5 w-3.5" />
                <span>
                  {t(
                    "Dokumen Arsitektur Sistem & Metodologi Ilmiah",
                    "System Architecture & Scientific Methodology"
                  )}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#172554] leading-tight">
                {language === "en" ? (
                  <>
                    How <span className="text-[#2563EB]">KUTUB</span> Maps Careers End-to-End
                  </>
                ) : (
                  <>
                    Bagaimana <span className="text-[#2563EB]">KUTUB</span> Memetakan Karier dari Hulu ke Hilir
                  </>
                )}
              </h1>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                {t(
                  "KUTUB memadukan standar ketenagakerjaan baku O*NET v31.0, KBJI 2026, SKKNI, algoritma deterministik Skill Gap, dan penalaran AI terarah dalam arsitektur yang dapat diaudit.",
                  "KUTUB integrates standardized O*NET v31.0, KBJI 2026, SKKNI national curricula, deterministic Skill Gap math, and grounded AI reasoning inside an auditable architecture."
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center gap-4 shrink-0">
              <CuteStudentAvatar className="w-12 h-12 shrink-0" showBadge />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                  {t("Standar & Referensi Sistem", "System Standards")}
                </div>
                <div className="font-bold text-sm text-[#172554]">
                  {t("Arsitektur Karier Nasional", "National Career Architecture")}
                </div>
                <div className="text-xs text-[#64748B]">O*NET v31.0 · KBJI · KBLI · SKKNI</div>
                <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488] mt-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t("Integrasi Kampus, Sekolah & Industri", "Education & Industry Ready")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Layer High-Level Visual Architecture Flow */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-4 text-center">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-2xs space-y-1">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <Globe className="h-5 w-5" />
                </div>
                <div className="text-xs font-bold text-[#172033]">Frontend Web App</div>
                <div className="text-[11px] text-[#64748B]">Next.js App Router · UI Pelajar & Mentor</div>
              </div>
              <div className="hidden md:flex justify-center text-[#94A3B8]">
                <ArrowRight className="h-5 w-5" />
              </div>
              <div className="rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] p-4 shadow-2xs space-y-1">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                  <Cpu className="h-5 w-5" />
                </div>
                <div className="text-xs font-bold text-[#172554]">AI Engine & Scoring</div>
                <div className="text-[11px] text-[#1E40AF]">Deterministic Fit Formula + Kori Reasoning</div>
              </div>
              <div className="hidden md:flex justify-center text-[#94A3B8]">
                <ArrowRight className="h-5 w-5" />
              </div>
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-2xs space-y-1">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0D9488]">
                  <Database className="h-5 w-5" />
                </div>
                <div className="text-xs font-bold text-[#172033]">Database & Services</div>
                <div className="text-[11px] text-[#64748B]">PostgreSQL · RBAC Audit · O*NET Taxonomy</div>
              </div>
            </div>
          </div>

          {/* Interactive Step Bar */}
          <div className="pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs font-bold">
              {steps.map((s) => (
                <a
                  key={s.num}
                  href={`#step-${s.num}`}
                  onClick={() => setActiveStep(s.num)}
                  className={`px-3.5 py-2 rounded-xl transition-colors flex items-center gap-2 shrink-0 ${
                    activeStep === s.num
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] hover:border-[#2563EB] hover:text-[#172033]"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                      activeStep === s.num ? "bg-white/20 text-white" : "bg-[#EFF6FF] text-[#2563EB]"
                    }`}
                  >
                    0{s.num}
                  </span>
                  <span>{s.title}</span>
                </a>
              ))}

              <div className="flex items-center gap-2 ml-auto shrink-0 pl-2">
                <div className="flex items-center p-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setLanguage("id")}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      language === "id" ? "bg-white text-[#172554] shadow-xs" : "text-[#64748B]"
                    }`}
                  >
                    ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      language === "en" ? "bg-white text-[#172554] shadow-xs" : "text-[#64748B]"
                    }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] text-[#172033] text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>{t("Cetak PDF", "Print PDF")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 space-y-16">
        {/* Step 01 */}
        <section id="step-1" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              01
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Pertama · Input & Profiling", "Phase 1 · Input & Ingestion")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t(
                  "Input Data Profil, Minat & Psikometri Holland RIASEC",
                  "User Profiling, Vocational Interests & Holland RIASEC Psychometrics"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-3xl">
                {t(
                  "Sistem mengumpulkan parameter multi-dimensi peserta didik berdasarkan kerangka kematangan karier terukur.",
                  "The engine ingests multi-dimensional student parameters anchored in recognized vocational maturity benchmarks."
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-[#2563EB] font-bold text-sm">
                <Target className="h-5 w-5" />
                <span>{t("1. Jenjang & Kematangan (L1 - L4)", "1. Maturity Framework (L1 - L4)")}</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {t("Mengidentifikasi tahap perkembangan peserta:", "Categorizes maturity into developmental stages:")}
              </p>
              <ul className="text-xs text-[#334155] space-y-1.5 pl-3 border-l-2 border-[#2563EB]">
                <li><strong>L1: EXPLORE (SMP/MTs)</strong> – {t("Eksplorasi minat dasar.", "Foundational exploration.")}</li>
                <li><strong>L2: PLAN (SMA/SMK/MA)</strong> – {t("Pemilihan peminatan studi.", "High school / major planning.")}</li>
                <li><strong>L3: DEVELOP (Mahasiswa)</strong> – {t("Portofolio & proyek terapan.", "Portfolio & project building.")}</li>
                <li><strong>L4: READY (Mahasiswa Akhir)</strong> – {t("Kesiapan seleksi industri.", "Industry readiness.")}</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-[#2563EB] font-bold text-sm">
                <Bot className="h-5 w-5" />
                <span>{t("2. Vektor Holland RIASEC (6D)", "2. Holland RIASEC Vector (6D)")}</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {t("Asesmen minat vokasional John Holland dengan skor 1–100:", "Standardized vocational personality profiling scored 1–100:")}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#172033]">
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"><strong className="text-[#2563EB]">(R)</strong> Realistic</div>
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"><strong className="text-[#2563EB]">(I)</strong> Investigative</div>
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"><strong className="text-[#2563EB]">(A)</strong> Artistic</div>
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"><strong className="text-[#2563EB]">(S)</strong> Social</div>
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"><strong className="text-[#2563EB]">(E)</strong> Enterprising</div>
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"><strong className="text-[#2563EB]">(C)</strong> Conventional</div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-[#2563EB] font-bold text-sm">
                <Code2 className="h-5 w-5" />
                <span>{t("3. Modal Keahlian & Portofolio", "3. Prior Competencies & Evidence")}</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {t("Inventarisasi keahlian teknis yang telah dibuktikan melalui karya nyata:", "Cataloging verified proficiencies and artifact evidence:")}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["Next.js & React", "TypeScript", "Python", "PostgreSQL", "Docker"].map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1E40AF] text-[11px] font-semibold">
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-[#64748B] pt-1">
                {t("Didukung tautan repositori GitHub & sertifikat kompetensi SKKNI.", "Backed by live repositories and accredited BNSP certificates.")}
              </p>
            </div>
          </div>
        </section>

        {/* Step 02 */}
        <section id="step-2" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              02
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Kedua · Knowledge Base", "Phase 2 · Knowledge Base")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t("Basis Data Taksonomi Baku: O*NET, KBJI, KBLI & SKKNI", "Standardized Taxonomies: O*NET, KBJI, KBLI & SKKNI")}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-3xl">
                {t("Seluruh okupasi mengacu pada standar ketenagakerjaan resmi internasional dan nasional di PostgreSQL.", "Every occupation anchors to official international and Indonesian labor codes in PostgreSQL.")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                badge: "Global Standard",
                badgeCls: "bg-[#EFF6FF] text-[#2563EB]",
                icon: Globe,
                title: "O*NET v31.0 Database",
                desc: t("Diterbitkan U.S. Dept. of Labor. Memuat okupasi terstandar, skor RIASEC, dan unit keahlian.", "Published by U.S. Dept. of Labor with empirical RIASEC vectors and generic skills."),
                code: "SOC 15-1252.00 (Software Dev)",
              },
              {
                badge: t("Nasional RI", "National RI"),
                badgeCls: "bg-[#CCFBF1] text-[#0D9488]",
                icon: Building2,
                title: "KBJI 2026 & 2014",
                desc: t("Klasifikasi Baku Jabatan Indonesia (BPS & Kemenaker RI, turunan ILO ISCO-08).", "Indonesian Standard Classification of Occupations (ILO ISCO-08 compliant)."),
                code: "KBJI 2512 (Pengembang Perangkat)",
              },
              {
                badge: t("Unit Kompetensi", "Competency Units"),
                badgeCls: "bg-[#FEF3C7] text-[#D97706]",
                icon: Award,
                title: "SKKNI & DigComp 2.2",
                desc: t("Standar Kompetensi Kerja Nasional Indonesia (BNSP) dan DigComp 2.2 untuk uji kompetensi.", "National Work Competency Standards (BNSP) & European DigComp 2.2."),
                code: "SKKNI J.620100.004.01",
              },
              {
                badge: t("Sektor Industri", "Industry Sectors"),
                badgeCls: "bg-[#E0E7FF] text-[#1E40AF]",
                icon: Building2,
                title: "KBLI 2020 & Industri",
                desc: t("Klasifikasi Baku Lapangan Usaha Indonesia untuk pemetaan sektor pekerjaan.", "Standard Industrial Classification mapping real industrial sectors."),
                code: "KBLI 6201 (Pemrograman)",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${item.badgeCls}`}>
                      {item.badge}
                    </span>
                    <Icon className="h-4 w-4 text-[#64748B]" />
                  </div>
                  <h3 className="font-bold text-[#172033] text-base">{item.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                  <div className="text-[11px] font-mono text-[#1E40AF] bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2E8F0]">
                    {item.code}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Step 03 */}
        <section id="step-3" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              03
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Ketiga · Scoring Engine", "Phase 3 · Multi-Criteria Scoring")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t("Algoritma Multi-Kriteria & Perhitungan Skill Gap", "Multi-Criteria Scoring & Skill Gap Formula")}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xs space-y-5">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                  {t("Fungsi Objektif Rekomendasi Terbobot", "Weighted Compatibility Objective Function")}
                </span>
                <div className="p-4 rounded-xl bg-[#172554] text-[#EFF6FF] font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
                  S_fit(j) = (w1 × Sim_RIASEC) + (w2 × Coverage_Skill) + (w3 × Academic) + (w4 × Experience)
                </div>
              </div>

              <div className="space-y-3 text-xs leading-relaxed">
                {[
                  {
                    t: "1. Holland RIASEC Alignment (Sim_RIASEC):",
                    d: t("Cosine similarity 6 dimensi Holland calon vs vektor okupasi resmi O*NET.", "6-dimensional cosine similarity between candidate RIASEC vector and O*NET benchmark."),
                  },
                  {
                    t: "2. Skill Set Coverage (Coverage_Skill):",
                    d: t("Irisan kompetensi terverifikasi calon terhadap kebutuhan esensial okupasi SKKNI/O*NET.", "Normalized overlap between verified candidate skills and required occupation units."),
                  },
                  {
                    t: "3. Kesesuaian Akademik & Konteks (Academic):",
                    d: t("Penyesuaian jenjang SMP, SMA/SMK, atau Perguruan Tinggi dengan kebutuhan masuk peran.", "Alignment of academic track and current GPA/major context with role baseline."),
                  },
                  {
                    t: "4. Pengalaman & Bukti Karya (Experience):",
                    d: t("Bobot tambahan dari portofolio Skill Passport tervalidasi dan rekam jejak proyek.", "Signal from Skill Passport projects, internships, and mentor-validated credentials."),
                  },
                ].map((row) => (
                  <div key={row.t} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <strong className="text-[#172033]">{row.t}</strong>
                    <p className="text-[#64748B] mt-0.5">{row.d}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xs space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#2563EB] font-bold text-sm">
                  <Sliders className="h-5 w-5" />
                  <span>{t("Formulasi Matematika Skill Gap", "Mathematical Skill Gap Formulation")}</span>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t("Identifikasi keahlian yang belum dikuasai dilakukan dengan operasi selisih himpunan:", "Identifies missing competencies via formal set difference:")}
                </p>

                <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] font-mono text-xs text-[#172554] space-y-2">
                  <div className="font-bold text-[#2563EB]">Skill_Gap = S_required(j) \ S_matched(u)</div>
                  <div className="text-[11px] text-[#475569] font-sans">
                    {t(
                      "S_required adalah kompetensi wajib O*NET dan S_matched adalah keahlian terverifikasi pengguna.",
                      "Where S_required is required O*NET competencies and S_matched is verified candidate skills."
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <div className="text-[10px] font-bold uppercase text-[#64748B]">
                    {t("Contoh Kasus: Calon Software Engineer", "Case Study: Software Engineer Candidate")}
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="text-[#0D9488] font-bold">✓ {t("Cocok:", "Matched:")} Next.js, TypeScript, SQL, Git</div>
                    <div className="text-[#D97706] font-bold">⚠ {t("Skill Gap:", "Skill Gap:")} Docker, Microservices, CI/CD</div>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#CCFBF1]/45 border border-[#99F6E4] text-xs text-[#0F766E] flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t("Perhitungan 100% deterministik dan dapat diaudit.", "Calculations are 100% deterministic and auditable.")}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Step 04 */}
        <section id="step-4" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              04
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Keempat · Generative Reasoning", "Phase 4 · Generative Reasoning")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t("Orkestrasi Reasoning AI Berkonteks Terkurasi", "Context-Grounded AI Reasoning")}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xs space-y-4">
              <h3 className="font-bold text-base text-[#172033]">
                {t("Pemisahan Determinisme & Generasi Penjelasan", "Dual-Layer Architecture: Deterministic Math vs Narrative Synthesis")}
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {t(
                  "Skor kecocokan dihitung murni oleh mesin deterministik PostgreSQL & TypeScript, sementara AI Kori berperan sebagai pendamping belajar yang menjelaskan alasan di balik angka tanpa mengarang pencapaian.",
                  "Match percentages are calculated strictly in deterministic TypeScript/PostgreSQL code, while Kori explains recommendations without fabricating scores or credentials."
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                  <div className="font-bold text-[#172033] flex items-center gap-2">
                    <Target className="h-4 w-4 text-[#2563EB]" />
                    <span>{t("1. Konversi Data ke Narasi", "1. Metrics to Narrative")}</span>
                  </div>
                  <p className="text-[#64748B] leading-relaxed">
                    {t("Mengubah angka evaluasi menjadi langkah belajar yang mudah dipahami pelajar.", "Translates raw scores into understandable student guidance.")}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                  <div className="font-bold text-[#172033] flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                    <span>{t("2. Verified Grounding Policy", "2. Verified Grounding Policy")}</span>
                  </div>
                  <p className="text-[#64748B] leading-relaxed">
                    {t("Hanya merujuk data profil, asesmen, IDP, dan Skill Passport terverifikasi milik pengguna.", "Strictly grounded in user profile, assessment, IDP, and Skill Passport records.")}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 rounded-2xl bg-[#172554] text-white font-mono text-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-[#93C5FD] text-[10px] uppercase font-bold tracking-wider">
                  Prompt Orchestration (/api/ai/conversations)
                </div>
                <div className="p-3 rounded-xl bg-white/10 text-white/95">
                  <span className="text-[10px] uppercase text-[#93C5FD] font-bold block mb-1">[SYSTEM]</span>
                  Career Counselor grounded in O*NET v31.0 and KBJI 2026 standards.
                </div>
                <div className="p-3 rounded-xl bg-white/10 text-white/90">
                  <span className="text-[10px] uppercase text-[#5EEAD4] font-bold block mb-1">[CONTEXT]</span>
                  Stage = DEVELOP, RIASEC = I-E-R, IDP Progress = 64%, Target = Data Engineer.
                </div>
              </div>
              <div className="text-[11px] text-[#DBEAFE] pt-3 border-t border-white/15 flex items-center gap-2 font-sans">
                <Bot className="w-4 h-4 shrink-0" />
                <span>{t("Didampingi Guardrail Keamanan & Privasi", "Protected by Server-Side Safety & Privacy Guardrails")}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Step 05 */}
        <section id="step-5" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              05
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Kelima · 5 Pilar Grand Design", "Phase 5 · 5 Integrated Pillars")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t("Implementasi 5 Pilar Grand Design Terintegrasi", "5 Integrated Grand Design Modules")}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { n: "01", title: "01 ASSESS", path: "/assessments", desc: t("Asesmen minat RIASEC dan inventaris keahlian awal.", "RIASEC psychometrics & baseline inventory.") },
              { n: "02", title: "02 MAP", path: "/career-map", desc: t("Peta eksplorasi profesi O*NET & KBJI terukur.", "Interactive O*NET & KBJI career map.") },
              { n: "03", title: "03 DEVELOP", path: "/development-plans", desc: t("Rencana Aksi IDP jangka pendek, menengah & panjang.", "Short, medium & long-term IDP milestones.") },
              { n: "04", title: "04 PROVE", path: "/portfolio", desc: t("Digital Skill Passport 3-tier tervalidasi mentor.", "3-tier Mentor-Validated Skill Passport.") },
              { n: "05", title: "05 MATCH", path: "/opportunities", desc: t("Pencocokan magang, beasiswa & peluang kerja.", "Matched internships, scholarships & roles.") },
            ].map((p) => (
              <div key={p.n} className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-bold text-xs">
                  {p.n}
                </div>
                <h3 className="font-bold text-sm text-[#172033]">{p.title}</h3>
                <p className="text-xs text-[#64748B] leading-snug">{p.desc}</p>
                <div className="text-[11px] font-semibold font-mono text-[#2563EB]">{p.path}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Step 06 */}
        <section id="step-6" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              06
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Keenam · Evaluasi Ilmiah", "Phase 6 · Scientific Validation")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t("Validasi Ilmiah dengan Confusion Matrix & Metrik Akurasi", "Scientific Validation via Confusion Matrix")}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xs space-y-4">
              <h3 className="font-bold text-base text-[#172033]">
                {t("Matriks Kontingensi (Confusion Matrix OvR)", "Contingency Matrix (One-vs-Rest)")}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-center border-collapse">
                  <thead>
                    <tr>
                      <th className="p-2 border border-[#E2E8F0] bg-[#F8FAFC]"></th>
                      <th className="p-2.5 border border-[#E2E8F0] bg-[#CCFBF1] text-[#0F766E] font-bold">
                        {t("Aktual: POSITIF", "Actual: POSITIVE")}
                      </th>
                      <th className="p-2.5 border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] font-bold">
                        {t("Aktual: NEGATIF", "Actual: NEGATIVE")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2.5 border border-[#E2E8F0] bg-[#EFF6FF] text-[#1E40AF] font-bold text-left">
                        {t("Prediksi: POSITIF", "Predicted: POSITIVE")}
                      </td>
                      <td className="p-4 border border-[#E2E8F0] bg-[#CCFBF1]/45 font-bold text-[#0F766E]">
                        True Positive (TP)
                      </td>
                      <td className="p-4 border border-[#E2E8F0] bg-[#FEE2E2]/55 font-bold text-[#DC2626]">
                        False Positive (FP)
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] font-bold text-left">
                        {t("Prediksi: NEGATIF", "Predicted: NEGATIVE")}
                      </td>
                      <td className="p-4 border border-[#E2E8F0] bg-[#FEF3C7]/60 font-bold text-[#D97706]">
                        False Negative (FN)
                      </td>
                      <td className="p-4 border border-[#E2E8F0] bg-[#F8FAFC] font-bold text-[#334155]">
                        True Negative (TN)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xs space-y-4">
              <h3 className="font-bold text-base text-[#172033]">
                {t("Metrik Pengujian Ilmiah", "Scientific Performance Metrics")}
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { name: t("Akurasi (Accuracy)", "Accuracy"), formula: "(TP + TN) / Total" },
                  { name: t("Presisi (Precision)", "Precision"), formula: "TP / (TP + FP)" },
                  { name: t("Recall / Sensitivitas", "Recall"), formula: "TP / (TP + FN)" },
                  { name: "F1-Score", formula: "2 × (P × R) / (P + R)" },
                ].map((m) => (
                  <div key={m.name} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <div className="font-bold text-[#172033]">{m.name}</div>
                    <div className="font-mono text-[11px] font-semibold text-[#2563EB]">{m.formula}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Step 07 */}
        <section id="step-7" className="scroll-mt-24 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white font-bold text-base shrink-0">
              07
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {t("Tahap Ketujuh · Tata Kelola & Keamanan", "Phase 7 · Governance & Security")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-0.5">
                {t("Tata Kelola Bertanggung Jawab & Human-in-the-Loop", "Responsible AI Governance & RBAC")}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#172033] text-sm">
                <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                <span>Immutable Audit Logs</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {t("Setiap perubahan hasil asesmen, IDP, dan validasi portofolio tercatat permanen dengan timestamp ISO dan identitas aktor.", "Every mutation in assessments, IDPs, and Skill Passport validation is logged permanently with ISO timestamps.")}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#172033] text-sm">
                <Lock className="h-5 w-5 text-[#0D9488]" />
                <span>{t("Privasi Data & UU PDP", "Data Privacy & RBAC")}</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {t("Hak akses berbasis peran dan persetujuan eksplisit pengguna sebelum portofolio dibagikan ke mentor atau peluang.", "Role-based access controls and explicit student consent before sharing credentials.")}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#172033] text-sm">
                <CuteMentorAvatar className="w-7 h-7" />
                <span>{t("Prinsip Human-in-the-Loop", "Human-in-the-Loop")}</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {t("Keputusan validasi Skill Passport dan rekomendasi bimbingan selalu melibatkan pembimbing manusia.", "Portfolio endorsements and milestone approvals remain under human educator authority.")}
              </p>
            </div>
          </div>
        </section>

        <section className="pt-8 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#64748B]">
            KUTUB Architecture · {t("Dokumentasi Standar Sistem Karier", "Career System Architecture Reference")}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/career-map"
              className="px-5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] text-xs font-semibold text-[#172033] transition-colors flex items-center gap-2"
            >
              <IconCoolCompass className="h-4 w-4 text-[#2563EB]" />
              <span>{t("Eksplorasi Peta Karier", "Explore Career Map")}</span>
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors flex items-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t("Mulai Gunakan KUTUB", "Start Using KUTUB")}</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
