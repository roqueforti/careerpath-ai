"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, Minus, Plus } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";
import type { PublicOccupationPreview } from "@/lib/services/public-content.service";
import {
  MapCoordinateMotif,
  MaturityStepsMotif,
} from "@/components/landing/CareerMotifs";
import {
  RotatingDialReticle,
  usePinnedScrollProgress,
} from "@/components/landing/ScrollChoreography";

export function JourneyAndFeaturesSection({
  featuredOccupations,
  isAuthenticated = false,
}: {
  featuredOccupations: PublicOccupationPreview[];
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const [expandedSlug, setExpandedSlug] = useState<string | null>(
    featuredOccupations[0]?.slug ?? null
  );
  const dialSectionRef = useRef<HTMLDivElement | null>(null);
  const dialProgress = usePinnedScrollProgress(dialSectionRef, 0.45);
  const [manualDial, setManualDial] = useState<{ idx: number; anchorProgress: number } | null>(null);

  const dialStages = [
    {
      step: "01",
      code: "L1 Explore",
      value: "0 - 29",
      label: "SMP / MTs",
      title: t("Pengenalan minat awal", "Early interest discovery"),
      desc: t(
        "Siswa menyelesaikan asesmen minat Holland RIASEC pertama dan mengeksplorasi minimal tiga profesi di Peta Okupasi.",
        "Students finish their baseline RIASEC interest profile and explore at least three candidate occupations."
      ),
      gate: t("Asesmen RIASEC tuntas (+20)", "Completed RIASEC (+20)"),
    },
    {
      step: "02",
      code: "L2 Plan",
      value: "30 - 59",
      label: "SMA / SMK / MA",
      title: t("Penentuan target dan jurusan", "Career target & study planning"),
      desc: t(
        "Memilih sasaran profesi pada modul Map, membandingkan jalur studi relevan, dan memetakan celah kompetensi awal.",
        "Set primary occupation goals in Map, compare relevant study majors, and identify initial skill gaps."
      ),
      gate: t("Target karier dipilih (+20)", "Target career saved (+20)"),
    },
    {
      step: "03",
      code: "L3 Develop",
      value: "60 - 84",
      label: t("Mahasiswa", "University"),
      title: t("Eksekusi IDP dan karya proyek", "IDP sprints & initial artifacts"),
      desc: t(
        "Menjalankan aktivitas pengembangan pada Rencana Aksi IDP untuk menutup celah keahlian dan mengunggah bukti awal.",
        "Execute structured IDP milestones to close competency gaps and upload initial project evidence."
      ),
      gate: t("IDP >= 50% + bukti awal", "IDP >= 50% + initial proof"),
    },
    {
      step: "04",
      code: "L4 Ready",
      value: "85 - 100",
      label: t("Mahasiswa Akhir", "Final Year"),
      title: t("Validasi Skill Passport", "Mentor-verified Skill Passport"),
      desc: t(
        "Portofolio dan sertifikat mendapat persetujuan guru BK, dosen, atau praktisi industri dengan progres IDP di atas 80%.",
        "Portfolio items and certificates receive advisor sign-off alongside over 80% IDP execution."
      ),
      gate: t("2+ bukti disetujui mentor (+30)", "2+ approved artifacts (+30)"),
    },
    {
      step: "05",
      code: "Match Ready",
      value: "45/25/20/10",
      label: t("Peluang Industri", "Opportunity Match"),
      title: t("Pencocokan peluang terukur", "Evidence-ranked matching"),
      desc: t(
        "Skor kesesuaian ke peluang magang, beasiswa, dan kerja dihitung langsung dari bukti Skill Passport yang sah.",
        "Internship, scholarship, and entry-role fit calculates transparently from verified Skill Passport proof."
      ),
      gate: t("Terhubung otomatis dari Prove ke Match", "Direct link from Prove to Match"),
    },
  ];

  const scrollActiveIdx = Math.min(4, Math.floor(dialProgress * 5));
  const manualActive =
    manualDial !== null && Math.abs(dialProgress - manualDial.anchorProgress) <= 0.03;
  const activeDialIndex = manualActive ? manualDial.idx : scrollActiveIdx;
  const activeDial = dialStages[activeDialIndex] ?? dialStages[0];

  return (
    <>
      {/* 4. Expandable Interactive Occupations Accordion + Career Explorer */}
      <section id="map" className="relative overflow-hidden bg-[#F5F7FA] py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <MapCoordinateMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight">
                {t("Okupasi Terstandar", "Standardized Occupations")}
              </h2>
              <p className="text-sm text-[#334155] leading-relaxed">
                {t(
                  "Klik salah satu baris okupasi untuk melihat deskripsi ringkas, kategori bidang, dan tautan ke peta kecocokan penuh.",
                  "Expand any occupation row to inspect its field summary, outlook, and full career-fit breakdown."
                )}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <div className="text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums">
                  {featuredOccupations.length}
                </div>
                <div className="text-[11px] text-[#5B6472]">
                  {t("Contoh terkurasi di halaman ini", "Featured on this preview")}
                </div>
              </div>
              <Link
                href={guardProtectedHref("/career-map", isAuthenticated)}
                className="h-10 px-4 rounded-[8px] bg-[#115E3F] hover:bg-[#0B462E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {!isAuthenticated && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{t("Lihat semua okupasi", "View full catalog")}</span>
              </Link>
            </div>
          </div>

          {/* Inline Expandable Accordion Ledger */}
          {featuredOccupations.length > 0 && (
            <div className="rounded-xl border border-[#E5E8EF] bg-white divide-y divide-[#E5E8EF] overflow-hidden shadow-2xs">
              <div className="hidden md:grid grid-cols-[140px_1.2fr_180px_180px_48px] gap-4 px-6 py-3 bg-[#ECEFF4]/70 text-[11px] font-semibold text-[#5B6472]">
                <span>{t("Kode O*NET", "O*NET Code")}</span>
                <span>{t("Nama Okupasi", "Occupation Title")}</span>
                <span>{t("Kategori Bidang", "Category")}</span>
                <span>{t("Prospek Kompensasi", "Compensation Outlook")}</span>
                <span className="sr-only">Detail</span>
              </div>

              {featuredOccupations.map((occ) => {
                const isExpanded = expandedSlug === occ.slug;
                return (
                  <div key={occ.id} className="bg-white">
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(isExpanded ? null : occ.slug)}
                      aria-expanded={isExpanded}
                      className={`w-full text-left px-5 py-4 md:px-6 grid grid-cols-[1fr_auto] md:grid-cols-[140px_1.2fr_180px_180px_48px] gap-2 md:gap-4 items-center cursor-pointer transition-colors ${
                        isExpanded ? "bg-[#ECF5F0]/70" : "hover:bg-[#F5F7FA]"
                      }`}
                    >
                      <span className="font-mono text-xs text-[#115E3F] font-semibold hidden md:inline">
                        {occ.onetCode || "KBJI"}
                      </span>
                      <div>
                        <span className="text-sm font-semibold text-[#0F172A] block">
                          {occ.title}
                        </span>
                        <span className="md:hidden font-mono text-[11px] text-[#5B6472]">
                          {occ.onetCode || occ.category}
                        </span>
                      </div>
                      <span className="text-xs text-[#4B5565] hidden md:inline truncate">
                        {occ.category}
                      </span>
                      <span className="text-xs font-mono text-[#0F172A] tabular-nums hidden md:inline">
                        {occ.salaryRange || "-"}
                      </span>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-[6px] border ${
                          isExpanded
                            ? "bg-[#C2410C] border-[#C2410C] text-white"
                            : "bg-white border-[#CBD5E1] text-[#0F172A]"
                        }`}
                      >
                        {isExpanded ? <Minus className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="animate-stageSwitch px-5 pb-5 pt-2 md:px-6 bg-[#ECF5F0]/40 border-t border-[#E5E8EF] flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-[6px] bg-[#FEF3C7] border border-[#F59E0B]/40 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                              {occ.category}
                            </span>
                            {occ.salaryRange && (
                              <span className="font-mono text-xs text-[#0E4D34] font-medium">
                                {occ.salaryRange}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#334155] leading-relaxed pt-1">
                            {occ.description}
                          </p>
                        </div>

                        <Link
                          href={guardProtectedHref(`/career-map/${occ.slug}`, isAuthenticated)}
                          className="h-9 shrink-0 px-4 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          {!isAuthenticated && <Lock className="h-3 w-3" aria-hidden="true" />}
                          <span>{t("Lihat detail & kecocokan", "Inspect fit & pathway")}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <CareerExplorerGraph requireAuthForInteraction={!isAuthenticated} />
        </div>
      </section>

      {/* 5. Pinned Rotating Dial Wheel for L1-L4 Career Maturity */}
      <section
        id="maturity"
        ref={dialSectionRef}
        className="relative bg-white lg:h-[260vh] border-b border-[#E5E8EF] scroll-mt-16"
      >
        <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] relative overflow-hidden flex flex-col justify-center">
          <MaturityStepsMotif />

          <div className="relative z-10 max-w-[1320px] mx-auto w-full px-5 sm:px-8 py-14 lg:py-0 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E8EF] pb-5">
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
                  {t("Tahapan Kematangan L1 sampai L4", "Career Maturity Progression L1 to L4")}
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5565]">
                  {t(
                    "Gulir atau pilih tahap di sebelah kiri untuk memutar dial evaluasi bukti progres.",
                    "Scroll or select a milestone on the left to step through deterministic maturity criteria."
                  )}
                </p>
              </div>
              <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5E8EF] px-3 py-1.5 font-mono text-[11px] text-[#334155]">
                Score = (Assess × 20) + (Target × 20) + (IDP% × 0.3) + Evidence
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Step Selector Index */}
              <div className="lg:col-span-4 space-y-1">
                {dialStages.map((stage, idx) => {
                  const active = idx === activeDialIndex;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      onClick={() => setManualDial({ idx, anchorProgress: dialProgress })}
                      className={`w-full text-left px-4 py-2.5 rounded-[8px] flex items-center justify-between gap-3 cursor-pointer border-l-[3px] transition-colors ${
                        active
                          ? "bg-[#ECF5F0] border-l-[#C2410C] text-[#0E4D34] font-semibold"
                          : "border-l-transparent text-[#4B5565] hover:bg-[#F5F7FA] hover:text-[#0F172A]"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm">
                        <span className={`font-mono text-xs ${active ? "text-[#92400E]" : "text-[#5B6472]"}`}>
                          {stage.step}
                        </span>
                        <span>{stage.code}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#5B6472]">{stage.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Center Scroll-Linked Rotating Dial Reticle */}
              <div className="lg:col-span-4 flex justify-center">
                <RotatingDialReticle
                  progress={manualActive ? manualDial.idx / 4 : dialProgress}
                  activeIndex={activeDialIndex}
                  centerValue={activeDial.value}
                  centerLabel={activeDial.code}
                />
              </div>

              {/* Right Active Milestone Readout */}
              <div className="lg:col-span-4">
                <div
                  key={activeDial.step}
                  className="animate-stageSwitch rounded-xl border border-[#E5E8EF] bg-[#F5F7FA] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#115E3F]">
                      {activeDial.step} / 05
                    </span>
                    <span className="rounded-[6px] bg-[#FEF3C7] border border-[#F59E0B]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                      {activeDial.gate}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold text-[#0F172A]">{activeDial.title}</h3>
                    <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                      {activeDial.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E5E8EF]">
                    <Link
                      href={guardProtectedHref("/dashboard", isAuthenticated)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] hover:underline"
                    >
                      {!isAuthenticated && <Lock className="h-3 w-3" aria-hidden="true" />}
                      <span>{t("Lihat progres saya di dashboard", "Check my progress on dashboard")}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
