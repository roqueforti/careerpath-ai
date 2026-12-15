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
import { Reveal } from "@/components/landing/MotionPrimitives";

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
      {/* QWYSE HIGHER ED / INSTITUTION BANNER IN RUANGGURU AQUA-COBALT TINT */}
      <section className="bg-[#EDF6FB] pb-14 sm:pb-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="zoom-reveal">
            <div className="rounded-[24px] bg-gradient-to-r from-[#DCF3FA] via-[#E8F2FF] to-[#FFF2E2] border border-[#9BD7F5] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#085E70]">
                  {t("CareerPath untuk Sekolah & Kampus", "CareerPath for Institutions")}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2633] tracking-tight">
                  {t(
                    "Pantau Kematangan Karier Lintas Angkatan dalam Satu Portal",
                    "Track Cross-Cohort Career Readiness in One Institutional Portal"
                  )}
                </h2>
                <p className="text-sm text-[#354052] leading-relaxed">
                  {t(
                    "Akses analitik agregat distribusi L1-L4, progres IDP, pemetaan kesenjangan keahlian mahasiswa, serta penugasan pembimbing BK dan dosen.",
                    "Access aggregate L1-L4 maturity distributions, IDP completion tracking, competency gap insights, and advisor assignments."
                  )}
                </p>
              </div>
              <Link
                href={guardProtectedHref("/institution", isAuthenticated)}
                className="group flutter-press shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#FFF5EB] hover:-translate-y-0.5 border border-[#9BD7F5] px-6 py-3 text-xs font-bold text-[#0C7388] shadow-xs transition-all"
              >
                {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#C84D00]" />}
                <span>{t("Buka Portal Institusi", "Open Institution Portal")}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0C788E] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* AI-ASSISTED + HUMAN MENTORING SHOWCASE */}
      <section id="ai-mentoring" className="bg-white border-y border-[#E4E7EC] py-14 sm:py-20 scroll-mt-16 overflow-x-clip">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <Reveal variant="slide-left" className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#DCF3FA] border border-[#9BD7F5] px-3.5 py-1 text-xs font-bold text-[#085E70]">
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
                  className="flutter-press min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#0C788E] hover:bg-[#0A6375] hover:-translate-y-0.5 px-6 py-2.5 text-xs font-bold text-white transition-all"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" />}
                  <Sparkles className="h-4 w-4" />
                  <span>{t("Mulai Konsultasi AI Mentor", "Consult AI Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="flutter-press min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#C4D7E5] bg-white hover:bg-[#EDF6FB] hover:-translate-y-0.5 px-6 py-2.5 text-xs font-bold text-[#1F2633] transition-all"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#0C788E]" />}
                  <Users className="h-4 w-4 text-[#1471D4]" />
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
              </div>
            </Reveal>

            <Reveal variant="slide-right" delayMs={100} className="lg:col-span-6">
              <div className="group qwyse-flat-card p-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px]">
                  <Image
                    src="/collaborative_mentoring_sofa.jpg"
                    alt={t(
                      "Sesi bimbingan karier kolaboratif antara mentor dan mahasiswa",
                      "Collaborative career mentoring session between mentor and student"
                    )}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mentoringPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              const chipBg = ["bg-[#0C788E]", "bg-[#1471D4]", "bg-[#C84D00]", "bg-[#0B6E5C]"][idx % 4];
              return (
                <Reveal key={pillar.title} variant="clip-up" delayMs={idx * 80}>
                  <div className="group h-full rounded-2xl border border-[#D9E8F2] bg-[#F4FAFD] p-5 flex flex-col justify-between gap-4 hover:border-[#0C788E] hover:bg-white hover:-translate-y-1 transition-all">
                    <div className="space-y-2.5">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-white transition-transform duration-300 group-hover:scale-110 ${chipBg}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-bold text-[#1F2633]">{pillar.title}</h3>
                      <p className="text-xs text-[#556277] leading-relaxed">{pillar.desc}</p>
                    </div>

                    <Link
                      href={guardProtectedHref(pillar.href, isAuthenticated)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#085E70] hover:underline whitespace-nowrap"
                    >
                      {!isAuthenticated && <Lock className="h-3 w-3 shrink-0" />}
                      <span>{pillar.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* MULTI-STAKEHOLDER ECOSYSTEM (#F4F9FC — Balanced 2+3 Bento without skinny columns or tablet orphans) */}
      <section id="ecosystem" className="bg-[#F4F9FC] py-14 sm:py-20 scroll-mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal variant="clip-up">
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#9BD7F5] px-3.5 py-1 text-xs font-bold text-[#085E70]">
                <Building2 className="h-3.5 w-3.5" />
                <span>{t("Ekosistem Pemangku Kepentingan", "Multi-Stakeholder Ecosystem")}</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#1F2633] tracking-tight">
                {t("Satu Ekosistem Pendidikan & Dunia Kerja", "Built for Education & Career Ecosystems")}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {stakeholders.map((item, idx) => {
              const Icon = item.icon;
              const chipTone = [
                "bg-[#DCF3FA] text-[#085E70]",
                "bg-[#E8F0FE] text-[#0B569E]",
                "bg-[#FFF1E3] text-[#9E3B00]",
                "bg-[#E2F6F1] text-[#0B6E5C]",
                "bg-[#EBF0F7] text-[#0E2954]",
              ][idx % 5];
              const colSpan =
                idx < 2
                  ? "md:col-span-3 lg:col-span-3"
                  : idx < 4
                  ? "md:col-span-3 lg:col-span-2"
                  : "md:col-span-6 lg:col-span-2";
              const target =
                item.href === "/register"
                  ? isAuthenticated
                    ? "/dashboard"
                    : "/register"
                  : guardProtectedHref(item.href, isAuthenticated);
              return (
                <Reveal key={item.role} variant="zoom-reveal" delayMs={idx * 70} className={colSpan}>
                  <div className="group h-full rounded-2xl border border-[#D9E8F2] bg-white p-6 flex flex-col justify-between gap-4 hover:border-[#0C788E] hover:-translate-y-1 transition-all">
                    <div className="space-y-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${chipTone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-bold text-[#1F2633]">{item.role}</h3>
                      <p className="text-xs sm:text-sm text-[#556277] leading-relaxed">{item.desc}</p>
                    </div>

                    <Link
                      href={target}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#085E70] hover:underline whitespace-nowrap"
                    >
                      {!isAuthenticated && item.href !== "/register" && (
                        <Lock className="h-3 w-3 shrink-0" />
                      )}
                      <span>
                        {item.href === "/register" && isAuthenticated
                          ? t("Buka Dashboard Peserta", "Open Student Dashboard")
                          : item.linkText}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CONVERSION BANNER (Ruangguru Cobalt -> Azure -> Cyan-Teal Gradient + Orange Pill CTA) */}
      <section className="bg-[#F4F9FC] pb-14 px-4 sm:px-6 lg:px-8">
        <Reveal variant="perspective-lift">
          <div className="relative overflow-hidden max-w-[1280px] mx-auto rounded-[24px] ruangguru-hero-bg p-8 sm:p-14 text-white text-center space-y-6 shadow-md">
            <div
              aria-hidden="true"
              className="animate-sheenSweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <div className="relative max-w-2xl mx-auto space-y-3">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                {t(
                  "Mulai Petakan Arah Kariermu Hari Ini",
                  "Take Control of Your Career Journey Today"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                {t(
                  "Buat akun untuk mengikuti asesmen minat, melihat rekomendasi okupasi O*NET & KBJI, menyusun IDP, dan membangun Skill Passport tervalidasi.",
                  "Create an account to complete assessments, map O*NET & KBJI pathways, execute your IDP, and build a verified Skill Passport."
                )}
              </p>
            </div>

            <div className="relative flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard"
                    className="group flutter-press min-h-[46px] px-7 py-3 rounded-full bg-[#C84D00] hover:bg-[#AE4200] hover:-translate-y-0.5 text-white font-extrabold text-sm ring-2 ring-[#FF9E44]/40 transition-all inline-flex items-center gap-2"
                  >
                    <span>{t("Lanjut ke Dashboard", "Go to Dashboard")}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/assessments"
                    className="flutter-press min-h-[46px] px-6 py-3 rounded-full bg-white text-[#0C7388] hover:bg-[#FFF5EB] hover:-translate-y-0.5 font-bold text-sm transition-all inline-flex items-center gap-2"
                  >
                    <span>{t("Buka Asesmen Minat", "Open Assessments")}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="group flutter-press min-h-[46px] px-7 py-3 rounded-full bg-[#C84D00] hover:bg-[#AE4200] hover:-translate-y-0.5 text-white font-extrabold text-sm ring-2 ring-[#FF9E44]/40 transition-all inline-flex items-center gap-2"
                  >
                    <span>{t("Daftar Gratis Sekarang", "Register Free Now")}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/login"
                    className="flutter-press min-h-[46px] px-6 py-3 rounded-full bg-white text-[#0C7388] hover:bg-[#FFF5EB] hover:-translate-y-0.5 font-bold text-sm transition-all inline-flex items-center gap-2"
                  >
                    <LogIn className="h-4 w-4 text-[#0C788E]" />
                    <span>{t("Masuk ke Akun", "Sign In")}</span>
                  </Link>
                  <Link
                    href={guardProtectedHref("/assessments", isAuthenticated)}
                    className="flutter-press min-h-[46px] px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 hover:-translate-y-0.5 text-white font-bold text-sm border border-white/40 transition-all inline-flex items-center gap-2"
                  >
                    <Lock className="h-3.5 w-3.5 text-[#FFE07D]" />
                    <span>{t("Asesmen Minat", "Interest Assessments")}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
