"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, Briefcase, Compass, FileCheck, GraduationCap, Layers, Lock, Map, Target } from "lucide-react";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicOccupationPreview } from "@/lib/services/public-content.service";
import { AnimatedBarFill } from "@/components/landing/MotionPrimitives";
import { OpenCanvasContourMotif } from "@/components/landing/CareerMotifs";

export function JourneyAndFeaturesSection({
  featuredOccupations,
  isAuthenticated = false,
}: {
  featuredOccupations: PublicOccupationPreview[];
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"assess" | "map" | "develop" | "prove" | "match">("assess");
  const [selectedLevel, setSelectedLevel] = useState<"L1" | "L2" | "L3" | "L4">("L1");

  const modules = [
    {
      id: "assess" as const,
      code: "01",
      tabLabel: t("01. Assess", "01. Assess"),
      title: t("Asesmen Minat & Potensi Holland RIASEC", "Holland RIASEC Interest & Potential Assessment"),
      summary: t(
        "Ukur kecenderungan 6 dimensi minat (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) secara deterministik dengan penyimpanan progres otomatis.",
        "Measure 6 RIASEC dimensions deterministically with automatic answer saving and full history per account."
      ),
      bullets: [
        t("Kuesioner terstruktur sesuai standar instrumen psikometri.", "Structured inventory built on documented psychometric scoring rules."),
        t("Simpan jawaban bertahap dan lanjutkan kapan saja sebelum finalisasi.", "Save partial progress and resume anytime before final submission."),
        t("Skor langsung terhubung sebagai input kalkulasi rekomendasi di MAP.", "Completed scores feed directly into MAP career matching."),
      ],
      href: "/assessments",
      cta: t("Buka Modul Assess", "Open Assess Module"),
    },
    {
      id: "map" as const,
      code: "02",
      tabLabel: t("02. Map", "02. Map"),
      title: t("Pemetaan Okupasi O*NET v31.0 & KBJI", "O*NET v31.0 & KBJI Occupation Mapping"),
      summary: t(
        "Bandingkan kecocokan profesi dan jalur studi lengkap dengan alasan skor, rentang kompensasi pasar, dan kompetensi prasyarat.",
        "Compare compatible careers and study routes complete with match explanations, salary ranges, and required skills."
      ),
      bullets: [
        t("Rekomendasi beralasan berdasarkan profil RIASEC, pendidikan, dan keahlian.", "Explainable recommendations anchored in RIASEC, education, and skills."),
        t("Bandingkan beberapa target karier sebelum menetapkan tujuan utama.", "Compare multiple occupation options side-by-side before setting a goal."),
        t("Target terpilih otomatis memicu analisis gap kompetensi di DEVELOP.", "Selected career goals automatically initialize skill-gap checks in DEVELOP."),
      ],
      href: "/career-map",
      cta: t("Buka Peta Karier", "Open Career Map"),
    },
    {
      id: "develop" as const,
      code: "03",
      tabLabel: t("03. Develop", "03. Develop"),
      title: t("Analisis Skill Gap & Individual Development Plan", "Skill Gap Analysis & Individual Development Plan"),
      summary: t(
        "Terjemahkan selisih kompetensi saat ini terhadap profesi target menjadi milestone latihan dan jadwal belajar terukur.",
        "Turn the gap between current skills and target occupation standards into dated milestones and learning tasks."
      ),
      bullets: [
        t("Hitung celah keahlian langsung dari target karier yang disimpan.", "Compute competency gaps directly against saved target careers."),
        t("Kelola aktivitas belajar, tenggat waktu, dan persentase progres IDP.", "Track learning activities, deadlines, and completion percentages."),
        t("Kirim bukti penyelesaian aktivitas langsung ke portofolio PROVE.", "Link completed activity deliverables directly into PROVE."),
      ],
      href: "/development-plans",
      cta: t("Kelola Rencana IDP", "Manage IDP Plans"),
    },
    {
      id: "prove" as const,
      code: "04",
      tabLabel: t("04. Prove", "04. Prove"),
      title: t("Portofolio Bukti & Digital Skill Passport", "Evidence Portfolio & Digital Skill Passport"),
      summary: t(
        "Dokumentasikan proyek, sertifikat, dan peran Anda dalam penyimpanan terproteksi untuk ditinjau mentor.",
        "Store projects, certificates, and role descriptions in access-controlled storage ready for mentor verification."
      ),
      bullets: [
        t("Unggah dokumen bukti dengan validasi tipe berkas dan kepemilikan akun.", "Upload artifacts with MIME/size validation and strict account ownership checks."),
        t("Petakan setiap artefak karya ke kompetensi spesifik yang dikuasai.", "Bind each uploaded work sample to explicit competencies."),
        t("Hasilkan ringkasan Skill Passport yang dibaca oleh mesin pencocokan MATCH.", "Generate a verifiable Skill Passport consumed by MATCH eligibility scoring."),
      ],
      href: "/portfolio",
      cta: t("Buka Skill Passport", "Open Skill Passport"),
    },
    {
      id: "match" as const,
      code: "05",
      tabLabel: t("05. Match", "05. Match"),
      title: t("Pencocokan Magang, Beasiswa & Karier Transparan", "Transparent Internship, Scholarship & Job Matching"),
      summary: t(
        "Evaluasi peluang berdasarkan 4 komponen bobot terbuka, lengkap dengan daftar persyaratan yang belum terpenuhi.",
        "Score opportunities using 4 explicit deterministic weights alongside clear lists of missing qualifications."
      ),
      bullets: [
        t("Bobot baku: 45% bukti kompetensi, 25% jenjang, 20% target MAP, 10% portofolio.", "Fixed formula: 45% verified skills, 25% education fit, 20% MAP goal, 10% portfolio."),
        t("Filter peluang berdasarkan kategori magang, beasiswa, atau lowongan kerja.", "Filter opportunities by internship, scholarship, or full-time role."),
        t("Simpan peluang target dan ikuti tautan pendaftaran resminya.", "Bookmark target openings and jump directly to official application links."),
      ],
      href: "/opportunities",
      cta: t("Jelajahi Peluang Match", "Explore Match Module"),
    },
  ];

  const moduleIcons = {
    assess: Compass,
    map: Map,
    develop: Target,
    prove: FileCheck,
    match: Briefcase,
  } as const;

  const stageIcons = {
    L1: Compass,
    L2: GraduationCap,
    L3: Layers,
    L4: Award,
  } as const;

  const currentModule = modules.find((m) => m.id === activeTab) ?? modules[0];

  const journeyStages = [
    {
      code: "L1" as const,
      stage: "EXPLORE",
      audience: "SMP / MTs",
      focus: t("Pengenalan minat, bakat dasar, dan ragam profesi.", "Interest discovery, early potential, and career awareness."),
      evidence: t("Menyelesaikan asesmen minat awal dan menandai bidang profesi diminati.", "Completed baseline interest assessment and saved exploratory roles."),
      actionHref: "/assessments",
      actionLabel: t("Mulai Asesmen L1", "Start L1 Assessment"),
    },
    {
      code: "L2" as const,
      stage: "PLAN",
      audience: "SMA / SMK / MA",
      focus: t("Pemilihan jalur studi lanjut dan sasaran profesi.", "Further study pathway choice and initial career target."),
      evidence: t("Menetapkan target okupasi pada MAP dan menyusun rencana belajar awal.", "Saved target occupation in MAP and drafted initial study goals."),
      actionHref: "/career-map",
      actionLabel: t("Susun Target L2", "Set L2 Target"),
    },
    {
      code: "L3" as const,
      stage: "DEVELOP",
      audience: t("Mahasiswa", "University Students"),
      focus: t("Penutupan skill gap, proyek terapan, dan pengalaman magang.", "Closing skill gaps via applied projects and internships."),
      evidence: t("Menjalankan milestone IDP aktif serta mendokumentasikan artefak proyek.", "Active IDP milestone execution with documented project evidence."),
      actionHref: "/development-plans",
      actionLabel: t("Kelola IDP L3", "Manage L3 IDP"),
    },
    {
      code: "L4" as const,
      stage: "TRANSITION",
      audience: t("Mahasiswa Akhir", "Final-Year Students"),
      focus: t("Validasi Skill Passport, seleksi karier, dan kesiapan kerja.", "Skill Passport verification, selection, and job transition."),
      evidence: t("Portofolio tervalidasi mentor dan pencocokan aktif peluang MATCH.", "Mentor-verified portfolio and active MATCH opportunity alignment."),
      actionHref: "/portfolio",
      actionLabel: t("Buka Passport L4", "Open L4 Passport"),
    },
  ];

  const activeStage = journeyStages.find((s) => s.code === selectedLevel) ?? journeyStages[0];

  return (
    <>
      {/* Hidden anchor targets for clean direct URL jumps (#assess, #develop, #prove, #match) */}
      <div id="assess" className="sr-only" />
      <div id="develop" className="sr-only" />
      <div id="prove" className="sr-only" />
      <div id="match" className="sr-only" />

      <section id="features" className="relative overflow-hidden bg-[#F5F9FC] motif-editorial-stripes border-b border-[#D8E4EE] py-14 sm:py-18 scroll-mt-16">
        <OpenCanvasContourMotif variant="teal" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-bold text-[#182230] tracking-tight">
                {t("Lima tahap dalam satu siklus karier", "Five modules in one connected workflow")}
              </h2>
              <p className="text-sm sm:text-base text-[#4A5568]">
                {t(
                  "Pilih setiap tahap untuk melihat cara data asesmen mengalir menjadi bukti kesiapan kerja.",
                  "Select each stage to inspect how assessment outputs flow into verified career readiness."
                )}
              </p>
            </div>
          </div>

          <div className="border-b border-[#D8E4EE]">
            <div className="flex overflow-x-auto no-scrollbar gap-2 sm:grid sm:grid-cols-5 sm:gap-0">
              {modules.map((mod) => {
                const selected = activeTab === mod.id;
                const Icon = moduleIcons[mod.id];
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveTab(mod.id)}
                    className={`whitespace-nowrap shrink-0 px-4 py-3 text-left sm:text-center text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center sm:justify-center gap-2 ${
                      selected
                        ? "border-[#C94D00] text-[#085A6E] bg-white"
                        : "border-transparent text-[#4A5568] hover:text-[#182230] hover:bg-white/60"
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${selected ? "text-[#C94D00]" : "text-[#0C7790]"}`} aria-hidden="true" />
                    <span>{mod.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={currentModule.id}
            className="animate-stageSwitch relative overflow-hidden rounded-2xl border border-[#D8E4EE] bg-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0C7790]">
                  {currentModule.tabLabel}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#182230] tracking-tight">
                  {currentModule.title}
                </h3>
                <p className="text-sm text-[#4A5568] leading-relaxed">{currentModule.summary}</p>
              </div>

              <ul className="divide-y divide-[#E5EEF5] border-y border-[#E5EEF5] text-sm text-[#182230]">
                {currentModule.bullets.map((line) => (
                  <li key={line} className="py-3 leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>

              <Link
                href={guardProtectedHref(currentModule.href, isAuthenticated)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] bg-[#0C7790] hover:bg-[#096176] px-6 py-2.5 text-xs font-bold text-white transition-colors"
              >
                {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                <span>{currentModule.cta}</span>
              </Link>
            </div>

            {/* Right Visual Specimen Tailored to Active Tab */}
            <div className="lg:col-span-6">
              {activeTab === "assess" && (
                <div className="rounded-xl bg-[#F5F9FC] border border-[#D8E4EE] p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-[#182230]">
                    <span>{t("Contoh Profil Dimensi RIASEC", "Sample RIASEC Dimension Profile")}</span>
                    <span className="text-[#085A6E]">6 Dimensi Baku</span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { code: "I", name: "Investigative", width: "w-[88%]", color: "bg-[#0C7790]" },
                      { code: "E", name: "Enterprising", width: "w-[74%]", color: "bg-[#1A4ED8]" },
                      { code: "R", name: "Realistic", width: "w-[68%]", color: "bg-[#0C7790]" },
                      { code: "S", name: "Social", width: "w-[55%]", color: "bg-[#C94D00]" },
                    ].map((dim, idx) => (
                      <div key={dim.code} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold text-[#182230]">
                          <span>{dim.code} · {dim.name}</span>
                          <span className="text-[#085A6E]">{t("Terukur", "Scored")}</span>
                        </div>
                        <AnimatedBarFill widthClass={dim.width} delayMs={idx * 90} barClass={dim.color} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "map" && (
                <div className="rounded-xl bg-[#F5F9FC] border border-[#D8E4EE] p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#182230]">
                    <span>{t("Sampel Katalog Database", "Live Database Samples")}</span>
                    <a href="#map" className="text-[#085A6E] hover:underline">
                      {t("Lihat Grafik Interaktif", "Jump to Graph")}
                    </a>
                  </div>
                  <div className="divide-y divide-[#D8E4EE]">
                    {featuredOccupations.slice(0, 4).map((occ) => (
                      <Link
                        key={occ.id}
                        href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                        className="py-3 flex items-center justify-between gap-3 group"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#182230] group-hover:text-[#0C7790] truncate">
                            {occ.title}
                          </div>
                          <div className="text-xs text-[#4A5568] truncate">
                            {occ.onetCode ? `O*NET ${occ.onetCode}` : occ.category}
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#085A6E] shrink-0">
                          {occ.outlook.replace("_", " ")}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "develop" && (
                <div className="rounded-xl bg-[#F5F9FC] border border-[#D8E4EE] p-5 sm:p-6 space-y-3">
                  <div className="text-xs font-bold text-[#182230]">
                    {t("Alur Tutup Celah Kompetensi", "Skill-Gap Closure Sequence")}
                  </div>
                  <div className="divide-y divide-[#D8E4EE] text-xs sm:text-sm">
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="font-semibold text-[#182230]">1. Evaluasi Gap terhadap O*NET</span>
                      <span className="font-bold text-[#085A6E]">MAP Input</span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="font-semibold text-[#182230]">2. Penyusunan Milestone &amp; Tenggat</span>
                      <span className="font-bold text-[#9E3B00]">IDP Active</span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="font-semibold text-[#182230]">3. Tautan Bukti Karya ke PROVE</span>
                      <span className="font-bold text-[#085A6E]">Verified Ready</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "prove" && (
                <div className="rounded-xl bg-[#F5F9FC] border border-[#D8E4EE] p-5 sm:p-6 space-y-3">
                  <div className="text-xs font-bold text-[#182230]">
                    {t("Struktur Digital Skill Passport", "Digital Skill Passport Structure")}
                  </div>
                  <div className="divide-y divide-[#D8E4EE] text-xs sm:text-sm">
                    <div className="py-3 space-y-0.5">
                      <div className="font-bold text-[#182230]">{t("Entri Proyek & Peran", "Project & Role Records")}</div>
                      <div className="text-xs text-[#4A5568]">{t("Konteks proyek, tanggal pelaksanaan, dan tanggung jawab nyata.", "Project context, execution dates, and direct responsibilities.")}</div>
                    </div>
                    <div className="py-3 space-y-0.5">
                      <div className="font-bold text-[#182230]">{t("Lampiran Berkas Terlindungi", "Protected Artifact Storage")}</div>
                      <div className="text-xs text-[#4A5568]">{t("Validasi tipe MIME, batas ukuran, serta hak akses pemilik akun.", "MIME & size validation with authenticated file access control.")}</div>
                    </div>
                    <div className="py-3 space-y-0.5">
                      <div className="font-bold text-[#182230]">{t("Status Tinjauan Mentor", "Mentor Review Status")}</div>
                      <div className="text-xs text-[#4A5568]">{t("Catatan validasi langsung memengaruhi kesiapan profil MATCH.", "Verification feedback directly elevates readiness in MATCH.")}</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "match" && (
                <div className="rounded-xl bg-[#F5F9FC] border border-[#D8E4EE] p-5 sm:p-6 space-y-4">
                  <div className="text-xs font-bold text-[#182230]">
                    {t("Bobot Deterministik Pencocokan MATCH", "MATCH Deterministic Weight Breakdown")}
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div className="border-t-2 border-[#0C7790] pt-3">
                      <div className="text-2xl font-extrabold text-[#0C7790] tabular-nums">45%</div>
                      <div className="text-xs font-semibold text-[#182230]">{t("Bukti Kompetensi", "Skill Evidence")}</div>
                    </div>
                    <div className="border-t-2 border-[#1A4ED8] pt-3">
                      <div className="text-2xl font-extrabold text-[#1A4ED8] tabular-nums">25%</div>
                      <div className="text-xs font-semibold text-[#182230]">{t("Kesesuaian Jenjang", "Education Fit")}</div>
                    </div>
                    <div className="border-t-2 border-[#C94D00] pt-3">
                      <div className="text-2xl font-extrabold text-[#C94D00] tabular-nums">20%</div>
                      <div className="text-xs font-semibold text-[#182230]">{t("Target Karier MAP", "MAP Goal Fit")}</div>
                    </div>
                    <div className="border-t-2 border-[#182230] pt-3">
                      <div className="text-2xl font-extrabold text-[#182230] tabular-nums">10%</div>
                      <div className="text-xs font-semibold text-[#182230]">{t("Kesiapan Portofolio", "Portfolio Proof")}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="map" className="relative overflow-hidden bg-white py-14 sm:py-18 border-b border-[#D8E4EE] scroll-mt-16">
        <OpenCanvasContourMotif variant="teal" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold text-[#182230] tracking-tight">
              {t("Peta Okupasi & Jalur Studi Interaktif", "Interactive Occupation & Study Pathway Map")}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5568]">
              {t(
                "Pratinjau cabang profesi terhubung ke standar O*NET, KBJI, dan tahapan sertifikasi.",
                "Preview connected profession pathways mapped to O*NET, KBJI, and certification steps."
              )}
            </p>
          </div>

          <CareerExplorerGraph requireAuthForInteraction={!isAuthenticated} />

          {featuredOccupations.length > 0 && (
            <div className="pt-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#D8E4EE] pb-3">
                <h3 className="text-base sm:text-lg font-bold text-[#182230]">
                  {t("Okupasi Terdaftar di Basis Data", "Standardized Occupations in Database")}
                </h3>
                <Link
                  href={guardProtectedHref("/career-map", isAuthenticated)}
                  className="text-xs font-bold text-[#085A6E] hover:underline inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                  <span>{t("Lihat Semua Okupasi", "Browse All Occupations")}</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredOccupations.map((occ) => (
                  <Link
                    key={occ.id}
                    href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                    className="group space-y-1.5 border-t border-transparent hover:border-[#0C7790] pt-1 transition-colors"
                  >
                    <div className="text-[11px] font-mono font-semibold text-[#085A6E]">
                      {occ.onetCode ? `O*NET ${occ.onetCode}` : occ.category}
                    </div>
                    <div className="text-sm font-bold text-[#182230] group-hover:text-[#0C7790] transition-colors">
                      {occ.title}
                    </div>
                    <p className="text-xs text-[#4A5568] line-clamp-2">{occ.description}</p>
                    {occ.salaryRange && (
                      <div className="text-xs font-semibold text-[#182230]">{occ.salaryRange}</div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="career-journey" className="relative overflow-hidden bg-[#F5F9FC] motif-editorial-stripes py-14 sm:py-18 border-b border-[#D8E4EE] scroll-mt-16">
        <OpenCanvasContourMotif variant="journey" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold text-[#182230] tracking-tight">
              {t("Tahapan Kematangan Karier L1-L4", "Career Maturity Stages L1-L4")}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5568]">
              {t(
                "Pilih level untuk melihat fokus pembinaan dan bukti progres yang dicatat sistem.",
                "Select a stage to view focus areas and tracked evidence milestones."
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-[#D8E4EE] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D8E4EE]">
            {journeyStages.map((item) => {
              const selected = selectedLevel === item.code;
              const StageIcon = stageIcons[item.code];
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setSelectedLevel(item.code)}
                  className={`text-left p-5 sm:p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer border-t-4 ${
                    selected
                      ? "bg-[#E8F6FA] border-t-[#0C7790]"
                      : "bg-white border-t-transparent hover:bg-[#F5F9FC]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 text-[#085A6E]">
                        <StageIcon className="h-3.5 w-3.5 text-[#0C7790]" aria-hidden="true" />
                        <span>{item.code} · {item.stage}</span>
                      </span>
                      <span className="text-[#4A5568]">{item.audience}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#182230] font-medium leading-relaxed">
                      {item.focus}
                    </p>
                  </div>
                  <div className="text-xs font-bold text-[#085A6E]">
                    {selected ? t("Aktif dipilih", "Selected") : t("Lihat indikator", "View indicator")}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            key={activeStage.code}
            className="animate-stageSwitch flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-[#C94D00] bg-white rounded-r-xl border border-l-4 border-[#D8E4EE] border-l-[#C94D00] p-5"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#085A6E]">
                {activeStage.code} · {activeStage.stage} ({activeStage.audience})
              </div>
              <p className="text-sm font-semibold text-[#182230]">
                {t("Bukti progres: ", "Progress evidence: ")}
                <span className="font-normal text-[#4A5568]">{activeStage.evidence}</span>
              </p>
            </div>
            <Link
              href={guardProtectedHref(activeStage.actionHref, isAuthenticated)}
              className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#C94D00] hover:bg-[#AE4200] px-5 py-2.5 text-xs font-bold text-white transition-colors"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
              <span>{activeStage.actionLabel}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
