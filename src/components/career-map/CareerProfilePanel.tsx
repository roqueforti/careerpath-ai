"use client";

import React from "react";
import Link from "next/link";
import {
  Bot,
  Target,
  GraduationCap,
  Award,
  BookmarkCheck,
  RefreshCw,
  ArrowRight,
  Compass,
  Briefcase,
  CheckCircle2,
  Lock,
} from "lucide-react";

export interface CareerProfileData {
  userId: string;
  fullName: string;
  educationLevel: string;
  careerStage: string;
  careerMaturity: string;
  careerMaturityScore: number;
  schoolName: string | null;
  studyProgram: string | null;
  graduationYear: number | null;
  aspirations: {
    studyGoal: string | null;
    careerAspiration: string | null;
    shortTermGoal: string | null;
    longTermGoal: string | null;
    preferredFields: string;
    interests: string;
    initialCareerInterests: string;
  };
  potentialSummary: {
    existingSkills: string;
    experienceSummary: string | null;
    projectsSummary: string | null;
    certificationsSummary: string | null;
    portfolioItemsCount: number;
    validatedCompetenciesCount: number;
    provenSkills: Array<{ id: string; name: string; category: string; tier: string }>;
  };
  assessments: {
    riasec: {
      attemptId: string;
      summary: string;
      primaryDimension: string;
      secondaryDimension: string | null;
      dimensions: Record<string, number>;
    } | null;
    competency: {
      attemptId: string;
      summary: string;
      primaryDimension: string;
      dimensions: Record<string, number>;
    } | null;
    workValues: {
      attemptId: string;
      summary: string;
      primaryDimension: string;
    } | null;
    completedCount: number;
  };
  targetCareer: {
    id: string;
    title: string;
    slug: string;
    category: string;
    hollandCode: string;
    educationPaths: string;
    salaryRange?: string | null;
    outlook: string;
  } | null;
  savedCareersCount: number;
  savedCareerIds: string[];
  activeIdp: {
    id: string;
    title: string;
    targetCareerId: string;
    progressPercentage: number;
  } | null;
}

interface CareerProfilePanelProps {
  profile: CareerProfileData | null;
  isGuest: boolean;
  isEn: boolean;
  recalculating: boolean;
  onRecalculate: () => void;
  onOpenGoalsTab: () => void;
}

export default function CareerProfilePanel({
  profile,
  isGuest,
  isEn,
  recalculating,
  onRecalculate,
  onOpenGoalsTab,
}: CareerProfilePanelProps) {
  if (isGuest) {
    return (
      <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-[#FDE68A]">
              <Lock className="h-3.5 w-3.5" />
              <span>
                {isEn ? "Guest Catalog Exploration Mode" : "Mode Eksplorasi Katalog Publik"}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {isEn
                ? "Unlock Your Personal Career Profile & Fit Recommendations"
                : "Buka Profil Karier & Rekomendasi Personal Anda"}
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              {isEn
                ? "Sign in to connect your RIASEC interest results, competency evidence, study background, saved career pathways, and target career goal."
                : "Masuk ke akun Anda untuk menghubungkan hasil asesmen RIASEC, bukti kompetensi, latar belakang studi, daftar jalur tersimpan, dan target karier aktif."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-5 py-2.5 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors"
            >
              {isEn ? "Sign In" : "Masuk Sekarang"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
            >
              {isEn ? "Create Account" : "Daftar Akun"}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!profile) return null;

  const { assessments, aspirations, potentialSummary, targetCareer, activeIdp } = profile;

  return (
    <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#DBEAFE] bg-[#0640E5]/30 px-2.5 py-0.5 rounded-full border border-[#93C5FD]/30">
              {isEn ? "PERSONAL CAREER PROFILE" : "PROFIL KARIER PERSONAL"}
            </span>
            <span className="rounded-full bg-white/10 border border-white/14 px-2.5 py-0.5 text-[10px] font-bold text-white/85">
              {profile.educationLevel} · {profile.careerStage}
            </span>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
              Maturity {profile.careerMaturity} ({profile.careerMaturityScore}%)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {isEn ? `${profile.fullName}'s Career Synthesis` : `Sintesis Profil Karier: ${profile.fullName}`}
          </h2>
          <p className="text-xs text-white/60">
            {profile.schoolName || (isEn ? "Education institution not set" : "Institusi pendidikan belum diisi")}
            {profile.studyProgram ? ` · ${profile.studyProgram}` : ""}
            {profile.graduationYear ? ` (${profile.graduationYear})` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRecalculate}
            disabled={recalculating}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#93C5FD] ${recalculating ? "animate-spin" : ""}`} />
            {recalculating
              ? isEn ? "Recalculating..." : "Menghitung ulang..."
              : isEn ? "Recalculate Fit" : "Hitung Ulang Kecocokan"}
          </button>

          <button
            type="button"
            onClick={onOpenGoalsTab}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/25 px-4 py-2 text-xs font-semibold text-[#DBEAFE] hover:bg-[#0640E5]/40 transition-colors cursor-pointer"
          >
            <BookmarkCheck className="h-3.5 w-3.5 text-[#93C5FD]" />
            {isEn ? `Saved (${profile.savedCareersCount})` : `Tersimpan (${profile.savedCareersCount})`}
          </button>
        </div>
      </div>

      {/* 4 Profile Synthesis Quadrants */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Interest Summary (RIASEC) */}
        <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60">
                <Compass className="h-3.5 w-3.5 text-[#93C5FD]" />
                {isEn ? "Interest Profile" : "Ringkasan Minat"}
              </span>
              <span className="text-[10px] font-mono font-bold text-[#93C5FD]">40% WEIGHT</span>
            </div>
            {assessments.riasec ? (
              <>
                <p className="text-sm font-bold text-white">
                  {assessments.riasec.primaryDimension}
                  {assessments.riasec.secondaryDimension
                    ? ` · ${assessments.riasec.secondaryDimension}`
                    : ""}
                </p>
                <p className="text-[11px] text-white/65 line-clamp-2">
                  {assessments.riasec.summary}
                </p>
              </>
            ) : (
              <p className="text-xs text-[#FDE68A] font-medium">
                {isEn
                  ? "RIASEC interest assessment not completed yet."
                  : "Asesmen minat RIASEC belum dikerjakan."}
              </p>
            )}
          </div>
          <Link
            href={
              assessments.riasec
                ? `/assessment-results/${assessments.riasec.attemptId}`
                : "/assessments"
            }
            className="text-[11px] font-bold text-[#93C5FD] hover:text-white hover:underline inline-flex items-center gap-1 pt-1"
          >
            {assessments.riasec
              ? isEn ? "View RIASEC insights" : "Lihat hasil RIASEC"
              : isEn ? "Take RIASEC assessment" : "Kerjakan asesmen RIASEC"}{" "}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 2. Potential & Work Values */}
        <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60">
                <Bot className="h-3.5 w-3.5 text-[#93C5FD]" />
                {isEn ? "Potential & Values" : "Ringkasan Potensi"}
              </span>
              <span className="text-[10px] font-mono font-bold text-[#93C5FD]">
                {assessments.completedCount}/3 ASSESS
              </span>
            </div>
            <p className="text-sm font-bold text-white">
              {assessments.workValues
                ? assessments.workValues.primaryDimension
                : assessments.competency
                  ? assessments.competency.primaryDimension
                  : isEn ? "Ready for Potential Mapping" : "Siap Dipetakan"}
            </p>
            <p className="text-[11px] text-white/65 line-clamp-2">
              {assessments.workValues?.summary ||
                assessments.competency?.summary ||
                potentialSummary.experienceSummary ||
                potentialSummary.projectsSummary ||
                (isEn
                  ? "Complete Work Values & Competency assessments for deeper insight."
                  : "Lengkapi asesmen Nilai Kerja & Kompetensi untuk analisis potensi utuh.")}
            </p>
          </div>
          <Link
            href="/assessments"
            className="text-[11px] font-bold text-[#93C5FD] hover:text-white hover:underline inline-flex items-center gap-1 pt-1"
          >
            {isEn ? "Manage assessments" : "Kelola asesmen potensi"} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 3. Competency Summary */}
        <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60">
                <Award className="h-3.5 w-3.5 text-[#93C5FD]" />
                {isEn ? "Competencies" : "Ringkasan Kompetensi"}
              </span>
              <span className="text-[10px] font-mono font-bold text-[#93C5FD]">30% WEIGHT</span>
            </div>
            <p className="text-sm font-bold text-white">
              {potentialSummary.provenSkills.length}{" "}
              {isEn ? "Mapped Skills" : "Kompetensi Terpetakan"}
            </p>
            <div className="flex flex-wrap gap-1">
              {potentialSummary.provenSkills.slice(0, 3).map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/14 px-2 py-0.5 text-[10px] font-semibold text-white"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-300" />
                  {s.name}
                </span>
              ))}
              {potentialSummary.provenSkills.length === 0 && (
                <span className="text-[11px] text-white/55 line-clamp-2">
                  {potentialSummary.existingSkills ||
                    (isEn
                      ? "Add skills in Profile or verify evidence in PROVE."
                      : "Tambahkan skill di Profil atau bukti portofolio di PROVE.")}
                </span>
              )}
            </div>
          </div>
          <Link
            href="/portfolio"
            className="text-[11px] font-bold text-[#93C5FD] hover:text-white hover:underline inline-flex items-center gap-1 pt-1"
          >
            {isEn ? "Verify in PROVE" : "Verifikasi bukti di PROVE"} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 4. User Aspirations & Active Target Goal */}
        <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60">
                <GraduationCap className="h-3.5 w-3.5 text-[#93C5FD]" />
                {isEn ? "Aspirations & Target" : "Aspirasi & Target"}
              </span>
              <span className="text-[10px] font-mono font-bold text-[#93C5FD]">20% ACAD</span>
            </div>
            <p className="text-sm font-bold text-white line-clamp-1">
              {targetCareer
                ? targetCareer.title
                : aspirations.careerAspiration ||
                  (isEn ? "No Target Career Selected" : "Belum Ada Target Karier")}
            </p>
            <p className="text-[11px] text-white/65 line-clamp-2">
              {aspirations.studyGoal ||
                aspirations.shortTermGoal ||
                aspirations.preferredFields ||
                (isEn
                  ? "Set your target career below or refine goals in Profile."
                  : "Pilih sasaran karier di bawah atau lengkapi aspirasi di Profil.")}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              href="/profile"
              className="text-[11px] font-bold text-white/80 hover:text-[#93C5FD] inline-flex items-center gap-1"
            >
              {isEn ? "Edit aspirations" : "Ubah aspirasi"}
            </Link>
            <Link
              href="/development-plans"
              className="text-[11px] font-bold text-[#93C5FD] hover:text-white hover:underline inline-flex items-center gap-1"
            >
              <Briefcase className="h-3 w-3" />
              {activeIdp
                ? `IDP (${activeIdp.progressPercentage}%)`
                : isEn ? "Plan IDP" : "Susun IDP"}
            </Link>
          </div>
        </div>
      </div>

      {/* Active Goal Banner if Target Set */}
      {targetCareer && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/30 border border-emerald-400/40 text-emerald-200">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                {isEn ? "ACTIVE TARGET CAREER GOAL" : "SASARAN KARIER AKTIF"}
              </p>
              <p className="text-xs sm:text-sm font-bold text-white">
                {targetCareer.title}{" "}
                <span className="font-mono text-[11px] font-semibold text-white/65">
                  ({targetCareer.hollandCode}) · {targetCareer.category}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/career-map/${targetCareer.slug}`}
              className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/18 transition-colors"
            >
              {isEn ? "Inspect Skill Gap" : "Cek Skill Gap"}
            </Link>
            <Link
              href="/development-plans"
              className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-4 py-1.5 text-[11px] font-semibold text-[#09111F] hover:bg-white transition-colors"
            >
              {isEn ? "Continue to DEVELOP (IDP)" : "Lanjut ke DEVELOP (IDP)"}{" "}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
