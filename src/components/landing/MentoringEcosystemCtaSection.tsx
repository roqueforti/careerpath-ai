"use client";

import React from "react";
import Link from "next/link";
import { Bot, CheckCircle2, FileCheck, Lock, MessageSquare, UserCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import {
  ClosingElevationMotif,
  InstitutionArchitecturalMotif,
} from "@/components/landing/CareerMotifs";

export function MentoringEcosystemCtaSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();

  const mentoringItems = [
    {
      icon: Bot,
      title: "AI Career Mentor",
      desc: t(
        "Membaca profil jenjang, skor RIASEC, serta rencana IDP Anda untuk memberi refleksi karier kontekstual.",
        "Reads your education stage, RIASEC profile, and IDP actions to deliver profile-grounded advice."
      ),
    },
    {
      icon: UserCheck,
      title: "Human Mentor",
      desc: t(
        "Guru BK, dosen pembimbing, dan praktisi alumni memegang validasi keputusan serta kelayakan portofolio.",
        "School counselors, faculty advisors, and industry practitioners hold final review and validation."
      ),
    },
    {
      icon: MessageSquare,
      title: t("Interaksi Asinkron", "Asynchronous Workflow"),
      desc: t(
        "Utas diskusi topik, tugas berbatas tenggat, dan umpan balik tertulis berjalan rapi tanpa jadwal sinkron wajib.",
        "Topic threads, due-dated mentoring tasks, and written reviews without scheduling bottlenecks."
      ),
    },
    {
      icon: FileCheck,
      title: t("Luaran Nyata", "Concrete Outputs"),
      desc: t(
        "Menghasilkan analisis gap, rencana IDP terukur, dan Digital Skill Passport yang siap digunakan di MATCH.",
        "Produces concrete skill-gap maps, tracked IDPs, and Skill Passports consumed by MATCH."
      ),
    },
  ];

  const stakeholders = [
    {
      role: t("Siswa & Mahasiswa", "Students"),
      desc: t(
        "Pelajar SMP/MTs, SMA/SMK/MA, hingga mahasiswa akhir membangun arah studi dan bukti keterampilan terukur.",
        "Secondary and university learners building evidence-based study choices and skill records."
      ),
      href: "/register",
      linkText: t("Daftar Peserta", "Register as Student"),
    },
    {
      role: t("Sekolah & Perguruan Tinggi", "Schools & Universities"),
      desc: t(
        "Memantau distribusi kematangan L1-L4 lintas angkatan serta peta kesenjangan kompetensi institusi.",
        "Monitor cross-cohort L1-L4 readiness distributions and institution-wide competency gaps."
      ),
      href: "/institution",
      linkText: t("Portal Institusi", "Institution Portal"),
    },
    {
      role: t("Guru BK & Dosen", "Teachers & Lecturers"),
      desc: t(
        "Memberi umpan balik terstruktur, menetapkan penugasan bimbingan, dan mengevaluasi progres IDP.",
        "Deliver structured feedback, assign mentoring tasks, and evaluate student IDP completion."
      ),
      href: "/mentoring",
      linkText: t("Ruang Bimbingan", "Mentoring Desk"),
    },
    {
      role: t("Alumni & Praktisi Industri", "Alumni & Industry Mentors"),
      desc: t(
        "Berbagi perspektif lapangan dan memeriksa kesiapan artefak karya di Skill Passport peserta.",
        "Share industry insight and validate portfolio evidence inside student Skill Passports."
      ),
      href: "/mentoring",
      linkText: t("Dampingi Talenta", "Mentor Talents"),
    },
    {
      role: t("Mitra Industri & Rekrutmen", "Industry & HR Partners"),
      desc: t(
        "Menghubungkan peluang magang, beasiswa, dan kerja dengan kandidat membawa bukti terverifikasi.",
        "Connect internships, scholarships, and roles to candidates carrying verified skill proof."
      ),
      href: "/opportunities",
      linkText: t("Katalog Peluang", "Explore Opportunities"),
    },
  ];

  return (
    <>
      <section id="ai-mentoring" className="bg-white border-b border-[#E2E8F0] py-14 sm:py-18 scroll-mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-4xl font-bold text-[#0F172A] tracking-tight leading-tight">
                  {t(
                    "Refleksi AI setiap saat, validasi akhir di tangan mentor manusia.",
                    "Context-aware AI guidance, validated by human mentors."
                  )}
                </h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {t(
                    "Asisten AI membaca profil belajar Anda secara privat, lalu meneruskan tindak lanjutnya kepada pembimbing resmi untuk ulasan tugas dan portofolio.",
                    "The AI mentor reads your profile privately and hands off substantive milestones to authorized human advisors."
                  )}
                </p>
              </div>

              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {mentoringItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="py-3.5 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-1.5 sm:gap-4 items-start">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EFF6FF] text-[#1E40AF]">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] bg-[#1D4ED8] hover:bg-[#1E40AF] px-6 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <span>{t("Buka AI Career Mentor", "Open AI Career Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] border border-[#BFDBFE] bg-white hover:bg-[#F8FAFC] px-6 py-2.5 text-xs font-bold text-[#0F172A] transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" />}
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E40AF]">
                    {t("Alur Handoff AI ke Mentor", "AI-to-Mentor Review Loop")}
                  </span>
                  <span className="rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-[11px] font-bold text-[#047857]">
                    RBAC Guarded
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#1D4ED8]">
                      <span>01 · AI Context Retrieval</span>
                      <span className="text-[#475569]">RIASEC + O*NET + IDP</span>
                    </div>
                    <p className="text-xs text-[#0F172A] leading-relaxed">
                      {t(
                        "\"Berdasarkan profil Investigative dan target Analis Data, prioritaskan artefak SQL query pada IDP minggu ini.\"",
                        "\"Based on your Investigative profile and Data Analyst target, prioritize SQL query artifacts in this week's IDP.\""
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#047857]">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>02 · Mentor Verification (Human-in-the-Loop)</span>
                      </span>
                      <span>{t("Terotorisasi", "Authorized")}</span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {t(
                        "Dosen & praktisi memeriksa bukti proyek di Skill Passport sebelum skor kesiapan diperbarui ke MATCH.",
                        "Advisors and practitioners review Skill Passport artifacts before readiness scores flow to MATCH."
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ecosystem" className="bg-[#F8FAFC] py-14 sm:py-18 scroll-mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="relative overflow-hidden rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <InstitutionArchitecturalMotif />
            <div className="relative z-10 max-w-2xl space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
                {t(
                  "Portal Analitik untuk Sekolah, Madrasah & Perguruan Tinggi",
                  "Analytics Portal for Schools & University Career Centers"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {t(
                  "Pantau distribusi kematangan L1-L4 lintas angkatan, progres IDP, serta penugasan pembimbing BK dan dosen dalam satu tempat.",
                  "Track cross-cohort L1-L4 readiness, IDP progress, and counselor or faculty assignments in one portal."
                )}
              </p>
            </div>
            <Link
              href={guardProtectedHref("/institution", isAuthenticated)}
              className="relative z-10 shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] px-6 py-2.5 text-xs font-bold text-[#1E40AF] transition-colors"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#C2410C]" />}
              <span>{t("Buka Portal Institusi", "Open Institution Portal")}</span>
            </Link>
          </div>

          {/* Open Architectural Directory (No Skinny Columns, No Orphan Gaps) */}
          <div className="space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              {t("Peran dalam Ekosistem CareerPath", "Stakeholder Roles in CareerPath")}
            </h3>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
              {stakeholders.map((item) => {
                const target =
                  item.href === "/register"
                    ? isAuthenticated
                      ? "/dashboard"
                      : "/register"
                    : guardProtectedHref(item.href, isAuthenticated);
                return (
                  <div
                    key={item.role}
                    className="p-5 sm:px-6 grid grid-cols-1 md:grid-cols-[240px_1fr_auto] gap-2 md:gap-6 items-start md:items-center"
                  >
                    <div className="text-sm sm:text-base font-bold text-[#0F172A]">{item.role}</div>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                    <Link
                      href={target}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E40AF] hover:underline whitespace-nowrap pt-1 md:pt-0"
                    >
                      {!isAuthenticated && item.href !== "/register" && (
                        <Lock className="h-3 w-3 shrink-0 text-[#C2410C]" />
                      )}
                      <span>
                        {item.href === "/register" && isAuthenticated
                          ? t("Buka Dashboard", "Open Dashboard")
                          : item.linkText}
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl ruangguru-hero-bg p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <ClosingElevationMotif />
            <div className="relative z-10 max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {t("Mulai petakan arah kariermu hari ini", "Start mapping your career pathway today")}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                {t(
                  "Buat akun untuk menyelesaikan asesmen RIASEC, menelusuri standar O*NET & KBJI, menyusun IDP, dan membangun Skill Passport.",
                  "Create an account to finish RIASEC testing, explore O*NET & KBJI pathways, manage your IDP, and build your Skill Passport."
                )}
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 shrink-0">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                >
                  {t("Lanjut ke Dashboard", "Go to Dashboard")}
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                  >
                    {t("Daftar Gratis", "Register Free")}
                  </Link>
                  <Link
                    href="/login"
                    className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white text-[#1E40AF] hover:bg-[#F8FAFC] font-bold text-sm transition-colors inline-flex items-center justify-center"
                  >
                    {t("Masuk Akun", "Sign In")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
