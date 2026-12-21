"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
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
import {
  DropdownWithCustom,
  MultiSkillChips,
  OnboardingMascotGuide,
} from "@/components/onboarding/GuidedControls";
import { KoriLoadingView } from "@/components/KoriMascot";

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
  const { language, t } = useLanguage();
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
      <KoriLoadingView
        title={t("Kori sedang menyiapkan panduan profilmu…", "Kori is preparing your onboarding guide…")}
        subtitle={t("Memuat langkah terakhir dan preferensimu.", "Loading your latest draft.")}
      />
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

  const customOptionLabel = t("Lainnya (Tulis Sendiri)", "Other (Write Custom)");
  const cities = [
    "Jakarta",
    "Bandung",
    "Surabaya",
    "Malang",
    "Yogyakarta",
    "Semarang",
    "Medan",
    "Makassar",
    "Denpasar",
  ];
  const bioPresets = [
    t(
      "Pelajar aktif yang sedang mengeksplorasi minat & jurusan",
      "Active student exploring interests and majors"
    ),
    t(
      "Siswa SMA/SMK yang menyiapkan studi lanjut atau karier vokasi",
      "High school student preparing for university or vocational track"
    ),
    t(
      "Mahasiswa yang fokus membangun portofolio dan kesiapan magang",
      "University student building portfolio and internship readiness"
    ),
    t(
      "Fresh graduate / lulusan yang menyiapkan transisi kerja",
      "Fresh graduate preparing for industry transition"
    ),
  ];
  const programPresets = [
    "IPA / Saintek",
    "IPS / Soshum",
    "Teknik Komputer & Jaringan (TKJ)",
    "Rekayasa Perangkat Lunak (RPL)",
    "Teknik Informatika / Ilmu Komputer",
    "Sistem Informasi / Bisnis Digital",
    "Desain Komunikasi Visual (DKV)",
    "Manajemen / Bisnis / Akuntansi",
    "Teknik Elektro / Mesin / Industri",
    "Kedokteran / Keperawatan / Kesehatan",
    "Pendidikan / Keguruan",
    t("Umum / Belum Memilih Jurusan", "General / Undecided"),
  ];
  const gradYears = Array.from({ length: 10 }, (_, idx) => String(2024 + idx));
  const interestPresets = [
    "Teknologi & Rekayasa Perangkat Lunak",
    "Data, Kecerdasan Buatan & Analitik",
    "Desain Produk, UI/UX & Kreatif Digital",
    "Bisnis, Manajemen & Kewirausahaan",
    "Keuangan, Perbankan & Akuntansi",
    "Teknik Industri, Energi & Manufaktur",
    "Kesehatan, Bioteknologi & Farmasi",
    "Pendidikan, Psikologi & Layanan Sosial",
    "Komunikasi, Media & Pemasaran Digital",
  ];
  const fieldPresets = [
    "Software & Web Engineering",
    "Data Analytics & Machine Learning",
    "UI/UX Design & Product Management",
    "Cybersecurity & Cloud Infrastructure",
    "Digital Marketing & Business Growth",
    "Finance, Auditing & Consulting",
    "Industrial & Systems Engineering",
    "Education, Research & Counseling",
  ];
  const explorationPresets = [
    t(
      "Membangun aplikasi, sistem digital, atau produk teknologi",
      "Building applications, digital systems, or tech products"
    ),
    t(
      "Menganalisis data, riset, dan pemecahan masalah kompleks",
      "Analyzing data, research, and complex problem solving"
    ),
    t(
      "Merancang visual, pengalaman pengguna, dan konten kreatif",
      "Designing visuals, user experience, and creative content"
    ),
    t(
      "Memimpin tim, mengelola bisnis, atau merancang strategi",
      "Leading teams, managing business, or strategic planning"
    ),
    t(
      "Membantu orang lain melalui edukasi, konseling, atau layanan",
      "Helping people through education, counseling, or service"
    ),
  ];
  const studyGoalPresets = [
    t(
      "Memahami fondasi bidang karier dan memilih jurusan yang tepat",
      "Understand career foundations and select the right major"
    ),
    t(
      "Menguasai keterampilan teknis utama melalui proyek terstruktur",
      "Master core technical skills through structured projects"
    ),
    t(
      "Mempersiapkan seleksi PTN, beasiswa, atau program unggulan",
      "Prepare for university admission or scholarship programs"
    ),
    t(
      "Memperdalam spesialisasi untuk tugas akhir dan sertifikasi profesi",
      "Deepen specialization for final thesis and certifications"
    ),
  ];
  const aspirationPresets = [
    "Software / Full-Stack Product Engineer",
    "Data Analyst / Data Scientist",
    "UI/UX Designer / Product Manager",
    "Business Analyst / Finance Specialist",
    "Industrial / Systems Engineer",
    "Educator / Career Counselor / Researcher",
    "Digital Entrepreneur / Tech Founder",
  ];
  const shortGoalPresets = [
    t(
      "Menuntaskan asesmen RIASEC dan memilih 1 target profesi utama",
      "Finish RIASEC assessment and pick 1 primary career target"
    ),
    t(
      "Menyelesaikan rencana belajar IDP dan 1 hingga 2 proyek portofolio",
      "Complete IDP milestones and 1 to 2 portfolio projects"
    ),
    t(
      "Meraih sertifikasi keahlian dan mendaftar magang atau beasiswa",
      "Earn skill certification and apply for internships or scholarships"
    ),
    t(
      "Memperkuat nilai akademik serta aktif di organisasi atau lomba",
      "Improve academic scores and join student clubs or competitions"
    ),
  ];
  const longGoalPresets = [
    t(
      "Diterima magang atau bekerja di perusahaan teknologi dan industri",
      "Secure internship or full-time engineering/industry role"
    ),
    t(
      "Lolos program studi atau beasiswa universitas impian",
      "Admitted to target university program or scholarship"
    ),
    t(
      "Memiliki Skill Passport lengkap yang divalidasi pembimbing",
      "Build advisor-verified Skill Passport ready for hiring"
    ),
    t(
      "Membangun inovasi atau usaha digital mandiri yang berkelanjutan",
      "Launch independent digital innovation or venture"
    ),
  ];
  const projectPresets = [
    t("Belum ada proyek (siap mulai dari modul DEVELOP)", "No projects yet (ready to start in DEVELOP)"),
    t("Proyek tugas sekolah atau kuliah berbasis tim", "Team school or university coursework project"),
    t("Proyek website, aplikasi, desain, atau riset mandiri", "Independent website, app, design, or research project"),
    t("Karya kompetisi, hackathon, atau karya ilmiah", "Competition, hackathon, or scientific paper output"),
  ];
  const experiencePresets = [
    t("Belum ada pengalaman formal (baru mulai membangun)", "No formal experience yet (just getting started)"),
    t("Aktif di OSIS, Himpunan Mahasiswa, atau UKM kampus", "Active in student council or campus organizations"),
    t("Pernah menjadi panitia acara atau mengikuti perlombaan", "Event committee or competition participant"),
    t("Pernah mengikuti magang, PKL, atau kerja lepas", "Completed internship, vocational placement, or freelance"),
  ];
  const certPresets = [
    t("Belum memiliki sertifikasi resmi", "No official certifications yet"),
    t("Sertifikasi Kompetensi Kejuruan / BNSP / LSP", "Vocational / BNSP Competency Certification"),
    t("Sertifikat Kursus Online (Dicoding, Coursera, Google)", "Online Course Certificate (Dicoding, Coursera, Google)"),
    t("Sertifikat Bootcamp, Pelatihan, atau Olimpiade", "Bootcamp, Workshop, or Olympiad Certificate"),
  ];

  const stageBackdrop =
    step <= 2
      ? "/hero-careerpath-bg.jpg"
      : step <= 4
      ? "/stage-workbench-bg.jpg"
      : "/stage-mentor-bg.jpg";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#09111F] text-white py-8 sm:py-12 px-4">
      <Image
        src={stageBackdrop}
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none object-cover object-center opacity-45 select-none transition-opacity duration-500"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09111F]/78 via-[#09111F]/58 to-[#09111F]"
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none fixed top-0 right-0 h-80 w-80 opacity-60 select-none"
        viewBox="0 0 320 320"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="290" cy="30" r="240" stroke="#93C5FD" strokeOpacity="0.14" strokeWidth="1.2" />
        <circle cx="290" cy="30" r="165" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" />
        <circle cx="290" cy="30" r="95" stroke="#93C5FD" strokeOpacity="0.14" strokeWidth="1" />
        <circle cx="152" cy="122" r="4" fill="#FDE68A" fillOpacity="0.75" />
      </svg>

      <div className="relative z-10 mx-auto max-w-4xl space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/25 px-3 py-1 text-[11px] font-bold text-[#DBEAFE]">
              <Compass className="h-3.5 w-3.5 text-[#93C5FD]" />
              <span>{t("Onboarding Profil Karier", "Career Profile Onboarding")} · {step}/6</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {t("Bangun Profil Awal Perjalanan Kariermu", "Establish Your Career Profile")}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                {t("Kelengkapan", "Completion")}
              </div>
              <div className="text-sm font-black text-white">
                {profileCompletion}%
              </div>
            </div>
            <div className="rounded-2xl border border-[#93C5FD]/30 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/28 to-[#0B1736]/55 backdrop-blur-xl px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#93C5FD]">
                Career Stage
              </div>
              <div className="text-sm font-black text-[#FDE68A]">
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
                    ? "border-[#93C5FD]/60 bg-[#0640E5]/45 text-white shadow-sm"
                    : isDone
                    ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                    : "border-white/12 bg-[#0F1B33]/75 text-white/65 hover:border-white/30 hover:text-white"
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
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/15 p-4 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2">
              <MailCheck className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                {verifyPending
                  ? t(`Email (${userEmail}) menunggu verifikasi.`, `Email (${userEmail}) verification pending.`)
                  : t(`Alamat email (${userEmail}) belum terverifikasi.`, `Email (${userEmail}) not yet verified.`)}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0 font-bold">
              <button type="button" onClick={handleResendVerify} className="text-[#93C5FD] hover:text-white hover:underline cursor-pointer">
                {t("Kirim Ulang Link", "Resend Link")}
              </button>
              {devVerifyLink && (
                <Link href={devVerifyLink} className="inline-flex items-center gap-1 text-emerald-300 hover:underline">
                  <span>Verifikasi (Dev)</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-6 sm:p-9 shadow-2xl space-y-6">
          <OnboardingMascotGuide
            step={step}
            careerStage={careerStage}
            isIndonesian={language === "id"}
          />
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {draftSavedMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>{draftSavedMsg}</span>
            </div>
          )}

          {/* Personal Information */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {t("Langkah 1: Informasi Pribadi", "Step 1: Personal Information")}
                </h2>
                <p className="text-xs text-white/65 mt-1">
                  {t("Identitas personal Anda untuk personalisasi mentoring dan portofolio.", "Your personal details for mentoring and portfolio identity.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-fullname" className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("Nama Lengkap *", "Full Name *")}
                  </label>
                  <input
                    id="onb-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("Nama lengkap Anda", "Your full name")}
                    className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="onb-avatar" className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("URL Foto Profil (Opsional)", "Profile Picture URL (Optional)")}
                  </label>
                  <input
                    id="onb-avatar"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="onb-phone" className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("Nomor Telepon / WhatsApp", "Phone Number")}
                  </label>
                  <input
                    id="onb-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F] transition-colors"
                  />
                </div>

                <DropdownWithCustom
                  id="onb-location"
                  label={t("Kota / Domisili", "City / Location")}
                  value={location}
                  options={cities}
                  selectPlaceholder={t("Pilih kota domisili", "Select your city")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Tulis nama kota / kabupaten", "Enter city / regency")}
                  onChange={setLocation}
                />
              </div>

              <DropdownWithCustom
                id="onb-bio"
                label={t("Ringkasan Diri / Latar Belakang Singkat", "Short Personal Bio")}
                value={bio}
                options={bioPresets}
                selectPlaceholder={t("Pilih deskripsi diri yang paling sesuai", "Choose closest background summary")}
                customOptionLabel={customOptionLabel}
                customPlaceholder={t("Ceritakan singkat latar belakang belajar dan ketertarikanmu...", "Write your brief background summary...")}
                onChange={setBio}
              />
            </div>
          )}

          {/* Education Profile */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {t("Langkah 2: Profil Pendidikan & Tahapan Karier", "Step 2: Education Profile & Career Stage")}
                </h2>
                <p className="text-xs text-white/65 mt-1">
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
                          ? "border-[#93C5FD]/60 bg-[#0640E5]/35 ring-1 ring-[#5B83F6]"
                          : "border-white/12 bg-white/5 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{opt.label}</span>
                        <span className="text-[10px] font-mono font-bold text-[#FDE68A]">{opt.stage}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("Nama Sekolah / Universitas", "School or University")}
                  </label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Contoh: Politeknik Negeri Malang / SMAN 1 Jakarta"
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-3 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6]"
                  />
                </div>

                <DropdownWithCustom
                  id="onb-program"
                  label={t("Program Studi / Jurusan / Peminatan", "Study Program or Major")}
                  value={studyProgram}
                  options={programPresets}
                  selectPlaceholder={t("Pilih jurusan atau peminatan", "Select major or track")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Contoh: D4 Sistem Informasi Bisnis / IPA / TKJ", "Enter your study program")}
                  onChange={setStudyProgram}
                />

                <div>
                  <label htmlFor="onb-gradyear" className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("Tahun / Perkiraan Tahun Lulus", "Graduation / Expected Year")}
                  </label>
                  <select
                    id="onb-gradyear"
                    value={gradYears.includes(graduationYear) ? graduationYear : ""}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/80 py-2.5 px-3.5 text-xs text-white focus:border-[#5B83F6] cursor-pointer"
                  >
                    <option value="">-- {t("Pilih tahun lulus", "Select graduation year")} --</option>
                    {gradYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("Kode Institusi Terdaftar (Opsional)", "Institution Code (Optional)")}
                  </label>
                  <input
                    type="text"
                    value={institutionCode}
                    onChange={(e) => setInstitutionCode(e.target.value)}
                    placeholder="Contoh: ITB-CDC atau SMAN1-JKT"
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-3 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6]"
                  />
                </div>
              </div>

              {/* Configurable Career Stage Confirmation / Override */}
              <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">
                    {t("Klasifikasi Career Stage Awal:", "Initial Career Stage Classification:")}{" "}
                    <span className="text-[#FDE68A]">{careerStage}</span>
                  </span>
                  <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={customStageOverride}
                      onChange={(e) => setCustomStageOverride(e.target.checked)}
                      className="rounded border-white/30 bg-[#09111F] text-[#0640E5]"
                    />
                    <span>{t("Sesuaikan Tahapan Secara Manual", "Configure Stage Manually")}</span>
                  </label>
                </div>
                {customStageOverride && (
                  <select
                    value={careerStage}
                    onChange={(e) => setCareerStage(e.target.value as CareerStage)}
                    className="w-full rounded-xl border border-white/18 bg-[#09111F]/80 px-3 py-2 text-xs font-bold text-white focus:border-[#5B83F6]"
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
                <h2 className="text-xl font-bold text-white">
                  {t("Langkah 3: Minat & Bidang Karier", "Step 3: Career Interests")}
                </h2>
                <p className="text-xs text-white/65 mt-1">
                  {t("Tentukan area minat dan bidang profesi yang ingin dieksplorasi.", "Specify your areas of interest and preferred professional fields.")}
                </p>
              </div>

              <DropdownWithCustom
                id="onb-interests"
                label={t("Area Minat Utama", "Areas of Interest")}
                value={interests}
                options={interestPresets}
                selectPlaceholder={t("Pilih area minat utama", "Select primary interest area")}
                customOptionLabel={customOptionLabel}
                customPlaceholder={t("Tulis area minatmu", "Enter your interest area")}
                onChange={setInterests}
              />

              <DropdownWithCustom
                id="onb-fields"
                label={t("Bidang Profesi yang Diminati", "Preferred Professional Fields")}
                value={preferredFields}
                options={fieldPresets}
                selectPlaceholder={t("Pilih bidang profesi yang diinginkan", "Select preferred career field")}
                customOptionLabel={customOptionLabel}
                customPlaceholder={t("Tulis bidang profesi yang diminati", "Enter preferred field")}
                onChange={setPreferredFields}
              />

              <DropdownWithCustom
                id="onb-initial-career"
                label={t("Ketertarikan Karier Awal / Gaya Eksplorasi", "Initial Career Interests")}
                value={initialCareerInterests}
                options={explorationPresets}
                selectPlaceholder={t("Pilih aktivitas kerja yang paling menarik", "Pick what excites you most")}
                customOptionLabel={customOptionLabel}
                customPlaceholder={t("Tulis ide karier awalmu", "Describe your initial career interest")}
                onChange={setInitialCareerInterests}
              />

              {careers.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-white/85 mb-1.5">
                    {t("Target Profesi Awal dari Katalog O*NET (Opsional)", "Initial Target Occupation from O*NET (Optional)")}
                  </label>
                  <select
                    value={targetCareerId}
                    onChange={(e) => setTargetCareerId(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-3 px-4 text-xs text-white focus:border-[#5B83F6]"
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
                <h2 className="text-xl font-bold text-white">
                  {t("Langkah 4: Tujuan Studi & Karier", "Step 4: Career Goals")}
                </h2>
                <p className="text-xs text-white/65 mt-1">
                  {t("Merumuskan arah studi, aspirasi profesi, target jangka pendek dan jangka panjang.", "Articulate your study goal, career aspiration, short-term and long-term targets.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DropdownWithCustom
                  id="onb-study-goal"
                  label={t("Tujuan Studi / Akademik", "Study Goal")}
                  value={studyGoal}
                  options={studyGoalPresets}
                  selectPlaceholder={t("Pilih fokus belajar utamamu", "Select study goal")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Tulis tujuan studimu", "Enter your study goal")}
                  onChange={setStudyGoal}
                />

                <DropdownWithCustom
                  id="onb-aspiration"
                  label={t("Aspirasi Karier Utama", "Career Aspiration")}
                  value={careerAspiration}
                  options={aspirationPresets}
                  selectPlaceholder={t("Pilih peran karier jangka panjang", "Select career aspiration")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Tulis aspirasi kariermu", "Enter career aspiration")}
                  onChange={setCareerAspiration}
                />

                <DropdownWithCustom
                  id="onb-short-goal"
                  label={t("Target Jangka Pendek (3–6 Bulan)", "Short-Term Goals (3–6 Months)")}
                  value={shortTermGoal}
                  options={shortGoalPresets}
                  selectPlaceholder={t("Pilih target terdekatmu", "Select short-term goal")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Tulis target 3–6 bulanmu", "Enter short-term goal")}
                  onChange={setShortTermGoal}
                />

                <DropdownWithCustom
                  id="onb-long-goal"
                  label={t("Target Jangka Panjang (1–3 Tahun)", "Long-Term Goals (1–3 Years)")}
                  value={longTermGoal}
                  options={longGoalPresets}
                  selectPlaceholder={t("Pilih visi 1–3 tahun ke depan", "Select long-term goal")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Tulis target jangka panjangmu", "Enter long-term goal")}
                  onChange={setLongTermGoal}
                />
              </div>
            </div>
          )}

          {/* Skills & Experience */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {t("Langkah 5: Keterampilan & Pengalaman Awal", "Step 5: Skills & Experience")}
                </h2>
                <p className="text-xs text-white/65 mt-1">
                  {t("Catat keahlian saat ini, proyek, pengalaman organisasi/magang, maupun sertifikasi.", "Record existing skills, projects, relevant experiences, and certifications.")}
                </p>
              </div>

              <MultiSkillChips
                label={t("Keahlian yang Sudah Dimiliki", "Existing Skills")}
                value={existingSkills}
                presets={[
                  "Python",
                  "JavaScript / TypeScript",
                  "SQL & Database",
                  "UI/UX & Figma",
                  "Analisis Data / Excel",
                  "Desain Grafis / Video",
                  "Public Speaking",
                  "Kepemimpinan Tim",
                  "Manajemen Proyek",
                ]}
                customPlaceholder={t("Tambah keahlian lain lalu tekan Enter atau Tambah", "Add custom skill and press Enter")}
                onChange={setExistingSkills}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DropdownWithCustom
                  id="onb-projects"
                  label={t("Proyek yang Pernah Dibuat", "Projects")}
                  value={projectsSummary}
                  options={projectPresets}
                  selectPlaceholder={t("Pilih riwayat proyek saat ini", "Select project status")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Ceritakan proyek yang pernah dibuat", "Describe your projects")}
                  onChange={setProjectsSummary}
                />

                <DropdownWithCustom
                  id="onb-experience"
                  label={t("Pengalaman Organisasi / Magang / Lomba", "Relevant Experiences")}
                  value={experienceSummary}
                  options={experiencePresets}
                  selectPlaceholder={t("Pilih pengalaman utamamu", "Select experience")}
                  customOptionLabel={customOptionLabel}
                  customPlaceholder={t("Tulis pengalaman organisasi / magang", "Describe your experience")}
                  onChange={setExperienceSummary}
                />
              </div>

              <DropdownWithCustom
                id="onb-certs"
                label={t("Sertifikasi (Jika Tersedia)", "Certifications (If Available)")}
                value={certificationsSummary}
                options={certPresets}
                selectPlaceholder={t("Pilih status sertifikasi", "Select certification status")}
                customOptionLabel={customOptionLabel}
                customPlaceholder={t("Contoh: BNSP Junior Web Developer, Google Data Analytics", "Enter certification title")}
                onChange={setCertificationsSummary}
              />
            </div>
          )}

          {/* Confirmation */}
          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {t("Langkah 6: Konfirmasi & Tinjau Profil", "Step 6: Confirmation & Review")}
                </h2>
                <p className="text-xs text-white/65 mt-1">
                  {t(
                    "Periksa kembali seluruh informasi yang Anda isi sebelum dikirim ke profil utama.",
                    "Review all entered details and edit any section before submitting."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-white/80">
                <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">1. {t("Data Pribadi", "Personal Information")}</span>
                    <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Nama:", "Name:")}</strong> {fullName || "-"}</p>
                  <p><strong>{t("Lokasi:", "Location:")}</strong> {location || "-"}</p>
                  <p><strong>{t("Telepon:", "Phone:")}</strong> {phone || "-"}</p>
                  <p className="text-white/55 line-clamp-2">{bio || "-"}</p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">2. {t("Pendidikan & Stage", "Education & Stage")}</span>
                    <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Jenjang:", "Level:")}</strong> {educationLevel} · <span className="text-[#FDE68A] font-bold">Stage: {careerStage}</span></p>
                  <p><strong>{t("Institusi:", "School/Univ:")}</strong> {schoolName || "-"}</p>
                  <p><strong>{t("Jurusan/Prodi:", "Major:")}</strong> {studyProgram || "-"} ({graduationYear || "-"})</p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">3. {t("Minat Karier", "Career Interests")}</span>
                    <button type="button" onClick={() => setStep(3)} className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Area Minat:", "Interests:")}</strong> {interests || "-"}</p>
                  <p><strong>{t("Bidang:", "Fields:")}</strong> {preferredFields || "-"}</p>
                  <p><strong>{t("Eksplorasi:", "Initial:")}</strong> {initialCareerInterests || "-"}</p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">4. {t("Tujuan Karier", "Career Goals")}</span>
                    <button type="button" onClick={() => setStep(4)} className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline cursor-pointer">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p><strong>{t("Tujuan Studi:", "Study:")}</strong> {studyGoal || "-"}</p>
                  <p><strong>{t("Aspirasi:", "Aspiration:")}</strong> {careerAspiration || "-"}</p>
                  <p><strong>{t("Pendek / Panjang:", "Short / Long:")}</strong> {shortTermGoal || "-"} / {longTermGoal || "-"}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/5 p-4 text-xs text-white/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">5. {t("Skill & Pengalaman", "Skills & Experience")}</span>
                  <button type="button" onClick={() => setStep(5)} className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline cursor-pointer">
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
          <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => saveDraftAndGo(step - 1)}
                  disabled={savingDraft || submitting}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{t("Sebelumnya", "Previous")}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => saveDraftAndGo(step)}
                disabled={savingDraft || submitting}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer transition-colors"
              >
                <Save className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span>{savingDraft ? t("Menyimpan...", "Saving...") : t("Simpan Draf", "Save Draft")}</span>
              </button>
            </div>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => saveDraftAndGo(step + 1)}
                disabled={savingDraft}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-3 text-xs font-semibold text-[#09111F] shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{savingDraft ? t("Menyimpan...", "Saving...") : t("Simpan & Lanjut", "Save & Continue")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-7 py-3.5 text-xs font-semibold text-[#09111F] shadow-md transition-colors cursor-pointer disabled:opacity-50"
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
