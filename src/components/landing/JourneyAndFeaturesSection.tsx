"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";
import type { PublicOccupationPreview } from "@/lib/services/public-content.service";
import {
  FiveStageCycleMotif,
  MapCoordinateMotif,
  MaturityStepsMotif,
} from "@/components/landing/CareerMotifs";

type ModuleKey = "assess" | "map" | "develop" | "prove" | "match";
type StageCode = "L1" | "L2" | "L3" | "L4";

export function JourneyAndFeaturesSection({
  featuredOccupations,
  isAuthenticated = false,
}: {
  featuredOccupations: PublicOccupationPreview[];
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const [activeModule, setActiveModule] = useState<ModuleKey>("assess");
  const [selectedStage, setSelectedStage] = useState<StageCode>("L2");

  const modules = [
    {
      key: "assess" as ModuleKey,
      step: "01",
      name: "Assess",
      label: t("Asesmen minat dan potensi", "Interest and competency testing"),
      href: "/assessments",
      summary: t(
        "Evaluasi minat Holland RIASEC dan kesiapan dasar dengan skoring deterministik di server serta riwayat pengerjaan.",
        "Evaluate Holland RIASEC interests and baseline readiness with server-validated scoring and full attempt history."
      ),
      bullets: [
        t("Pertanyaan terstruktur dengan simpan draf otomatis", "Structured prompts with automatic draft persistence"),
        t("Perhitungan dimensi R-I-A-S-E-C tersimpan ke profil", "R-I-A-S-E-C scores saved directly to your career profile"),
        t("Masukan langsung untuk mesin rekomendasi Map", "Feeds directly into Map occupation recommendations"),
      ],
    },
    {
      key: "map" as ModuleKey,
      step: "02",
      name: "Map",
      label: t("Peta okupasi dan jalur studi", "Occupation and study pathways"),
      href: "/career-map",
      summary: t(
        "Bandingkan kecocokan terhadap profesi O*NET dan KBJI berdasarkan skor asesmen, cakupan keahlian, dan kesesuaian prodi.",
        "Compare fit against O*NET and KBJI professions using interest similarity, skill coverage, and academic fit."
      ),
      bullets: [
        t("Skor kecocokan dengan uraian pembentuk angka yang jelas", "Fit percentages accompanied by factor-by-factor breakdown"),
        t("Perbandingan berdampingan antar dua target karier", "Side-by-side comparison between candidate targets"),
        t("Penetapan target karier utama untuk rencana IDP", "Select primary career targets for IDP planning"),
      ],
    },
    {
      key: "develop" as ModuleKey,
      step: "03",
      name: "Develop",
      label: t("Rencana aksi individu (IDP)", "Individual development plan"),
      href: "/development-plans",
      summary: t(
        "Ubah celah kompetensi terhadap target profesi menjadi aktivitas dan milestone terjadwal dengan tenggat yang jelas.",
        "Convert competency gaps from your target role into scheduled activities and milestones with deadlines."
      ),
      bullets: [
        t("Analisis celah keahlian berbasis profil kompetensi terkini", "Skill-gap calculations against standardized role requirements"),
        t("Pelacakan status aktivitas hingga tenggat milestone", "Activity status tracking and milestone completion logs"),
        t("Tautan pengumpulan bukti karya langsung ke modul Prove", "Direct submission link from activities to Prove"),
      ],
    },
    {
      key: "prove" as ModuleKey,
      step: "04",
      name: "Prove",
      label: t("Portofolio dan Skill Passport", "Portfolio and Skill Passport"),
      href: "/portfolio",
      summary: t(
        "Kumpulkan artefak proyek, sertifikat, dan peran nyata dalam berkas yang diperiksa pembimbing resmi.",
        "Document projects, certifications, and roles as verified artifacts reviewed by authorized advisors."
      ),
      bullets: [
        t("Unggahan berkas aman dengan validasi tipe MIME dan ukuran", "Secure uploads with MIME verification and ownership checks"),
        t("Status peninjauan oleh guru BK, dosen, atau praktisi", "Review workflow for school counselors, faculty, and mentors"),
        t("Rekap Skill Passport siap dipakai untuk melamar di Match", "Aggregated Skill Passport feeding into Match eligibility"),
      ],
    },
    {
      key: "match" as ModuleKey,
      step: "05",
      name: "Match",
      label: t("Peluang magang dan beasiswa", "Internships and scholarships"),
      href: "/opportunities",
      summary: t(
        "Cocokkan bukti kompetensi dari Skill Passport dan target karier dengan program magang, beasiswa, dan rekrutmen.",
        "Match verified Skill Passport proof and career targets with internships, scholarships, and entry-level roles."
      ),
      bullets: [
        t("Bobot transparan: bukti (45%), jenjang (25%), target (20%), portofolio (10%)", "Transparent weighting: evidence 45%, level 25%, target 20%, portfolio 10%"),
        t("Penanda syarat yang sudah terpenuhi maupun yang masih kurang", "Clear display of satisfied criteria and remaining gaps"),
        t("Simpan peluang pilihan dan akses tautan pendaftaran resmi", "Bookmark opportunities and access verified application links"),
      ],
    },
  ];

  const currentModule = modules.find((m) => m.key === activeModule) ?? modules[0];

  const maturityStages = [
    {
      code: "L1" as StageCode,
      stage: "Explore",
      audience: "SMP / MTs",
      threshold: "< 30 poin",
      focus: t("Pengenalan minat dasar, rasa ingin tahu, dan wawasan profesi awal.", "Early interest discovery, curiosity tracking, and broad occupational exposure."),
      evidence: t("Asesmen minat tuntas serta catatan eksplorasi tiga profesi.", "Completed interest assessment plus notes on three explored roles."),
    },
    {
      code: "L2" as StageCode,
      stage: "Plan",
      audience: "SMA / SMK / MA",
      threshold: "30 - 59 poin",
      focus: t("Pemilihan arah jurusan, pemetaan prasyarat studi, dan target karier awal.", "Academic track choice, prerequisite mapping, and initial career goal selection."),
      evidence: t("Target karier dipilih pada modul Map dan celah awal teridentifikasi.", "Target career saved in Map with initial competency requirements mapped."),
    },
    {
      code: "L3" as StageCode,
      stage: "Develop",
      audience: t("Mahasiswa", "University"),
      threshold: "60 - 84 poin",
      focus: t("Penutupan celah kompetensi lewat rencana IDP, proyek kuliah, dan pelatihan.", "Closing skill gaps through active IDP milestones, projects, and training."),
      evidence: t("Eksekusi IDP minimal 50% dengan bukti awal di Skill Passport.", "At least 50% IDP completion paired with initial Skill Passport evidence."),
    },
    {
      code: "L4" as StageCode,
      stage: "Ready",
      audience: t("Mahasiswa Akhir", "Final Year"),
      threshold: ">= 85 poin",
      focus: t("Konsolidasi portofolio tervalidasi, persiapan wawancara, dan aplikasi peluang.", "Portfolio verification, interview preparation, and opportunity applications."),
      evidence: t("Minimal dua bukti disetujui mentor dan progres IDP melampaui 80%.", "At least two mentor-approved artifacts and over 80% IDP completion."),
    },
  ];

  const currentStage = maturityStages.find((s) => s.code === selectedStage) ?? maturityStages[1];

  return (
    <>
      <section id="pipeline" className="relative overflow-hidden bg-[#F5F7FA] py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <FiveStageCycleMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight">
              {t("Lima tahap berurutan dari asesmen hingga peluang", "Five sequential modules from assessment to matching")}
            </h2>
            <p className="text-sm text-[#4B5565] leading-relaxed">
              {t(
                "Pilih salah satu modul untuk melihat bagaimana data bergerak dari satu tahap ke tahap berikutnya.",
                "Select a module to inspect how verified records flow into downstream stages."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 rounded-xl bg-white border border-[#E5E8EF] divide-y divide-[#E5E8EF] overflow-hidden" role="tablist" aria-label={t("Daftar Modul CareerPath", "CareerPath Modules")}>
              {modules.map((mod) => {
                const selected = mod.key === activeModule;
                return (
                  <button
                    key={mod.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveModule(mod.key)}
                    className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer border-l-[3px] ${
                      selected
                        ? "bg-[#ECF5F0] border-l-[#C2410C]"
                        : "bg-white border-l-transparent hover:bg-[#F5F7FA]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`font-mono text-xs tabular-nums shrink-0 font-semibold ${selected ? "text-[#92400E]" : "text-[#5B6472]"}`}>{mod.step}</span>
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold ${selected ? "text-[#0E4D34]" : "text-[#0F172A]"}`}>
                          {mod.name}
                        </div>
                        <div className="text-xs text-[#334155] truncate">{mod.label}</div>
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 ${selected ? "text-[#C2410C]" : "text-[#94A3B8]"}`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div
              key={currentModule.key}
              className="lg:col-span-8 animate-stageSwitch rounded-xl bg-white border border-[#E5E8EF] p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-2 border-b border-[#E5E8EF] pb-5">
                <span className="inline-flex items-center rounded-[6px] bg-[#FEF3C7] border border-[#F59E0B]/40 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                  {currentModule.step} / {currentModule.name}
                </span>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#111827] tracking-tight">
                  {currentModule.label}
                </h3>
                <p className="text-sm text-[#4B5565] leading-relaxed max-w-2xl">
                  {currentModule.summary}
                </p>
              </div>

              <ul className="divide-y divide-[#E5E8EF] text-sm text-[#111827]">
                {currentModule.bullets.map((bullet) => (
                  <li key={bullet} className="py-3 flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-[#D97706] shrink-0" aria-hidden="true" />
                    <span className="leading-relaxed text-[#334155]">{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1">
                <Link
                  href={guardProtectedHref(currentModule.href, isAuthenticated)}
                  className="h-10 inline-flex items-center gap-2 rounded-[8px] bg-[#115E3F] hover:bg-[#0D4A31] px-4 text-xs font-semibold text-white"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                  <span>
                    {t(`Buka modul ${currentModule.name}`, `Open ${currentModule.name} workspace`)}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="map" className="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <MapCoordinateMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight">
              {t("Peta okupasi dan referensi jalur studi", "Interactive occupation and study reference map")}
            </h2>
            <p className="text-sm text-[#4B5565] leading-relaxed">
              {t(
                "Pratinjau hubungan bidang profesi ke standar O*NET, KBJI, dan sertifikasi terkait.",
                "Preview profession clusters mapped to O*NET, KBJI taxonomy, and related certification tracks."
              )}
            </p>
          </div>

          <CareerExplorerGraph requireAuthForInteraction={!isAuthenticated} />

          {featuredOccupations.length > 0 && (
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2">
                <h3 className="text-sm font-semibold text-[#111827]">
                  {t("Contoh okupasi di katalog", "Sample occupations in database")}
                </h3>
                <Link
                  href={guardProtectedHref("/career-map", isAuthenticated)}
                  className="text-xs font-medium text-[#115E3F] hover:underline inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span>{t("Lihat seluruh katalog okupasi", "Browse full occupation catalog")}</span>
                </Link>
              </div>

              <div className="rounded-xl border border-[#E5E8EF] bg-white divide-y divide-[#E5E8EF] overflow-hidden">
                {featuredOccupations.map((occ) => (
                  <Link
                    key={occ.id}
                    href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                    className="px-4 py-3.5 sm:px-5 grid grid-cols-1 md:grid-cols-[140px_220px_1fr_auto] gap-1.5 md:gap-6 items-start md:items-center hover:bg-[#F5F7FA]"
                  >
                    <span className="font-mono text-xs text-[#5B6472]">
                      {occ.onetCode ? `O*NET ${occ.onetCode}` : occ.category}
                    </span>
                    <span className="text-sm font-semibold text-[#111827]">{occ.title}</span>
                    <span className="text-xs text-[#4B5565] line-clamp-1">{occ.description}</span>
                    <span className="text-xs font-mono text-[#111827] tabular-nums shrink-0">
                      {occ.salaryRange || occ.category}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="maturity" className="relative overflow-hidden bg-[#F5F7FA] py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <MaturityStepsMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight">
                {t("Empat tingkatan kematangan karier (L1 sampai L4)", "Four career maturity tiers (L1 to L4)")}
              </h2>
              <p className="text-sm text-[#4B5565] leading-relaxed">
                {t(
                  "Setiap level dihitung deterministik dari catatan progres nyata, bukan asumsi tahun masuk sekolah.",
                  "Each maturity level computes deterministically from recorded milestones rather than biological age."
                )}
              </p>
            </div>

            <div className="rounded-[8px] bg-white border border-[#E5E8EF] px-3.5 py-2 font-mono text-[11px] text-[#4B5565]">
              Score = (Assess × 20) + (Target × 20) + (IDP% × 0.3) + Evidence
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E8EF] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E8EF]">
            {maturityStages.map((stage) => {
              const selected = stage.code === selectedStage;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onClick={() => setSelectedStage(stage.code)}
                  className={`text-left p-5 flex flex-col justify-between gap-4 cursor-pointer border-t-[3px] ${
                    selected
                      ? "bg-[#ECF5F0] border-t-[#C2410C]"
                      : "bg-white border-t-transparent hover:bg-[#F5F7FA]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${selected ? "text-[#0E4D34]" : "text-[#0F172A]"}`}>
                        {stage.code} {stage.stage}
                      </span>
                      <span className="font-mono text-[11px] text-[#5B6472]">{stage.audience}</span>
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed">{stage.focus}</p>
                  </div>
                  <div className={`inline-flex w-fit rounded-[6px] px-2 py-0.5 font-mono text-[11px] ${
                    selected
                      ? "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40 font-semibold"
                      : "text-[#5B6472]"
                  }`}>{stage.threshold}</div>
                </button>
              );
            })}
          </div>

          <div
            key={currentStage.code}
            className="animate-stageSwitch rounded-xl border border-[#E5E8EF] bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#0E4D34]">
                {t("Bukti minimal untuk naik tahap", "Required milestone evidence")} ({currentStage.code} {currentStage.stage})
              </div>
              <p className="text-sm text-[#111827]">{currentStage.evidence}</p>
            </div>
            <Link
              href={guardProtectedHref("/dashboard", isAuthenticated)}
              className="h-9 shrink-0 inline-flex items-center gap-1.5 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F5F7FA] px-3.5 text-xs font-semibold text-[#111827]"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#5B6472]" strokeWidth={1.5} aria-hidden="true" />}
              <span>{t("Cek level saya", "Check my level")}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
