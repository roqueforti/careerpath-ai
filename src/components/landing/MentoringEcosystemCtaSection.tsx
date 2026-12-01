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
        "Asisten AI yang membaca profil jenjang, hasil asesmen RIASEC, serta aktivitas IDP Anda untuk memberi refleksi karier yang relevan 24/7.",
        "Context-aware AI advisor grounded in your education level, RIASEC outcomes, and active IDP goals 24/7."
      ),
      href: "/ai-mentor",
      cta: t("Buka AI Mentor", "Open AI Mentor"),
    },
    {
      icon: Users,
      title: "Human Mentor",
      desc: t(
        "Guru BK, dosen pembimbing, dan praktisi alumni mendampingi pengambilan keputusan strategis serta memvalidasi kualitas kompetensi.",
        "School counselors, academic advisors, and industry practitioners guide key decisions and validate competency quality."
      ),
      href: "/mentoring",
      cta: t("Portal Mentor", "Mentor Portal"),
    },
    {
      icon: Clock,
      title: "Asynchronous Interaction",
      desc: t(
        "Interaksi terstruktur melalui utas diskusi topik, penugasan berbatas waktu, dan catatan ulasan tanpa harus menunggu jadwal sinkron.",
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
        "Produces tangible personal outputs: career fit rationales, skill gap maps, IDP roadmaps, and a verified Skill Passport."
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
      {/* ========================================================= */}
      {/* 6. AI-ASSISTED CAREER MENTORING                           */}
      {/* ========================================================= */}
      <section
        id="ai-mentoring"
        className="bg-white dark:bg-zinc-950 border-y border-zinc-200/90 dark:border-zinc-800 py-14 sm:py-20 scroll-mt-16"
      >
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold uppercase tracking-wider">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>AI-Assisted Career Mentoring</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">
                {t(
                  "Sinergi AI Career Mentor dan Pendampingan Mentor Manusia",
                  "Synergy Between AI Career Mentor and Human Mentorship"
                )}
              </h2>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {t(
                  "AI tidak menggantikan peran guru BK atau dosen—melainkan memperluas jangkauan refleksi personal setiap saat secara asinkron, lalu meneruskannya ke mentor manusia untuk diskusi mendalam dan validasi karya nyata.",
                  "AI never replaces educators—it scales timely, context-aware reflection asynchronously while empowering human mentors to lead nuanced guidance and evidence validation."
                )}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-700 px-5 py-3 text-xs font-bold text-white shadow-xs transition-all flutter-press"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 opacity-90" />}
                  <Sparkles className="h-4 w-4" />
                  <span>{t("Mulai Konsultasi AI Mentor", "Consult AI Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 px-5 py-3 text-xs font-bold text-zinc-800 dark:text-zinc-200 transition-all flutter-press"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-red-600" />}
                  <Users className="h-4 w-4 text-red-600" />
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-3 shadow-sm">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                  <Image
                    src="/collaborative_mentoring_sofa.jpg"
                    alt={t(
                      "Sesi bimbingan karier kolaboratif antara mentor dan mahasiswa",
                      "Collaborative career mentoring session between mentor and student"
                    )}
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {mentoringPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 p-6 flex flex-col justify-between gap-4 hover:border-red-500/50 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-600 text-white shadow-xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-black text-zinc-950 dark:text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>

                  <Link
                    href={guardProtectedHref(pillar.href, isAuthenticated)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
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

      {/* ========================================================= */}
      {/* 7. ECOSYSTEM (5 STAKEHOLDERS)                             */}
      {/* ========================================================= */}
      <section
        id="ecosystem"
        className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10 scroll-mt-16"
      >
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider">
            <Building2 className="h-3.5 w-3.5 text-red-600" />
            <span>{t("Ekosistem Pemangku Kepentingan", "Multi-Stakeholder Ecosystem")}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">
            {t(
              "Dirancang untuk Seluruh Ekosistem Pendidikan & Dunia Kerja",
              "Built for the Entire Education & Career Ecosystem"
            )}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {t(
              "CareerPath menyelaraskan pengalaman siswa, institusi pendidikan, pendidik, alumni mentor, serta mitra industri dalam satu ekosistem kolaboratif.",
              "CareerPath connects students, schools and universities, educators, alumni mentors, and industry HR partners inside one shared ecosystem."
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {stakeholders.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 flex flex-col justify-between gap-4 shadow-2xs hover:border-red-500/50 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-black text-zinc-950 dark:text-white">
                    {item.role}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <Link
                  href={
                    item.href === "/register"
                      ? isAuthenticated
                        ? "/dashboard"
                        : "/register"
                      : guardProtectedHref(item.href, isAuthenticated)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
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
      </section>

      {/* ========================================================= */}
      {/* 8. FINAL CALL TO ACTION                                   */}
      {/* ========================================================= */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
        <div className="rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 p-7 sm:p-12 lg:p-14 text-white shadow-xl shadow-red-500/20 text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              {t(
                "Siap Memulai Perjalanan Kariermu Bersama CareerPath?",
                "Ready to Start Your Career Journey with CareerPath?"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-red-100 leading-relaxed font-medium">
              {t(
                "Daftarkan akunmu sekarang untuk mengikuti asesmen minat, menyusun peta karier personal, membangun Individual Development Plan, dan menyiapkan Skill Passport tervalidasi.",
                "Create your account today to take psychometric assessments, map career pathways, execute your Individual Development Plan, and build a validated Skill Passport."
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto justify-center px-7 py-3.5 rounded-2xl bg-white hover:bg-zinc-100 text-red-600 font-black text-sm shadow-md transition-all flex items-center gap-2 flutter-press"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t("Lanjut ke Dashboard", "Go to Dashboard")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/assessments"
                  className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-2xl bg-red-800/60 hover:bg-red-800 text-white font-bold text-sm border border-red-400/40 transition-all flex items-center gap-2 flutter-press"
                >
                  <span>{t("Buka Asesmen Minat", "Open Assessments")}</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="w-full sm:w-auto justify-center px-7 py-3.5 rounded-2xl bg-white hover:bg-zinc-100 text-red-600 font-black text-sm shadow-md transition-all flex items-center gap-2 flutter-press"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t("Daftar & Mulai Sekarang", "Register & Get Started")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/login"
                  className="w-full sm:w-auto justify-center px-7 py-3.5 rounded-2xl bg-zinc-950/40 hover:bg-zinc-950/60 text-white font-bold text-sm border border-white/20 transition-all flex items-center gap-2 flutter-press"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{t("Masuk ke Akun", "Login to Account")}</span>
                </Link>

                <Link
                  href={guardProtectedHref("/assessments", isAuthenticated)}
                  className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-2xl bg-red-800/60 hover:bg-red-800 text-white font-bold text-sm border border-red-400/40 transition-all flex items-center gap-2 flutter-press"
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
