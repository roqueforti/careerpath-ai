"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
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
      <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
              <Lock className="h-3.5 w-3.5" />
              <span>
                {isEn ? "Guest Catalog Exploration Mode" : "Mode Eksplorasi Katalog Publik"}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white">
              {isEn
                ? "Unlock Your Personal Career Profile & Fit Recommendations"
                : "Buka Profil Karier & Rekomendasi Personal Anda"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              {isEn
                ? "Sign in to connect your RIASEC interest results, competency evidence, study background, saved career pathways, and target career goal."
                : "Masuk ke akun Anda untuk menghubungkan hasil asesmen RIASEC, bukti kompetensi, latar belakang studi, daftar jalur tersimpan, dan target karier aktif."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F7680] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0A5A62] transition-colors"
            >
              {isEn ? "Sign In" : "Masuk Sekarang"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-5 py-2.5 text-xs font-bold text-stone-800 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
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
    <section className="rounded-[32px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-stone-100 pb-5 dark:border-stone-800">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F7680] bg-[#E0EEFA] dark:bg-[#0F7680]/20 px-2.5 py-0.5 rounded-full border border-[#B0D8F9] dark:border-[#0F7680]/40">
              {isEn ? "PERSONAL CAREER PROFILE" : "PROFIL KARIER PERSONAL"}
            </span>
            <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-[10px] font-bold text-stone-700 dark:text-stone-300">
              {profile.educationLevel} · {profile.careerStage}
            </span>
            <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              Maturity {profile.careerMaturity} ({profile.careerMaturityScore}%)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white">
            {isEn ? `${profile.fullName}'s Career Synthesis` : `Sintesis Profil Karier: ${profile.fullName}`}
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">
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
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-800 hover:border-stone-950 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${recalculating ? "animate-spin" : ""}`} />
            {recalculating
              ? isEn ? "Recalculating..." : "Menghitung ulang..."
              : isEn ? "Recalculate Fit" : "Hitung Ulang Kecocokan"}
          </button>

          <button
            type="button"
            onClick={onOpenGoalsTab}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F2F5FA] px-4 py-2 text-xs font-bold text-[#2C313A] hover:border-[#0F7680] hover:text-[#0F7680] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 cursor-pointer"
          >
            <BookmarkCheck className="h-3.5 w-3.5 text-[#0F7680]" />
            {isEn ? `Saved (${profile.savedCareersCount})` : `Tersimpan (${profile.savedCareersCount})`}
          </button>
        </div>
      </div>

      {/* 4 Profile Synthesis Quadrants */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Interest Summary (RIASEC) */}
        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-800/40 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <Compass className="h-3.5 w-3.5 text-[#0F7680]" />
                {isEn ? "Interest Profile" : "Ringkasan Minat"}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-400">40% WEIGHT</span>
            </div>
            {assessments.riasec ? (
              <>
                <p className="text-sm font-black text-stone-950 dark:text-white">
                  {assessments.riasec.primaryDimension}
                  {assessments.riasec.secondaryDimension
                    ? ` · ${assessments.riasec.secondaryDimension}`
                    : ""}
                </p>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2">
                  {assessments.riasec.summary}
                </p>
              </>
            ) : (
              <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                {isEn
                  ? "RIASEC interest assessment not completed yet."
                  : "Asesmen minat RIASEC belum dikerjakan."}
              </p>
            )}
          </div>
          <Link
            href={
              assessments.riasec
                ? `/assessments/results/${assessments.riasec.attemptId}`
                : "/assessments"
            }
            className="text-[11px] font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1 pt-1"
          >
            {assessments.riasec
              ? isEn ? "View RIASEC insights" : "Lihat hasil RIASEC"
              : isEn ? "Take RIASEC assessment" : "Kerjakan asesmen RIASEC"}{" "}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 2. Potential & Work Values */}
        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-800/40 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <Sparkles className="h-3.5 w-3.5 text-[#0F7680]" />
                {isEn ? "Potential & Values" : "Ringkasan Potensi"}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-400">
                {assessments.completedCount}/3 ASSESS
              </span>
            </div>
            <p className="text-sm font-black text-stone-950 dark:text-white">
              {assessments.workValues
                ? assessments.workValues.primaryDimension
                : assessments.competency
                  ? assessments.competency.primaryDimension
                  : isEn ? "Ready for Potential Mapping" : "Siap Dipetakan"}
            </p>
            <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2">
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
            className="text-[11px] font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1 pt-1"
          >
            {isEn ? "Manage assessments" : "Kelola asesmen potensi"} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 3. Competency Summary */}
        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-800/40 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <Award className="h-3.5 w-3.5 text-[#0F7680]" />
                {isEn ? "Competencies" : "Ringkasan Kompetensi"}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-400">30% WEIGHT</span>
            </div>
            <p className="text-sm font-black text-stone-950 dark:text-white">
              {potentialSummary.provenSkills.length}{" "}
              {isEn ? "Mapped Skills" : "Kompetensi Terpetakan"}
            </p>
            <div className="flex flex-wrap gap-1">
              {potentialSummary.provenSkills.slice(0, 3).map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-2 py-0.5 text-[10px] font-semibold text-stone-700 dark:text-stone-300"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" />
                  {s.name}
                </span>
              ))}
              {potentialSummary.provenSkills.length === 0 && (
                <span className="text-[11px] text-stone-500 line-clamp-2">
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
            className="text-[11px] font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1 pt-1"
          >
            {isEn ? "Verify in PROVE" : "Verifikasi bukti di PROVE"} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 4. User Aspirations & Active Target Goal */}
        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-800/40 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <GraduationCap className="h-3.5 w-3.5 text-[#0F7680]" />
                {isEn ? "Aspirations & Target" : "Aspirasi & Target"}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-400">20% ACAD</span>
            </div>
            <p className="text-sm font-black text-stone-950 dark:text-white line-clamp-1">
              {targetCareer
                ? targetCareer.title
                : aspirations.careerAspiration ||
                  (isEn ? "No Target Career Selected" : "Belum Ada Target Karier")}
            </p>
            <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2">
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
              className="text-[11px] font-bold text-[#2C313A] hover:text-[#0F7680] dark:text-stone-300 inline-flex items-center gap-1"
            >
              {isEn ? "Edit aspirations" : "Ubah aspirasi"}
            </Link>
            <Link
              href="/development-plans"
              className="text-[11px] font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1"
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
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                {isEn ? "ACTIVE TARGET CAREER GOAL" : "SASARAN KARIER AKTIF"}
              </p>
              <p className="text-xs sm:text-sm font-black text-stone-950 dark:text-white">
                {targetCareer.title}{" "}
                <span className="font-mono text-[11px] font-semibold text-stone-500">
                  ({targetCareer.hollandCode}) · {targetCareer.category}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/career-map/${targetCareer.slug}`}
              className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-stone-800 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
            >
              {isEn ? "Inspect Skill Gap" : "Cek Skill Gap"}
            </Link>
            <Link
              href="/development-plans"
              className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-4 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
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
