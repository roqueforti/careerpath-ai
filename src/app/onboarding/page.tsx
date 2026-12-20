"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  User,
  GraduationCap,
  Compass,
  Target,
  Award,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  MailCheck,
  ExternalLink,
  Pencil,
  Save,
  Check,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type EduLevel =
  | "SMP"
  | "SMA"
  | "SMK"
  | "MA"
  | "MAHASISWA"
  | "MAHASISWA_AKHIR"
  | "UMUM";

type CareerStage = "EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION";

interface CareerOption {
  id: string;
  title: string;
  category: string;
}

const DEFAULT_STAGE_MAP: Record<EduLevel, CareerStage> = {
  SMP: "EXPLORE",
  SMA: "PLAN",
  SMK: "PLAN",
  MA: "PLAN",
  MAHASISWA: "DEVELOP",
  MAHASISWA_AKHIR: "TRANSITION",
  UMUM: "TRANSITION",
};

function OnboardingWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const verifyPending = searchParams.get("verifyPending") === "1";

  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftSavedMsg, setDraftSavedMsg] = useState<string | null>(null);
  const [careers, setCareers] = useState<CareerOption[]>([]);

  const [step, setStep] = useState<number>(1);
  const [userEmail, setUserEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [devVerifyLink, setDevVerifyLink] = useState<string | null>(null);
  const [profileCompletion, setProfileCompletion] = useState(0);

  // Personal Information
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");

  // Education Profile
  const [educationLevel, setEducationLevel] = useState<EduLevel>("SMA");
  const [schoolName, setSchoolName] = useState("");
  const [studyProgram, setStudyProgram] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [institutionCode, setInstitutionCode] = useState("");
  const [careerStage, setCareerStage] = useState<CareerStage>("PLAN");
  const [customStageOverride, setCustomStageOverride] = useState<boolean>(false);

  // Career Interests
  const [interests, setInterests] = useState("");
  const [preferredFields, setPreferredFields] = useState("");
  const [initialCareerInterests, setInitialCareerInterests] = useState("");
  const [targetCareerId, setTargetCareerId] = useState("");

  // Career Goals
  const [studyGoal, setStudyGoal] = useState("");
  const [careerAspiration, setCareerAspiration] = useState("");
  const [shortTermGoal, setShortTermGoal] = useState("");
  const [longTermGoal, setLongTermGoal] = useState("");

  // Skills & Experience
  const [existingSkills, setExistingSkills] = useState("");
  const [projectsSummary, setProjectsSummary] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [certificationsSummary, setCertificationsSummary] = useState("");

  useEffect(() => {
    async function hydrate() {
      try {
        const [onboardRes, careersRes] = await Promise.all([
          fetch("/api/auth/onboarding"),
          fetch("/api/careers"),
        ]);

        if (onboardRes.status === 401) {
          router.replace("/login?error=unauthorized&next=/onboarding");
          return;
        }

        if (onboardRes.ok) {
          const data = await onboardRes.json();
          const p = data.profile;
          if (p) {
            setUserEmail(p.email || "");
            setEmailVerified(Boolean(p.email_verified));
            setFullName(p.full_name || "");
            setAvatarUrl(p.avatar_url || "");
            setPhone(p.phone || "");
            setLocation(p.location || "");
            setBio(p.bio || "");

            const edu = (p.education_level || "SMA") as EduLevel;
            setEducationLevel(edu);
            setSchoolName(p.school_name || "");
            setStudyProgram(p.study_program || "");
            setGraduationYear(p.graduation_year ? String(p.graduation_year) : "");
            setInstitutionCode(p.institution?.institution_code || "");
            setCareerStage((p.career_stage || DEFAULT_STAGE_MAP[edu]) as CareerStage);

            setInterests(p.interests || "");
            setPreferredFields(p.preferred_fields || "");
            setInitialCareerInterests(p.initial_career_interests || "");
            setTargetCareerId(p.target_career_id || "");

            setStudyGoal(p.study_goal || "");
            setCareerAspiration(p.career_aspiration || "");
            setShortTermGoal(p.short_term_goal || "");
            setLongTermGoal(p.long_term_goal || "");

            setExistingSkills(p.existing_skills || "");
            setProjectsSummary(p.projects_summary || "");
            setExperienceSummary(p.experience_summary || "");
            setCertificationsSummary(p.certifications_summary || "");

            setProfileCompletion(Number(p.profile_completion || 0));
            const savedStep = Number(p.onboarding_step || 1);
            if (savedStep >= 1 && savedStep <= 6) {
              setStep(savedStep);
            }
          }
        }

        if (careersRes.ok) {
          const cData = await careersRes.json();
          setCareers(cData.careers || []);
        }
      } catch {
        setError(t("Gagal memuat data onboarding.", "Failed to load onboarding state."));
      } finally {
        setLoading(false);
      }
    }

    hydrate();
  }, [router, t]);

  function buildPayload(nextStep: number) {
    return {
      fullName,
      avatarUrl: avatarUrl.trim() || null,
      phone,
      location,
      bio,
      educationLevel,
      schoolName,
      studyProgram,
      graduationYear: graduationYear.trim() ? Number(graduationYear) : null,
      institutionCode,
      careerStage,
      interests,
      preferredFields,
      initialCareerInterests,
      targetCareerId: targetCareerId || null,
      studyGoal,
      careerAspiration,
      shortTermGoal,
      longTermGoal,
      existingSkills,
      projectsSummary,
      experienceSummary,
      certificationsSummary,
      onboardingStep: nextStep,
    };
  }

  async function saveDraftAndGo(targetStep: number) {
    setError(null);
    setDraftSavedMsg(null);

    if (step === 1 && fullName.trim().length < 2) {
      setError(t("Nama lengkap minimal 2 karakter wajib diisi.", "Full name (min. 2 characters) is required."));
      return;
    }

    setSavingDraft(true);
    try {
      const res = await fetch("/api/auth/onboarding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(targetStep)),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || t("Gagal menyimpan progres langkah.", "Failed to save onboarding progress."));
        setSavingDraft(false);
        return;
      }

      if (data.careerStage) setCareerStage(data.careerStage);
      if (typeof data.profileCompletion === "number") {
        setProfileCompletion(data.profileCompletion);
      }

      setStep(targetStep);
      setDraftSavedMsg(t("Progres langkah tersimpan otomatis.", "Progress saved automatically."));
      setTimeout(() => setDraftSavedMsg(null), 2500);
    } catch {
      setError(t("Terjadi gangguan koneksi saat menyimpan draf.", "Connection error while saving draft."));
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleFinalSubmit() {
    setError(null);
    if (fullName.trim().length < 2) {
      setError(t("Nama lengkap wajib diisi pada Langkah 1.", "Full name is required in Step 1."));
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(6)),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || t("Gagal menyelesaikan onboarding.", "Failed to complete onboarding."));
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError(t("Terjadi gangguan koneksi saat menyelesaikan onboarding.", "Connection error while submitting."));
      setSubmitting(false);
    }
  }

  async function handleResendVerify() {
    setDevVerifyLink(null);
    const res = await fetch("/api/auth/resend-verification", { method: "POST" });
    const data = await res.json();
    if (data.devVerificationUrl) {
      setDevVerifyLink(data.devVerificationUrl);
    }
  }

  function handleEducationChange(nextEdu: EduLevel) {
    setEducationLevel(nextEdu);
    if (!customStageOverride) {
      setCareerStage(DEFAULT_STAGE_MAP[nextEdu] || "EXPLORE");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6FB] dark:bg-[#0B1220]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#0640E5]" />
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, title: t("Data Pribadi", "Personal Info"), icon: User },
    { num: 2, title: t("Pendidikan", "Education"), icon: GraduationCap },
    { num: 3, title: t("Minat Karier", "Career Interests"), icon: Compass },
    { num: 4, title: t("Tujuan Karier", "Career Goals"), icon: Target },
    { num: 5, title: t("Skill & Karya", "Skills & Exp"), icon: Award },
    { num: 6, title: t("Konfirmasi", "Confirmation"), icon: CheckCircle2 },
  ];

  const eduOptions: Array<{ value: EduLevel; label: string; stage: CareerStage }> = [
    { value: "SMP", label: "SMP / MTs", stage: "EXPLORE" },
    { value: "SMA", label: "SMA", stage: "PLAN" },
    { value: "SMK", label: "SMK", stage: "PLAN" },
    { value: "MA", label: "MA", stage: "PLAN" },
    { value: "MAHASISWA", label: t("Mahasiswa (S1/D3/D4)", "University Student"), stage: "DEVELOP" },
    { value: "MAHASISWA_AKHIR", label: t("Mahasiswa Akhir", "Final-Year Student"), stage: "TRANSITION" },
    { value: "UMUM", label: t("Lulusan / Umum", "Graduate / General"), stage: "TRANSITION" },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#0B1220] py-8 sm:py-12 px-4">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-[#0640E5]/20 px-3 py-1 text-[11px] font-bold text-[#0640E5] dark:text-[#6EE7B7]">
              <Compass className="h-3.5 w-3.5" />
              <span>{t("Onboarding Profil Karier", "Career Profile Onboarding")} · {step}/6</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-zinc-950 dark:text-white tracking-tight">
              {t("Bangun Profil Awal Perjalanan Kariermu", "Establish Your Career Profile")}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                {t("Kelengkapan", "Completion")}
              </div>
              <div className="text-sm font-black text-zinc-950 dark:text-white">
                {profileCompletion}%
              </div>
            </div>
            <div className="rounded-2xl border border-[#BFDBFE] dark:border-[#0640E5]/40 bg-[#EFF6FF] dark:bg-[#0640E5]/20 px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#0640E5] dark:text-[#6EE7B7]">
                Career Stage
              </div>
              <div className="text-sm font-black text-[#0B1220] dark:text-white">
                {careerStage}
              </div>
            </div>
          </div>
        </div>

        {/* 6-Step Progress Stepper */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {stepsMeta.map((s) => {
            const Icon = s.icon;
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => saveDraftAndGo(s.num)}
                disabled={savingDraft || submitting}
                className={`rounded-2xl border p-2.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#0640E5] bg-[#0640E5] text-white"
                    : isDone
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
                    : "border-[#E2E8F0] bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 hover:border-[#0640E5]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold">0{s.num}</span>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="mt-1 text-[11px] font-bold truncate">{s.title}</div>
              </button>
            );
          })}
        </div>

        {!emailVerified && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2">
              <MailCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {verifyPending
                  ? t(`Email (${userEmail}) menunggu verifikasi.`, `Email (${userEmail}) verification pending.`)
                  : t(`Alamat email (${userEmail}) belum terverifikasi.`, `Email (${userEmail}) not yet verified.`)}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0 font-bold">
              <button type="button" onClick={handleResendVerify} className="text-[#0640E5] hover:underline cursor-pointer">
                {t("Kirim Ulang Link", "Resend Link")}
              </button>
              {devVerifyLink && (
                <Link href={devVerifyLink} className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                  <span>Verifikasi (Dev)</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-9 shadow-xs space-y-6">
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {draftSavedMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{draftSavedMsg}</span>
            </div>
          )}

          {/* Personal Information */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white">
                  {t("Langkah 1: Informasi Pribadi", "Step 1: Personal Information")}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {t("Identitas personal Anda untuk personalisasi mentoring dan portofolio.", "Your personal details for mentoring and portfolio identity.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-fullname" className="block text-xs font-bold text-[#0B1220] mb-1.5">
                    {t("Nama Lengkap *", "Full Name *")}
                  </label>
                  <input
                    id="onb-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("Nama lengkap Anda", "Your full name")}
                    className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F4F6FB] py-2.5 px-4 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="onb-avatar" className="block text-xs font-bold text-[#0B1220] mb-1.5">
                    {t("URL Foto Profil (Opsional)", "Profile Picture URL (Optional)")}
                  </label>
                  <input
                    id="onb-avatar"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F4F6FB] py-2.5 px-4 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="onb-phone" className="block text-xs font-bold text-[#0B1220] mb-1.5">
                    {t("Nomor Telepon / WhatsApp", "Phone Number")}
                  </label>
                  <input
                    id="onb-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F4F6FB] py-2.5 px-4 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="onb-location" className="block text-xs font-bold text-[#0B1220] mb-1.5">
                    {t("Kota / Domisili", "City / Location")}
                  </label>
                  <input
                    id="onb-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Kota, Provinsi"
                    className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F4F6FB] py-2.5 px-4 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="onb-bio" className="block text-xs font-bold text-[#0B1220] mb-1.5">
                  {t("Ringkasan Diri / Latar Belakang Singkat", "Short Personal Bio")}
                </label>
                <textarea
                  id="onb-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t("Ceritakan secara singkat latar belakang belajar dan ketertarikanmu...", "Briefly describe your learning background and motivation...")}
                  className="w-full rounded-[10px] border border-[#CBD5E1] bg-[#F4F6FB] py-3 px-4 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white transition-colors"
                />
              </div>
            </div>
          )}

          {/* Education Profile */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white">
                  {t("Langkah 2: Profil Pendidikan & Tahapan Karier", "Step 2: Education Profile & Career Stage")}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {t(
                    "Menentukan Career Stage awal (EXPLORE / PLAN / DEVELOP / TRANSITION) tanpa bergantung pada usia. Career Maturity tetap dinilai terpisah lewat bukti progres.",
                    "Determines your initial Career Stage without relying on age. Career Maturity is evaluated separately from progress evidence."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {eduOptions.map((opt) => {
                  const active = educationLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleEducationChange(opt.value)}
                      className={`text-left rounded-2xl border p-3.5 transition-colors cursor-pointer ${
                        active
                          ? "border-[#0640E5] bg-[#EFF6FF]/70 dark:bg-[#0640E5]/20 ring-1 ring-[#0640E5]"
                          : "border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-zinc-950 dark:text-white">{opt.label}</span>
                        <span className="text-[10px] font-mono font-bold text-[#0640E5]">{opt.stage}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Nama Sekolah / Universitas", "School or University")}
                  </label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Contoh: Politeknik Negeri Malang / SMAN 1 Jakarta"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Program Studi / Jurusan / Peminatan", "Study Program or Major")}
                  </label>
                  <input
                    type="text"
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    placeholder="Contoh: D4 Sistem Informasi Bisnis / IPA / TKJ"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Tahun / Perkiraan Tahun Lulus", "Graduation / Expected Year")}
                  </label>
                  <input
                    type="number"
                    min={1980}
                    max={2035}
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="Contoh: 2027"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Kode Institusi Terdaftar (Opsional)", "Institution Code (Optional)")}
                  </label>
                  <input
                    type="text"
                    value={institutionCode}
                    onChange={(e) => setInstitutionCode(e.target.value)}
                    placeholder="Contoh: ITB-CDC atau SMAN1-JKT"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>
              </div>

              {/* Configurable Career Stage Confirmation / Override */}
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    {t("Klasifikasi Career Stage Awal:", "Initial Career Stage Classification:")}{" "}
                    <span className="text-[#0640E5]">{careerStage}</span>
                  </span>
                  <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-zinc-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={customStageOverride}
                      onChange={(e) => setCustomStageOverride(e.target.checked)}
                    />
                    <span>{t("Sesuaikan Tahapan Secara Manual", "Configure Stage Manually")}</span>
                  </label>
                </div>
                {customStageOverride && (
                  <select
                    value={careerStage}
                    onChange={(e) => setCareerStage(e.target.value as CareerStage)}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-bold"
                  >
                    <option value="EXPLORE">EXPLORE: Eksplorasi Minat & Profesi</option>
                    <option value="PLAN">PLAN: Perencanaan Studi & Target</option>
                    <option value="DEVELOP">DEVELOP: Pengembangan Skill & Proyek</option>
                    <option value="TRANSITION">TRANSITION: Kesiapan Portofolio & Kerja</option>
                  </select>
                )}
              </div>
            </div>
          )}

          {/* Career Interests */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white">
                  {t("Langkah 3: Minat & Bidang Karier", "Step 3: Career Interests")}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {t("Tentukan area minat dan bidang profesi yang ingin dieksplorasi.", "Specify your areas of interest and preferred professional fields.")}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Area Minat Utama", "Areas of Interest")}
                </label>
                <input
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="Contoh: Teknologi Informasi, Analisis Data, Desain Produk, Pendidikan"
                  className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Bidang Profesi yang Diminati", "Preferred Professional Fields")}
                </label>
                <input
                  type="text"
                  value={preferredFields}
                  onChange={(e) => setPreferredFields(e.target.value)}
                  placeholder="Contoh: Software Engineering, UI/UX Design, Data Science"
                  className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Ketertarikan Karier Awal / Catatan Eksplorasi", "Initial Career Interests")}
                </label>
                <input
                  type="text"
                  value={initialCareerInterests}
                  onChange={(e) => setInitialCareerInterests(e.target.value)}
                  placeholder="Contoh: Ingin mengetahui peran Product Engineer di industri digital"
                  className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                />
              </div>

              {careers.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Target Profesi Awal dari Katalog O*NET (Opsional)", "Initial Target Occupation from O*NET (Optional)")}
                  </label>
                  <select
                    value={targetCareerId}
                    onChange={(e) => setTargetCareerId(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  >
                    <option value="">-- {t("Belum memilih / Eksplorasi setelah asesmen", "Decide after assessment")} --</option>
                    {careers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.category})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Career Goals */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white">
                  {t("Langkah 4: Tujuan Studi & Karier", "Step 4: Career Goals")}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {t("Merumuskan arah studi, aspirasi profesi, target jangka pendek dan jangka panjang.", "Articulate your study goal, career aspiration, short-term and long-term targets.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Tujuan Studi / Akademik", "Study Goal")}
                  </label>
                  <textarea
                    rows={3}
                    value={studyGoal}
                    onChange={(e) => setStudyGoal(e.target.value)}
                    placeholder="Contoh: Lulus tepat waktu dengan fokus proyek sistem terintegrasi / Masuk jurusan Informatika"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Aspirasi Karier Utama", "Career Aspiration")}
                  </label>
                  <textarea
                    rows={3}
                    value={careerAspiration}
                    onChange={(e) => setCareerAspiration(e.target.value)}
                    placeholder="Contoh: Menjadi Full-Stack Software Engineer yang berdampak pada layanan publik"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Target Jangka Pendek (3–6 Bulan)", "Short-Term Goals (3–6 Months)")}
                  </label>
                  <textarea
                    rows={3}
                    value={shortTermGoal}
                    onChange={(e) => setShortTermGoal(e.target.value)}
                    placeholder="Contoh: Menyelesaikan asesmen RIASEC, membuat 2 proyek web, dan mengikuti program magang"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Target Jangka Panjang (1–3 Tahun)", "Long-Term Goals (1–3 Years)")}
                  </label>
                  <textarea
                    rows={3}
                    value={longTermGoal}
                    onChange={(e) => setLongTermGoal(e.target.value)}
                    placeholder="Contoh: Diterima bekerja di perusahaan teknologi atau meraih beasiswa studi lanjut"
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Skills & Experience */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white">
                  {t("Langkah 5: Keterampilan & Pengalaman Awal", "Step 5: Skills & Experience")}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {t("Catat keahlian saat ini, proyek, pengalaman organisasi/magang, maupun sertifikasi.", "Record existing skills, projects, relevant experiences, and certifications.")}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Keahlian yang Sudah Dimiliki", "Existing Skills")}
                </label>
                <input
                  type="text"
                  value={existingSkills}
                  onChange={(e) => setExistingSkills(e.target.value)}
                  placeholder="Contoh: Python, TypeScript, SQL, Figma, Komunikasi Publik"
                  className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Proyek yang Pernah Dibuat", "Projects")}
                  </label>
                  <textarea
                    rows={3}
                    value={projectsSummary}
                    onChange={(e) => setProjectsSummary(e.target.value)}
                    placeholder="Contoh: Aplikasi manajemen tugas kelas, riset data cuaca lokal..."
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                    {t("Pengalaman Organisasi / Magang / Lomba", "Relevant Experiences")}
                  </label>
                  <textarea
                    rows={3}
                    value={experienceSummary}
                    onChange={(e) => setExperienceSummary(e.target.value)}
                    placeholder="Contoh: Pengurus OSIS / Himpunan Mahasiswa, Magang Web Developer..."
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Sertifikasi (Jika Tersedia)", "Certifications (If Available)")}
                </label>
                <input
                  type="text"
                  value={certificationsSummary}
                  onChange={(e) => setCertificationsSummary(e.target.value)}
                  placeholder="Contoh: BNSP Junior Web Developer, Google Data Analytics"
                  className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 px-4 text-xs"
                />
              </div>
            </div>
          )}

          {/* Confirmation */}
          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-zinc-950 dark:text-white">
                  {t("Langkah 6: Konfirmasi & Tinjau Profil", "Step 6: Confirmation & Review")}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {t(
                    "Periksa kembali seluruh informasi yang Anda isi sebelum dikirim ke profil utama.",
                    "Review all entered details and edit any section before submitting."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-zinc-950 dark:text-white">1. {t("Data Pribadi", "Personal Information")}</span>
                    <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 font-bold text-[#0640E5] hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Nama:", "Name:")}</strong> {fullName || "-"}</p>
                  <p><strong>{t("Lokasi:", "Location:")}</strong> {location || "-"}</p>
                  <p><strong>{t("Telepon:", "Phone:")}</strong> {phone || "-"}</p>
                  <p className="text-zinc-500 line-clamp-2">{bio || "-"}</p>
                </div>

                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-zinc-950 dark:text-white">2. {t("Pendidikan & Stage", "Education & Stage")}</span>
                    <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 font-bold text-[#0640E5] hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Jenjang:", "Level:")}</strong> {educationLevel} · <span className="text-[#0640E5] font-bold">Stage: {careerStage}</span></p>
                  <p><strong>{t("Institusi:", "School/Univ:")}</strong> {schoolName || "-"}</p>
                  <p><strong>{t("Jurusan/Prodi:", "Major:")}</strong> {studyProgram || "-"} ({graduationYear || "-"})</p>
                </div>

                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-zinc-950 dark:text-white">3. {t("Minat Karier", "Career Interests")}</span>
                    <button type="button" onClick={() => setStep(3)} className="inline-flex items-center gap-1 font-bold text-[#0640E5] hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Area Minat:", "Interests:")}</strong> {interests || "-"}</p>
                  <p><strong>{t("Bidang:", "Fields:")}</strong> {preferredFields || "-"}</p>
                  <p><strong>{t("Eksplorasi:", "Initial:")}</strong> {initialCareerInterests || "-"}</p>
                </div>

                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-zinc-950 dark:text-white">4. {t("Tujuan Karier", "Career Goals")}</span>
                    <button type="button" onClick={() => setStep(4)} className="inline-flex items-center gap-1 font-bold text-[#0640E5] hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Tujuan Studi:", "Study:")}</strong> {studyGoal || "-"}</p>
                  <p><strong>{t("Aspirasi:", "Aspiration:")}</strong> {careerAspiration || "-"}</p>
                  <p><strong>{t("Pendek / Panjang:", "Short / Long:")}</strong> {shortTermGoal || "-"} / {longTermGoal || "-"}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-zinc-950 dark:text-white">5. {t("Skill & Pengalaman", "Skills & Experience")}</span>
                  <button type="button" onClick={() => setStep(5)} className="inline-flex items-center gap-1 font-bold text-[#0640E5] hover:underline cursor-pointer">
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
                <p><strong>{t("Keahlian:", "Skills:")}</strong> {existingSkills || "-"}</p>
                <p><strong>{t("Proyek:", "Projects:")}</strong> {projectsSummary || "-"}</p>
                <p><strong>{t("Pengalaman:", "Experience:")}</strong> {experienceSummary || "-"}</p>
                <p><strong>{t("Sertifikasi:", "Certifications:")}</strong> {certificationsSummary || "-"}</p>
              </div>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => saveDraftAndGo(step - 1)}
                  disabled={savingDraft || submitting}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-700 px-5 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{t("Sebelumnya", "Previous")}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => saveDraftAndGo(step)}
                disabled={savingDraft || submitting}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5 text-[#0640E5]" />
                <span>{savingDraft ? t("Menyimpan...", "Saving...") : t("Simpan Draf", "Save Draft")}</span>
              </button>
            </div>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => saveDraftAndGo(step + 1)}
                disabled={savingDraft}
                className="inline-flex items-center gap-2 rounded-full bg-[#0640E5] hover:bg-[#1E40AF] px-6 py-3 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{savingDraft ? t("Menyimpan...", "Saving...") : t("Simpan & Lanjut", "Save & Continue")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#0640E5] hover:bg-[#0369A1] px-7 py-3.5 text-xs font-bold text-white shadow-md transition-colors cursor-pointer disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                <span>
                  {submitting
                    ? t("Menyelesaikan Onboarding...", "Submitting Profile...")
                    : t("Selesaikan & Masuk Dashboard", "Submit & Go to Dashboard")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <OnboardingWizardContent />
    </Suspense>
  );
}
