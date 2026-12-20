"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import type { PublicPlatformStats } from "@/lib/services/public-content.service";

type DossierKey = "L1" | "L2" | "L3" | "L4";

interface DossierPreset {
  key: DossierKey;
  tabLabelId: string;
  tabLabelEn: string;
  studentName: string;
  trackId: string;
  trackEn: string;
  targetRole: string;
  onetCode: string;
  kbjiCode: string;
  maturityLabel: string;
  totalScore: number;
  riasec: Array<{ code: string; name: string; score: number }>;
  signals: Array<{ labelId: string; labelEn: string; value: string; verified?: boolean }>;
  nextStepId: string;
  nextStepEn: string;
}

const DOSSIER_PRESETS: DossierPreset[] = [
  {
    key: "L1",
    tabLabelId: "SMP · L1",
    tabLabelEn: "Junior High · L1",
    studentName: "Raka Pratama",
    trackId: "SMP/MTs · Tahap Explore",
    trackEn: "Junior High · Explore Stage",
    targetRole: "Eksplorasi Desain & Sains Terapan",
    onetCode: "O*NET 17-3029",
    kbjiCode: "KBJI 3119",
    maturityLabel: "L1 EXPLORE",
    totalScore: 24,
    riasec: [
      { code: "I", name: "Investigative", score: 82 },
      { code: "R", name: "Realistic", score: 71 },
      { code: "A", name: "Artistic", score: 54 },
      { code: "C", name: "Conventional", score: 42 },
    ],
    signals: [
      { labelId: "Asesmen RIASEC", labelEn: "RIASEC assessment", value: "+20", verified: true },
      { labelId: "Target profesi", labelEn: "Career target", value: "0" },
      { labelId: "Progres IDP", labelEn: "IDP progress", value: "4%" },
    ],
    nextStepId: "Simpan 2 target profesi di Peta Okupasi untuk membuka L2.",
    nextStepEn: "Save 2 candidate occupations in Career Map to unlock L2.",
  },
  {
    key: "L2",
    tabLabelId: "SMA/SMK · L2",
    tabLabelEn: "High School · L2",
    studentName: "Dina Safitri",
    trackId: "SMA/SMK/MA · Tahap Plan",
    trackEn: "High School · Plan Stage",
    targetRole: "Analis Sistem Junior",
    onetCode: "O*NET 15-1211",
    kbjiCode: "KBJI 2511",
    maturityLabel: "L2 PLAN",
    totalScore: 52,
    riasec: [
      { code: "I", name: "Investigative", score: 86 },
      { code: "C", name: "Conventional", score: 74 },
      { code: "E", name: "Enterprising", score: 62 },
      { code: "R", name: "Realistic", score: 49 },
    ],
    signals: [
      { labelId: "Asesmen RIASEC", labelEn: "RIASEC assessment", value: "+20", verified: true },
      { labelId: "Target profesi", labelEn: "Career target", value: "+20", verified: true },
      { labelId: "Progres IDP", labelEn: "IDP progress", value: "12%" },
    ],
    nextStepId: "Selesaikan prasyarat jurusan IPA/Informatika dan tugas guru BK.",
    nextStepEn: "Complete academic major prerequisites and counselor milestone.",
  },
  {
    key: "L3",
    tabLabelId: "Mahasiswa · L3",
    tabLabelEn: "University · L3",
    studentName: "Nadia Kusuma",
    trackId: "Mahasiswa Smt 6 · Tahap Develop",
    trackEn: "Undergraduate · Develop Stage",
    targetRole: "Data Engineer",
    onetCode: "O*NET 15-2051.01",
    kbjiCode: "KBJI 2521",
    maturityLabel: "L3 DEVELOP",
    totalScore: 74,
    riasec: [
      { code: "I", name: "Investigative", score: 89 },
      { code: "R", name: "Realistic", score: 76 },
      { code: "C", name: "Conventional", score: 68 },
      { code: "E", name: "Enterprising", score: 52 },
    ],
    signals: [
      { labelId: "Asesmen + Target", labelEn: "Assessment + Target", value: "+40", verified: true },
      { labelId: "Eksekusi IDP (68%)", labelEn: "IDP execution (68%)", value: "+20", verified: true },
      { labelId: "Skill Passport", labelEn: "Skill Passport", value: "1 bukti", verified: true },
    ],
    nextStepId: "Unggah 1 artefak ETL Pipeline lagi agar divalidasi dosen pembimbing.",
    nextStepEn: "Submit 1 additional ETL pipeline artifact for faculty verification.",
  },
  {
    key: "L4",
    tabLabelId: "Tingkat Akhir · L4",
    tabLabelEn: "Final Year · L4",
    studentName: "Bagas Mahendra",
    trackId: "Mahasiswa Akhir · Siap Transisi",
    trackEn: "Final Year · Ready Stage",
    targetRole: "Software Developer",
    onetCode: "O*NET 15-1252.00",
    kbjiCode: "KBJI 2512",
    maturityLabel: "L4 READY",
    totalScore: 91,
    riasec: [
      { code: "I", name: "Investigative", score: 91 },
      { code: "R", name: "Realistic", score: 82 },
      { code: "C", name: "Conventional", score: 73 },
      { code: "E", name: "Enterprising", score: 61 },
    ],
    signals: [
      { labelId: "Asesmen + Target", labelEn: "Assessment + Target", value: "+40", verified: true },
      { labelId: "IDP tuntas (88%)", labelEn: "IDP completed (88%)", value: "+26", verified: true },
      { labelId: "Skill Passport", labelEn: "Skill Passport", value: "+30 (2 bukti)", verified: true },
    ],
    nextStepId: "Siap mengikuti peluang magang dan rekrutmen dengan kecocokan 89% di MATCH.",
    nextStepEn: "Eligible for 89% matched internships and graduate roles in MATCH.",
  },
];

export function HeroAndAboutSection({
  stats,
  isAuthenticated = false,
}: {
  stats: PublicPlatformStats;
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const [selectedKey, setSelectedKey] = useState<DossierKey>("L3");
  const activeDossier = DOSSIER_PRESETS.find((d) => d.key === selectedKey) ?? DOSSIER_PRESETS[2];

  const platformMetrics = [
    {
      value: `${stats.occupationsCount}+`,
      label: t("Okupasi terstandar O*NET dan KBJI", "Standardized O*NET and KBJI occupations"),
    },
    {
      value: `${stats.competenciesCount}+`,
      label: t("Standar unit kompetensi industri", "Industry competency units"),
    },
    {
      value: `${stats.assessmentsCount}+`,
      label: t("Instrumen asesmen psikometri", "Psychometric assessment suites"),
    },
    {
      value: `${stats.opportunitiesCount}+`,
      label: t("Peluang magang, beasiswa, dan kerja", "Active internships and scholarships"),
    },
  ];

  const principles = [
    {
      title: t("Rekam jejak lintas jenjang", "Continuous cross-stage record"),
      desc: t(
        "Profil siswa SMP/MTs, SMA/SMK/MA, mahasiswa, hingga tingkat akhir tersambung tanpa mengulang dari nol.",
        "Student progress from junior high through final-year university stays unified in a single longitudinal record."
      ),
    },
    {
      title: t("Skoring deterministik yang bisa diaudit", "Auditable deterministic scoring"),
      desc: t(
        "Kesesuaian karier dihitung dari kemiripan vektor RIASEC (40%), kecakapan (30%), akademik (20%), dan bukti pengalaman (10%).",
        "Career fit weights RIASEC similarity (40%), skill coverage (30%), academic fit (20%), and evidence (10%)."
      ),
    },
    {
      title: t("Kematangan karier berbasis bukti", "Evidence-driven career maturity"),
      desc: t(
        "Kenaikan L1 sampai L4 hanya terbuka saat asesmen, rencana IDP, dan portofolio di Skill Passport benar-benar diselesaikan.",
        "Levels L1 through L4 advance strictly from completed assessments, IDP progress, and verified artifacts."
      ),
    },
    {
      title: t("Validasi akhir oleh pembimbing", "Verified by human advisors"),
      desc: t(
        "AI memberi refleksi cepat berbasis profil privat, sementara guru BK, dosen, dan praktisi mengesahkan bukti karya.",
        "AI summarizes private profile context while counselors, lecturers, and industry mentors verify submitted evidence."
      ),
    },
  ];

  return (
    <>
      <section id="home" className="bg-white scroll-mt-16 border-b border-[#E5E8EF]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <h1 className="text-3xl sm:text-[2.75rem] lg:text-[3.125rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#111827]">
                {t(
                  "Petakan minat menjadi bukti kompetensi siap kerja",
                  "Turn study interests into verifiable work readiness"
                )}
              </h1>

              <p className="text-base text-[#4B5565] leading-[1.6] max-w-[34rem]">
                {t(
                  "Satu alur bimbingan karier berbasis data untuk pelajar dan mahasiswa: asesmen Holland RIASEC, katalog profesi O*NET dan KBJI, rencana IDP, Skill Passport, serta tinjauan mentor.",
                  "One structured guidance workspace connecting Holland RIASEC assessments, O*NET and KBJI occupations, IDP execution, Skill Passports, and human mentor validation."
                )}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="h-11 px-5 rounded-[8px] bg-[#115E3F] hover:bg-[#0D4A31] text-white text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <span>{t("Buka dashboard saya", "Open my dashboard")}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/assessments"
                      className="text-sm font-medium text-[#4B5565] hover:text-[#111827] py-2"
                    >
                      {t("Lihat asesmen", "Browse assessments")}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="h-11 px-5 rounded-[8px] bg-[#115E3F] hover:bg-[#0D4A31] text-white text-sm font-semibold inline-flex items-center"
                    >
                      {t("Buat akun gratis", "Create free account")}
                    </Link>
                    <Link
                      href={guardProtectedHref("/assessments", isAuthenticated)}
                      className="text-sm font-medium text-[#4B5565] hover:text-[#111827] py-2 inline-flex items-center gap-1.5"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#5B6472]" strokeWidth={1.5} aria-hidden="true" />
                      <span>{t("Masuk untuk asesmen", "Sign in for assessments")}</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#F5F7FA] border border-[#E5E8EF] p-3 sm:p-4">
                <div className="rounded-xl bg-white border border-[#E5E8EF] shadow-[0_8px_24px_rgba(0,0,0,0.05)] overflow-hidden">
                  <div className="border-b border-[#E5E8EF] bg-[#ECEFF4]/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#4B5565]">
                      {t("Pratinjau Dossier Kematangan Karier", "Career Maturity Dossier Preview")}
                    </span>
                    <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label={t("Simulasi tahap jenjang", "Stage preview presets")}>
                      {DOSSIER_PRESETS.map((preset) => {
                        const active = preset.key === selectedKey;
                        return (
                          <button
                            key={preset.key}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setSelectedKey(preset.key)}
                            className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium cursor-pointer ${
                              active
                                ? "bg-white text-[#0E4D34] border border-[#A7F3D0] shadow-2xs"
                                : "text-[#4B5565] hover:text-[#111827]"
                            }`}
                          >
                            {t(preset.tabLabelId, preset.tabLabelEn)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div key={activeDossier.key} className="animate-stageSwitch p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E5E8EF]">
                      <div className="space-y-1">
                        <div className="text-xs text-[#5B6472]">
                          {t(activeDossier.trackId, activeDossier.trackEn)}
                        </div>
                        <div className="text-base font-semibold text-[#111827]">
                          {activeDossier.studentName}
                        </div>
                        <div className="text-xs text-[#4B5565]">
                          {activeDossier.targetRole}
                          <span className="ml-2 font-mono text-[11px] text-[#5B6472]">
                            {activeDossier.onetCode} / {activeDossier.kbjiCode}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:text-right shrink-0">
                        <div>
                          <div className="text-[11px] text-[#5B6472]">
                            {t("Skor kematangan", "Maturity score")}
                          </div>
                          <div className="text-xl font-semibold text-[#111827] tabular-nums">
                            {activeDossier.totalScore}/100
                          </div>
                        </div>
                        <span className="rounded-[6px] bg-[#ECF5F0] border border-[#A7F3D0] px-2.5 py-1 font-mono text-[11px] font-medium text-[#0E4D34]">
                          {activeDossier.maturityLabel}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                      <div className="md:col-span-7 space-y-2.5">
                        <div className="text-xs font-medium text-[#4B5565]">
                          {t("Profil minat Holland RIASEC", "Holland RIASEC interest profile")}
                        </div>
                        <div className="space-y-2">
                          {activeDossier.riasec.map((item, idx) => (
                            <div key={item.code} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-[#111827]">
                                  <span className="font-mono text-[11px] text-[#5B6472] mr-1.5">{item.code}</span>
                                  {item.name}
                                </span>
                                <span className="font-mono text-xs text-[#4B5565] tabular-nums">{item.score}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#ECEFF4] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${idx === 0 ? "bg-[#115E3F]" : "bg-[#94A3B8]"}`}
                                  style={{ width: `${item.score}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="md:col-span-5 space-y-2.5">
                        <div className="text-xs font-medium text-[#4B5565]">
                          {t("Komponen penilaian", "Score components")}
                        </div>
                        <div className="divide-y divide-[#E5E8EF] rounded-[10px] border border-[#E5E8EF] bg-[#F5F7FA]">
                          {activeDossier.signals.map((sig) => (
                            <div key={sig.labelId} className="px-3 py-2 flex items-center justify-between text-xs">
                              <span className="text-[#4B5565]">{t(sig.labelId, sig.labelEn)}</span>
                              <span
                                className={`font-mono font-medium tabular-nums inline-flex items-center gap-1 ${
                                  sig.verified ? "text-[#0E4D34]" : "text-[#5B6472]"
                                }`}
                              >
                                {sig.verified && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                                {sig.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[8px] bg-[#ECF5F0] border border-[#A7F3D0]/70 px-3.5 py-2.5 text-xs text-[#0E4D34] flex items-center justify-between gap-2">
                      <span>{t(activeDossier.nextStepId, activeDossier.nextStepEn)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#F5F7FA] border-t border-[#E5E8EF]">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E8EF]">
              {platformMetrics.map((metric) => (
                <div key={metric.label} className="py-5 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                  <div className="text-2xl sm:text-[1.75rem] font-medium text-[#111827] tabular-nums">
                    {metric.value}
                  </div>
                  <div className="text-xs text-[#4B5565] mt-1">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="bg-white py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight leading-snug">
                {t(
                  "Kematangan karier diukur dari bukti, bukan usia semata",
                  "Readiness measured from completed work, not age"
                )}
              </h2>
              <p className="text-sm text-[#4B5565] leading-relaxed">
                {t(
                  "Setiap asesmen, rencana aksi IDP, dan portofolio tersimpan pada profil tunggal sehingga perpindahan dari bangku sekolah ke kuliah dan dunia kerja tetap terjaga.",
                  "Assessments, IDP milestones, and verified portfolios live in one record so transition across school and university stays coherent."
                )}
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {principles.map((item) => (
                <div key={item.title} className="border-t border-[#E5E8EF] pt-4 space-y-1.5">
                  <h3 className="text-sm font-semibold text-[#111827]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
