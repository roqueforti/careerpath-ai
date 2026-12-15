"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Users,
  Clock,
  FileCheck,
  ArrowRight,
  Building2,
  GraduationCap,
  Briefcase,
  Award,
  MessageSquare,
  LogIn,
  Lock,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";

export function MentoringEcosystemCtaSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();

  const mentoringPillars = [
    {
      icon: Sparkles,
      title: "AI Career Mentor",
      desc: t(
        "Asisten AI yang membaca profil jenjang, hasil asesmen RIASEC, serta aktivitas IDP Anda untuk memberi refleksi karier yang relevan.",
        "Context-aware AI advisor grounded in your education level, RIASEC outcomes, and active IDP goals."
      ),
      href: "/ai-mentor",
      cta: t("Buka AI Mentor", "Open AI Mentor"),
    },
    {
      icon: Users,
      title: "Human Mentor",
      desc: t(
        "Guru BK, dosen pembimbing, dan praktisi alumni mendampingi pengambilan keputusan strategis serta memvalidasi kualitas kompetensi.",
        "School counselors, academic advisors, and industry practitioners guide decisions and validate competency quality."
      ),
      href: "/mentoring",
      cta: t("Portal Mentor", "Mentor Portal"),
    },
    {
      icon: Clock,
      title: "Asynchronous Interaction",
      desc: t(
        "Interaksi terstruktur melalui utas diskusi topik, penugasan berbatas waktu, dan catatan ulasan tanpa bergantung jadwal sinkron.",
        "Structured discussion threads, due-dated mentoring tasks, and written feedback loops without scheduling bottlenecks."
      ),
      href: "/mentoring",
      cta: t("Alur Diskusi & Tugas", "Explore Async Workflow"),
    },
    {
      icon: FileCheck,
      title: "Personal Outputs",
      desc: t(
        "Menghasilkan luaran konkret: rekomendasi karier beralasan, analisis skill gap, rencana aksi IDP, hingga Digital Skill Passport.",
        "Produces tangible outputs: career fit rationales, skill gap maps, IDP roadmaps, and a verified Skill Passport."
      ),
      href: "/portfolio",
      cta: t("Lihat Output Personal", "View Personal Outputs"),
    },
  ];

  const stakeholders = [
    {
      icon: GraduationCap,
      role: t("Students (Siswa & Mahasiswa)", "Students"),
      desc: t(
        "Pelajar SMP/MTs, SMA/SMK/MA, mahasiswa, hingga tingkat akhir yang membangun arah studi dan kesiapan karier berbasis bukti.",
        "Junior/senior secondary and university students building evidence-based study and career readiness."
      ),
      href: "/register",
      linkText: t("Daftar sebagai Peserta", "Register as Student"),
    },
    {
      icon: Building2,
      role: t("Schools and Universities", "Schools and Universities"),
      desc: t(
        "Sekolah, madrasah, dan perguruan tinggi/CDC memantau distribusi kematangan karier serta kesenjangan kompetensi secara agregat.",
        "Schools and university career centers monitoring aggregate student career maturity and systemic skill gaps."
      ),
      href: "/institution",
      linkText: t("Portal Analitik Institusi", "Institution Portal"),
    },
    {
      icon: Users,
      role: t("Teachers and Lecturers", "Teachers and Lecturers"),
      desc: t(
        "Guru BK dan dosen pembimbing memberikan umpan balik terarah, menetapkan tugas bimbingan, dan mengevaluasi IDP mahasiswa.",
        "Guidance teachers and academic lecturers delivering structured feedback, mentoring tasks, and IDP oversight."
      ),
      href: "/mentoring",
      linkText: t("Masuk Ruang Bimbingan", "Open Mentoring Workspace"),
    },
    {
      icon: Award,
      role: t("Alumni and Mentors", "Alumni and Mentors"),
      desc: t(
        "Praktisi berpengalaman dan alumni berbagi perspektif industri nyata serta meninjau kelayakan artefak portofolio peserta.",
        "Experienced alumni and industry mentors sharing real-world insights and reviewing student portfolio evidence."
      ),
      href: "/mentoring",
      linkText: t("Dampingi Talenta", "Mentor Talents"),
    },
    {
      icon: Briefcase,
      role: t("Industry and HR", "Industry and HR"),
      desc: t(
        "Perusahaan mitra dan tim rekrutmen terhubung dengan talenta yang membawa bukti kompetensi terverifikasi pada modul MATCH.",
        "Hiring partners and HR teams connecting with candidates carrying verified skill proof through MATCH."
      ),
      href: "/opportunities",
      linkText: t("Jelajahi Katalog Peluang", "Explore Opportunities"),
    },
  ];

  return (
    <>
      {/* QWYSE HIGHER ED / INSTITUTION BANNER IN RUANGGURU AQUA (#DDF0F5) */}
      <section className="bg-[#F2F5FA] pb-14 sm:pb-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[20px] bg-[#DDF0F5] border border-[#B0D8F9] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F7680]">
                {t("CareerPath untuk Sekolah & Kampus", "CareerPath for Institutions")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#24262D] tracking-tight">
                {t(
                  "Pantau Kematangan Karier Lintas Angkatan dalam Satu Portal",
                  "Track Cross-Cohort Career Readiness in One Institutional Portal"
                )}
              </h2>
              <p className="text-sm text-[#2C313A] leading-relaxed">
                {t(
                  "Akses analitik agregat distribusi L1-L4, progres IDP, pemetaan kesenjangan keahlian mahasiswa, serta penugasan pembimbing BK dan dosen.",
                  "Access aggregate L1-L4 maturity distributions, IDP completion tracking, competency gap insights, and advisor assignments."
                )}
              </p>
            </div>
            <Link
              href={guardProtectedHref("/institution", isAuthenticated)}
              className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F6F7F9] border border-[#CFD3DB] px-6 py-3 text-xs font-bold text-[#24262D] transition-colors"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#0F7680]" />}
              <span>{t("Buka Portal Institusi", "Open Institution Portal")}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#0F7680]" />
            </Link>
          </div>
        </div>
      </section>

      {/* AI-ASSISTED + HUMAN MENTORING SHOWCASE */}
      <section id="ai-mentoring" className="bg-white border-y border-[#E4E7EC] py-14 sm:py-20 scroll-mt-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E0EEFA] border border-[#B0D8F9] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>AI-Assisted Career Mentoring</span>
              </span>

              <h2 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
                {t(
                  "Sinergi AI Career Mentor dan Pendampingan Mentor Manusia",
                  "Synergy Between AI Career Mentor and Human Mentorship"
                )}
              </h2>

              <p className="text-sm sm:text-base text-[#5E677B] leading-relaxed">
                {t(
                  "AI memperluas refleksi karier secara asinkron sesuai data profil pengguna, lalu meneruskannya ke guru BK, dosen, atau praktisi industri untuk diskusi mendalam dan validasi karya nyata.",
                  "AI scales timely, context-aware career reflection asynchronously while empowering educators and industry mentors to lead nuanced guidance and evidence validation."
                )}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <Sparkles className="h-4 w-4" />
                  <span>{t("Mulai Konsultasi AI Mentor", "Consult AI Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] border border-[#CFD3DB] bg-white hover:bg-[#F2F5FA] px-5 py-2.5 text-xs font-bold text-[#24262D] transition-colors"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#0F7680]" />}
                  <Users className="h-4 w-4 text-[#0F7680]" />
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="qwyse-flat-card p-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px]">
                  <Image
                    src="/collaborative_mentoring_sofa.jpg"
                    alt={t(
                      "Sesi bimbingan karier kolaboratif antara mentor dan mahasiswa",
                      "Collaborative career mentoring session between mentor and student"
                    )}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mentoringPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#E4E7EC] bg-[#F6F7F9] p-5 flex flex-col justify-between gap-4 hover:border-[#0F7680] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F7680] text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-[#24262D]">{pillar.title}</h3>
                    <p className="text-xs text-[#5E677B] leading-relaxed">{pillar.desc}</p>
                  </div>

                  <Link
                    href={guardProtectedHref(pillar.href, isAuthenticated)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7680] hover:underline"
                  >
                    {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                    <span>{pillar.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MULTI-STAKEHOLDER ECOSYSTEM (#F6F7F9) */}
      <section id="ecosystem" className="bg-[#F6F7F9] py-14 sm:py-20 scroll-mt-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#CFD3DB] px-3.5 py-1 text-xs font-bold text-[#0F7680]">
              <Building2 className="h-3.5 w-3.5" />
              <span>{t("Ekosistem Pemangku Kepentingan", "Multi-Stakeholder Ecosystem")}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#24262D] tracking-tight">
              {t("Satu Ekosistem Pendidikan & Dunia Kerja", "Built for Education & Career Ecosystems")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {stakeholders.map((item) => {
              const Icon = item.icon;
              const target =
                item.href === "/register"
                  ? isAuthenticated
                    ? "/dashboard"
                    : "/register"
                  : guardProtectedHref(item.href, isAuthenticated);
              return (
                <div
                  key={item.role}
                  className="rounded-2xl border border-[#E4E7EC] bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#0F7680] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E0EEFA] text-[#0F7680]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-[#24262D]">{item.role}</h3>
                    <p className="text-xs text-[#5E677B] leading-relaxed">{item.desc}</p>
                  </div>

                  <Link
                    href={target}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7680] hover:underline"
                  >
                    {!isAuthenticated && item.href !== "/register" && (
                      <Lock className="h-3 w-3 shrink-0" />
                    )}
                    <span>
                      {item.href === "/register" && isAuthenticated
                        ? t("Buka Dashboard Peserta", "Open Student Dashboard")
                        : item.linkText}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CONVERSION BANNER (Ruangguru Teal -> Deep Navy #0A2540 + Orange CTA) */}
      <section className="bg-[#F6F7F9] pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1280px] mx-auto rounded-[24px] bg-gradient-to-br from-[#0F7680] via-[#13939E] to-[#0A2540] p-8 sm:p-14 text-white text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              {t(
                "Mulai Petakan Arah Kariermu Hari Ini",
                "Take Control of Your Career Journey Today"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
              {t(
                "Buat akun untuk mengikuti asesmen minat, melihat rekomendasi okupasi O*NET & KBJI, menyusun IDP, dan membangun Skill Passport tervalidasi.",
                "Create an account to complete assessments, map O*NET & KBJI pathways, execute your IDP, and build a verified Skill Passport."
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#F26D0F] hover:bg-[#DF620B] text-[#0A2540] font-bold text-sm transition-colors inline-flex items-center gap-2"
                >
                  <span>{t("Lanjut ke Dashboard", "Go to Dashboard")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/assessments"
                  className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/30 transition-colors inline-flex items-center gap-2"
                >
                  <span>{t("Buka Asesmen Minat", "Open Assessments")}</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="min-h-[46px] px-7 py-3 rounded-[10px] bg-[#F26D0F] hover:bg-[#DF620B] text-[#0A2540] font-bold text-sm transition-colors inline-flex items-center gap-2"
                >
                  <span>{t("Daftar Gratis Sekarang", "Register Free Now")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white text-[#24262D] hover:bg-[#F2F5FA] font-bold text-sm transition-colors inline-flex items-center gap-2"
                >
                  <LogIn className="h-4 w-4 text-[#0F7680]" />
                  <span>{t("Masuk ke Akun", "Sign In")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/assessments", isAuthenticated)}
                  className="min-h-[46px] px-6 py-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/30 transition-colors inline-flex items-center gap-2"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
