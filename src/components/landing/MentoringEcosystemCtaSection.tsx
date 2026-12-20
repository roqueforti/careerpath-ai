"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Bot, FileCheck, Lock, MessageSquare, UserCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import {
  BannerGeometricMotif,
  OpenCanvasContourMotif,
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
      <section id="ai-mentoring" className="relative overflow-hidden bg-white border-b border-[#D8E4EE] py-14 sm:py-18 scroll-mt-16">
        <OpenCanvasContourMotif variant="teal" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-4xl font-bold text-[#182230] tracking-tight leading-tight">
                  {t(
                    "Refleksi AI setiap saat, validasi akhir di tangan mentor manusia.",
                    "Context-aware AI guidance, validated by human mentors."
                  )}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5568] leading-relaxed">
                  {t(
                    "Asisten AI membaca profil belajar Anda secara privat, lalu meneruskan tindak lanjutnya kepada pembimbing resmi untuk ulasan tugas dan portofolio.",
                    "The AI mentor reads your profile privately and hands off substantive milestones to authorized human advisors."
                  )}
                </p>
              </div>

              <div className="divide-y divide-[#D8E4EE] border-y border-[#D8E4EE]">
                {mentoringItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="py-3.5 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-1.5 sm:gap-4 items-start">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#182230]">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E8F6FA] text-[#085A6E]">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] bg-[#0C7790] hover:bg-[#096176] px-6 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <span>{t("Buka AI Career Mentor", "Open AI Career Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] border border-[#C4D7E5] bg-white hover:bg-[#F5F9FC] px-6 py-2.5 text-xs font-bold text-[#182230] transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#0C7790]" />}
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative p-3 rounded-2xl bg-[#F5F9FC] border border-[#D8E4EE]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#E8F6FA]">
                  <Image
                    src="/collaborative_mentoring_sofa.jpg"
                    alt={t(
                      "Sesi konsultasi karier antara pembimbing dan mahasiswa",
                      "Career mentoring discussion between advisor and student"
                    )}
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] font-bold text-[#085A6E]">
                  <span>{t("Kolaborasi Mentor Manusia & AI", "Human Mentor & AI Collaboration")}</span>
                  <span className="rounded-md bg-[#E8F6FA] px-2 py-0.5 text-[#085A6E]">RBAC Guarded</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ecosystem" className="relative overflow-hidden bg-[#F5F9FC] motif-editorial-stripes py-14 sm:py-18 scroll-mt-16">
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="relative overflow-hidden rounded-2xl bg-[#E8F6FA] border border-[#B8E1ED] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-48 overflow-hidden select-none" aria-hidden="true">
              <svg className="h-full w-full text-[#0C7790]" viewBox="0 0 200 160" fill="none">
                <circle cx="170" cy="30" r="90" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
                <circle cx="170" cy="30" r="56" stroke="#C94D00" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="5 5" />
              </svg>
            </div>
            <div className="relative z-10 max-w-2xl space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#182230] tracking-tight">
                {t(
                  "Portal Analitik untuk Sekolah, Madrasah & Perguruan Tinggi",
                  "Analytics Portal for Schools & University Career Centers"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#354052] leading-relaxed">
                {t(
                  "Pantau distribusi kematangan L1-L4 lintas angkatan, progres IDP, serta penugasan pembimbing BK dan dosen dalam satu tempat.",
                  "Track cross-cohort L1-L4 readiness, IDP progress, and counselor or faculty assignments in one portal."
                )}
              </p>
            </div>
            <Link
              href={guardProtectedHref("/institution", isAuthenticated)}
              className="relative z-10 shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#FFF5EB] border border-[#B8E1ED] px-6 py-2.5 text-xs font-bold text-[#085A6E] transition-colors"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#C94D00]" />}
              <span>{t("Buka Portal Institusi", "Open Institution Portal")}</span>
            </Link>
          </div>

          {/* Open Architectural Directory (No Skinny Columns, No Orphan Gaps) */}
          <div className="space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold text-[#182230] tracking-tight">
              {t("Peran dalam Ekosistem CareerPath", "Stakeholder Roles in CareerPath")}
            </h3>
            <div className="rounded-2xl border border-[#D8E4EE] bg-white divide-y divide-[#D8E4EE]">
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
                    <div className="text-sm sm:text-base font-bold text-[#182230]">{item.role}</div>
                    <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">{item.desc}</p>
                    <Link
                      href={target}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#085A6E] hover:underline whitespace-nowrap pt-1 md:pt-0"
                    >
                      {!isAuthenticated && item.href !== "/register" && (
                        <Lock className="h-3 w-3 shrink-0 text-[#C94D00]" />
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
            <BannerGeometricMotif />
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
                  className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C94D00] hover:bg-[#AE4200] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                >
                  {t("Lanjut ke Dashboard", "Go to Dashboard")}
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#C94D00] hover:bg-[#AE4200] text-white font-bold text-sm transition-colors inline-flex items-center justify-center"
                  >
                    {t("Daftar Gratis", "Register Free")}
                  </Link>
                  <Link
                    href="/login"
                    className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white text-[#085A6E] hover:bg-[#F5F9FC] font-bold text-sm transition-colors inline-flex items-center justify-center"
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
