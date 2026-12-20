"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, Minus, Plus } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import {
  InstitutionArchitecturalMotif,
  MentoringWaveMotif,
} from "@/components/landing/CareerMotifs";

type FaqCategory = "ALL" | "ASSESSMENT" | "PRIVACY";

export function MentoringEcosystemCtaSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();
  const [faqCategory, setFaqCategory] = useState<FaqCategory>("ALL");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const stakeholders = [
    {
      code: "01",
      role: t("Siswa & Mahasiswa", "Students & Undergraduates"),
      desc: t(
        "Mengikuti asesmen minat, menyusun IDP, dan mengumpulkan bukti karya ke Skill Passport.",
        "Complete interest assessments, track IDPs, and submit artifacts to Skill Passports."
      ),
      href: "/register",
      highlight: false,
    },
    {
      code: "02",
      role: t("Guru BK & Dosen", "Counselors & Faculty"),
      desc: t(
        "Memberi tugas bertenggat, ulasan dokumen, dan bimbingan asinkron berbasis progres nyata.",
        "Assign dated milestones, review documents, and provide asynchronous progress advising."
      ),
      href: "/mentoring",
      highlight: false,
    },
    {
      code: "03",
      role: t("Praktisi Industri", "Industry Practitioners"),
      desc: t(
        "Meninjau standar artefak proyek dan memberi masukan kesiapan rekrutmen pada peserta.",
        "Evaluate project quality and give recruitment readiness notes to participating learners."
      ),
      href: "/mentoring",
      highlight: false,
    },
    {
      code: "04",
      role: t("Pusat Karier Kampus", "Campus Career Centers"),
      desc: t(
        "Memantau sebaran kematangan karier L1-L4 dan kesenjangan keahlian lintas angkatan.",
        "Monitor cross-cohort L1-L4 maturity distributions and aggregate institution skill gaps."
      ),
      href: "/institution",
      highlight: true,
    },
  ];

  const faqs = [
    {
      category: "ASSESSMENT" as FaqCategory,
      q: t(
        "Bagaimana cara kerja kenaikan level L1 sampai L4?",
        "How does the L1 to L4 career maturity scoring work?"
      ),
      a: t(
        "Level kematangan dihitung secara deterministik dari bukti progres: penyelesaian asesmen (+20), penetapan target profesi di Map (+20), persentase eksekusi IDP (× 0,3), serta bukti tervalidasi pembimbing (+30 untuk 2+ bukti).",
        "Maturity levels calculate deterministically from recorded progress: completed assessments (+20), target career selection (+20), IDP completion percentage (× 0.3), and advisor-verified artifacts (+30 for 2+ artifacts)."
      ),
    },
    {
      category: "ASSESSMENT" as FaqCategory,
      q: t(
        "Apakah hasil AI Career Mentor mengarang pengalaman pengguna?",
        "Does AI Career Mentor ever invent user achievements?"
      ),
      a: t(
        "Tidak. Layanan AI mengambil konteks privat pengguna (profil pendidikan, skor RIASEC, target karier, IDP, dan portofolio terverifikasi) dan membedakan data tervalidasi dari saran pengembangan.",
        "No. The AI context service retrieves strictly authorized user records (education profile, RIASEC scores, target career, IDP, and verified portfolio) and clearly separates facts from recommendations."
      ),
    },
    {
      category: "PRIVACY" as FaqCategory,
      q: t(
        "Siapa saja yang bisa mengakses berkas Skill Passport dan hasil asesmen?",
        "Who can access my Skill Passport files and assessment records?"
      ),
      a: t(
        "Semua berkas bukti divalidasi tipe MIME dan ukuran, disimpan terisolasi, dan hanya dapat diakses pemilik akun atau pembimbing resmi yang memiliki relasi bimbingan aktif (RBAC).",
        "All uploaded evidence validates MIME types and size limits, resides in private storage, and is strictly gated by account ownership and active RBAC mentoring assignments."
      ),
    },
    {
      category: "PRIVACY" as FaqCategory,
      q: t(
        "Apakah platform ini mendukung sekolah menengah maupun perguruan tinggi?",
        "Does this platform support both secondary schools and universities?"
      ),
      a: t(
        "Ya. Jenjang SMP/MTs masuk tahap Explore, SMA/SMK/MA pada tahap Plan, mahasiswa pada Develop, dan mahasiswa akhir pada Transition dengan indikator perkembangan yang berkesinambungan.",
        "Yes. Junior high aligns with Explore, high school with Plan, undergraduates with Develop, and final-year students with Transition inside one continuous learner record."
      ),
    },
  ];

  const visibleFaqs =
    faqCategory === "ALL" ? faqs : faqs.filter((item) => item.category === faqCategory);

  return (
    <>
      {/* 6. Stakeholder Matrix + Two-Tone Asymmetric Split Panels */}
      <section id="mentoring" className="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <MentoringWaveMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight">
              {t("Ekosistem Bimbingan Terhubung", "Connected Career Advising Ecosystem")}
            </h2>
            <p className="text-sm text-[#334155]">
              {t(
                "AI menganalisis konteks privat secara cepat, lalu pembimbing manusia memvalidasi kualitas karya peserta.",
                "AI grounds reflections in private learner data while human mentors validate artifact quality."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E5E8EF] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#E5E8EF]">
            {stakeholders.map((item) => {
              const target =
                item.href === "/register"
                  ? isAuthenticated
                    ? "/dashboard"
                    : "/register"
                  : guardProtectedHref(item.href, isAuthenticated);
              return (
                <Link
                  key={item.code}
                  href={target}
                  className={`group p-6 flex flex-col justify-between gap-6 transition-colors ${
                    item.highlight
                      ? "bg-[#115E3F] text-white hover:bg-[#0B462E]"
                      : "bg-[#F5F7FA] hover:bg-white text-[#0F172A]"
                  }`}
                >
                  <div className="space-y-3">
                    <span
                      className={`inline-flex rounded-[6px] px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        item.highlight
                          ? "bg-[#FEF3C7] text-[#92400E]"
                          : "bg-white border border-[#E5E8EF] text-[#115E3F]"
                      }`}
                    >
                      {item.code}
                    </span>
                    <h3 className="text-base font-semibold tracking-tight">{item.role}</h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        item.highlight ? "text-[#D1FAE5]" : "text-[#4B5565]"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      item.highlight ? "text-[#FEF3C7]" : "text-[#C2410C]"
                    }`}
                  >
                    {!isAuthenticated && item.href !== "/register" && (
                      <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{t("Akses peran", "Open portal")}</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Two-Tone Split Cards (Light Mineral vs Deep Botanical Pine) */}
          <div id="ecosystem" className="grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden border border-[#E5E8EF] scroll-mt-16">
            <div className="bg-[#F5F7FA] p-8 sm:p-10 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#E5E8EF]">
              <div className="space-y-3">
                <span className="inline-flex rounded-[6px] bg-[#FEF3C7] border border-[#F59E0B]/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                  {t("Siswa & Mahasiswa", "Learners")}
                </span>
                <h3 className="text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
                  {t("AI Career Mentor & IDP", "AI Career Mentor & IDP")}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed max-w-md">
                  {t(
                    "Simulasi wawancara, ulasan CV terarah, dan penyusunan rencana aksi mingguan berdasarkan hasil asesmen RIASEC Anda.",
                    "Structured interview simulations, targeted CV feedback, and weekly action planning grounded in your RIASEC scores."
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                  className="h-10 px-4 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{t("Buka AI Career Mentor", "Open AI Career Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/development-plans", isAuthenticated)}
                  className="text-xs font-semibold text-[#0E4D34] hover:underline"
                >
                  {t("Kelola IDP saya", "Manage my IDP")}
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden bg-[#0B462E] p-8 sm:p-10 text-white flex flex-col justify-between gap-8">
              <InstitutionArchitecturalMotif />
              <div className="relative z-10 space-y-3">
                <span className="inline-flex rounded-[6px] bg-white/15 border border-white/25 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FEF3C7]">
                  RBAC Protected
                </span>
                <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                  {t("Untuk Pembimbing & Institusi", "For Advisors & Institutions")}
                </h3>
                <p className="text-sm text-[#D1FAE5] leading-relaxed max-w-md">
                  {t(
                    "Portal terpadu untuk validasi portofolio, komunikasi bimbingan asinkron, dan analitik sebaran kesiapan lintas angkatan.",
                    "Dedicated portal for portfolio artifact approval, asynchronous advising threads, and cohort readiness analytics."
                  )}
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="h-10 px-4 rounded-[8px] bg-[#FEF3C7] hover:bg-white text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />}
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/institution", isAuthenticated)}
                  className="text-xs font-semibold text-[#FEF3C7] hover:underline"
                >
                  {t("Analitik institusi", "Institution analytics")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Categorized Interactive FAQ Accordion */}
      <section id="faq" className="bg-[#F5F7FA] py-14 sm:py-20 scroll-mt-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
                {t("Pertanyaan Umum", "Frequently Asked Questions")}
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565]">
                {t(
                  "Jawaban ringkas mengenai asesmen, skoring kematangan, AI, dan privasi dokumen.",
                  "Clear answers covering assessments, maturity formulas, AI grounding, and document security."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: t("Semua", "All") },
                  { id: "ASSESSMENT", label: t("Asesmen & L1-L4", "Assessments & L1-L4") },
                  { id: "PRIVACY", label: t("Privasi & RBAC", "Privacy & RBAC") },
                ] as const
              ).map((tab) => {
                const active = faqCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFaqCategory(tab.id);
                      setOpenFaqIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold cursor-pointer ${
                      active
                        ? "bg-[#115E3F] text-white"
                        : "bg-white border border-[#E5E8EF] text-[#334155] hover:border-[#115E3F]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E8EF] bg-white divide-y divide-[#E5E8EF] overflow-hidden">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-5 py-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-[#0F172A]">{item.q}</span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border ${
                        isOpen
                          ? "bg-[#C2410C] border-[#C2410C] text-white"
                          : "bg-white border-[#CBD5E1] text-[#0F172A]"
                      }`}
                    >
                      {isOpen ? <Minus className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="animate-stageSwitch px-5 pb-5 sm:px-6 text-xs sm:text-sm text-[#334155] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
