"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Building,
  Lock,
  Save,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Bot,
  ArrowRight,
  Target,
  KeyRound,
  History,
  Sliders,
} from "lucide-react";
import AccountHistoryTab from "@/components/profile/AccountHistoryTab";
import AccountSettingsTab from "@/components/profile/AccountSettingsTab";
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";

interface ProfileData {
  id: string;
  email: string;
  full_name: string;
  role: "STUDENT" | "MENTOR" | "INSTITUTION_ADMIN" | "PLATFORM_ADMIN";
  avatar_url?: string | null;
  email_verified?: number | boolean;
  created_at: string;
  education_level?: string;
  career_stage?: "EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION";
  career_maturity?: string;
  career_maturity_score?: number;
  profile_completion?: number;
  onboarding_completed?: number;
  target_career_id?: string | null;
  target_career_title?: string | null;
  target_career_category?: string | null;
  bio?: string | null;
  phone?: string | null;
  location?: string | null;
  school_name?: string | null;
  study_program?: string | null;
  graduation_year?: number | null;
  interests?: string | null;
  preferred_fields?: string | null;
  initial_career_interests?: string | null;
  study_goal?: string | null;
  career_aspiration?: string | null;
  short_term_goal?: string | null;
  long_term_goal?: string | null;
  existing_skills?: string | null;
  projects_summary?: string | null;
  experience_summary?: string | null;
  certifications_summary?: string | null;
  is_public?: number;
  institution?: {
    institution_name: string;
    institution_code: string;
    institution_type: string;
    member_role: string;
    student_id_number?: string;
  } | null;
  recentActivity?: Array<{
    action: string;
    resource: string;
    created_at: string;
  }>;
}

interface CareerOption {
  id: string;
  title: string;
  category: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [careers, setCareers] = useState<CareerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "history" | "settings">("profile");
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [educationLevel, setEducationLevel] = useState("SMA");
  const [careerStage, setCareerStage] = useState<"EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION">("PLAN");
  const [schoolName, setSchoolName] = useState("");
  const [studyProgram, setStudyProgram] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [interests, setInterests] = useState("");
  const [preferredFields, setPreferredFields] = useState("");
  const [initialCareerInterests, setInitialCareerInterests] = useState("");
  const [studyGoal, setStudyGoal] = useState("");
  const [careerAspiration, setCareerAspiration] = useState("");
  const [shortTermGoal, setShortTermGoal] = useState("");
  const [longTermGoal, setLongTermGoal] = useState("");
  const [existingSkills, setExistingSkills] = useState("");
  const [projectsSummary, setProjectsSummary] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [certificationsSummary, setCertificationsSummary] = useState("");
  const [targetCareerId, setTargetCareerId] = useState("");
  const [institutionCode, setInstitutionCode] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  // Password change state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [profileRes, careersRes] = await Promise.all([
          fetch("/api/auth/profile"),
          fetch("/api/careers"),
        ]);

        if (!profileRes.ok) {
          if (profileRes.status === 401) {
            router.push("/login?error=unauthorized&next=/profile");
            return;
          }
          setErrorMsg("Gagal memuat profil pengguna.");
        } else {
          const data = await profileRes.json();
          if (data.profile) {
            setProfile(data.profile);
            setFullName(data.profile.full_name || "");
            setAvatarUrl(data.profile.avatar_url || "");
            setAvatarFailed(false);
            setPhone(data.profile.phone || "");
            setLocation(data.profile.location || "");
            setBio(data.profile.bio || "");
            setEducationLevel(data.profile.education_level || "SMA");
            setCareerStage(data.profile.career_stage || "PLAN");
            setSchoolName(data.profile.school_name || "");
            setStudyProgram(data.profile.study_program || "");
            setGraduationYear(
              data.profile.graduation_year ? String(data.profile.graduation_year) : ""
            );
            setInterests(data.profile.interests || "");
            setPreferredFields(data.profile.preferred_fields || "");
            setInitialCareerInterests(data.profile.initial_career_interests || "");
            setStudyGoal(data.profile.study_goal || "");
            setCareerAspiration(data.profile.career_aspiration || "");
            setShortTermGoal(data.profile.short_term_goal || "");
            setLongTermGoal(data.profile.long_term_goal || "");
            setExistingSkills(data.profile.existing_skills || "");
            setProjectsSummary(data.profile.projects_summary || "");
            setExperienceSummary(data.profile.experience_summary || "");
            setCertificationsSummary(data.profile.certifications_summary || "");
            setTargetCareerId(data.profile.target_career_id || "");
            setIsPublic(data.profile.is_public === 1);
          }
        }

        if (careersRes.ok) {
          const cData = await careersRes.json();
          setCareers(cData.careers || []);
        }

        if (typeof window !== "undefined") {
          const requestedTab = new URLSearchParams(window.location.search).get("tab");
          if (requestedTab === "history" || requestedTab === "settings") {
            setActiveTab(requestedTab);
          }
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        setErrorMsg("Terjadi gangguan saat mengambil data profil.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

  useEffect(() => {
    if (!logoutConfirmOpen) return;
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape" && !loggingOut) {
        setLogoutConfirmOpen(false);
      }
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [logoutConfirmOpen, loggingOut]);

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          avatarUrl: avatarUrl.trim() || null,
          phone,
          location,
          bio,
          educationLevel,
          careerStage,
          schoolName,
          studyProgram,
          graduationYear: graduationYear.trim() ? Number(graduationYear) : null,
          interests,
          preferredFields,
          initialCareerInterests,
          studyGoal,
          careerAspiration,
          shortTermGoal,
          longTermGoal,
          existingSkills,
          projectsSummary,
          experienceSummary,
          certificationsSummary,
          targetCareerId: targetCareerId || null,
          institutionCode: institutionCode.trim() || undefined,
          isPublic: isPublic ? 1 : 0,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg("Profil akun berhasil diperbarui.");
        setProfile(data.profile);
        setAvatarFailed(false);
        setTimeout(() => setSuccessMsg(null), 4000);
      } else {
        setErrorMsg(data.error || "Gagal memperbarui profil akun.");
      }
    } catch (err) {
      console.error("Profile submit error:", err);
      setErrorMsg("Terjadi kesalahan saat menyimpan pembaruan profil.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ text: "Konfirmasi kata sandi baru tidak sesuai.", isError: true });
      return;
    }

    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordMsg({ text: "Kata sandi baru minimal 8 karakter dan mengombinasikan huruf serta angka.", isError: true });
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordMsg({ text: "Kata sandi berhasil diperbarui dengan aman.", isError: false });
        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setTimeout(() => setPasswordMsg(null), 4000);
      } else {
        setPasswordMsg({ text: data.error || "Gagal memperbarui kata sandi.", isError: true });
      }
    } catch (err) {
      console.error("Password change error:", err);
      setPasswordMsg({ text: "Terjadi kesalahan internal saat memperbarui kata sandi.", isError: true });
    } finally {
      setPasswordSaving(false);
    }
  }

  function handleLogout() {
    setLogoutConfirmOpen(true);
  }

  async function confirmLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      try {
        localStorage.removeItem("careerpath_grand_design_result");
      } catch {
        // Ignore storage unavailable errors
      }
      setLogoutConfirmOpen(false);
      setLoggingOut(false);
      window.location.replace("/");
    }
  }

  if (loading) {
    return (
      <KoriLoadingView
        title="Kori sedang memuat profil & pengaturanmu…"
        subtitle="Mengambil riwayat aktivitas dan preferensi akun."
      />
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#09111F] text-white mx-auto px-4 py-20 sm:px-6 font-sans text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h2 className="mt-4 text-lg font-bold text-white">Sesi Akun Tidak Ditemukan</h2>
        <p className="mt-2 text-xs text-white/60">Silakan masuk ke akun Anda terlebih dahulu.</p>
        <Link
          href="/login"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F]"
        >
          Masuk ke Akun
        </Link>
      </div>
    );
  }

  const roleLabels: Record<string, string> = {
    STUDENT: "Pelajar / Mahasiswa",
    MENTOR: "Mentor Profesional",
    INSTITUTION_ADMIN: "Pengelola Institusi",
    PLATFORM_ADMIN: "Platform Superadmin",
  };

  const eduLabels: Record<string, string> = {
    SMP: "SMP / MTs",
    SMA: "SMA / MA",
    SMK: "SMK Vokasi",
    MA: "Madrasah Aliyah",
    MAHASISWA: "Mahasiswa S1/D4",
    MAHASISWA_AKHIR: "Mahasiswa Tingkat Akhir",
    UMUM: "Umum / Profesional",
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#09111F] text-white font-sans selection:bg-[#0640E5] selection:text-white py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <KoriCompanionBanner
          badge="Kori · Akun"
          step={6}
          message="Jaga data pendidikan, preferensi AI Mentor, dan pengaturan notifikasimu tetap akurat di sini."
        />
      </div>
      {/* Top Breadcrumb & Actions */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-white/55">
            <Link href="/dashboard" className="hover:text-[#93C5FD]">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-white font-bold">Profil &amp; Pengaturan Akun</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-white">
            Pengaturan Akun Pengguna
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard"
            className="rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-4 py-2 text-xs font-bold text-white transition-colors"
          >
            Kembali ke Dashboard
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-200 hover:bg-red-500/25 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>

      {/* Profile Header Hero Card */}
      <div className="mb-8 rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-[#09111F]/80 text-white font-bold text-2xl">
            {profile.avatar_url && /^https?:\/\//i.test(profile.avatar_url) && !avatarFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={`Foto profil ${profile.full_name}`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              profile.full_name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()
            )}
            <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-[#09111F] bg-emerald-400" />
          </div>

          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {profile.full_name}
              </h2>
              <span className="rounded-full bg-[#0640E5]/35 border border-[#93C5FD]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#DBEAFE]">
                {roleLabels[profile.role] || profile.role}
              </span>
              {profile.education_level && (
                <span className="rounded-full bg-white/10 border border-white/16 px-2.5 py-0.5 text-[11px] font-bold text-white/85">
                  {eduLabels[profile.education_level] || profile.education_level}
                </span>
              )}
            </div>

            <p className="text-xs text-white/65">
              {profile.email} • Terdaftar sejak{" "}
              {new Date(profile.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            {profile.bio && (
              <p className="text-xs text-white/80 max-w-2xl leading-relaxed pt-1">
                {profile.bio}
              </p>
            )}
          </div>

          {/* Quick Metrics */}
          {profile.role === "STUDENT" && (
            <div className="flex flex-wrap items-center gap-3 sm:border-l sm:border-white/15 sm:pl-6">
              <div className="text-center rounded-2xl bg-white/8 border border-white/14 p-3">
                <span className="text-[10px] uppercase font-bold text-white/60 block tracking-wider">
                  Career Stage
                </span>
                <span className="text-base font-black text-white block">
                  {profile.career_stage || "EXPLORE"}
                </span>
                <span className="text-[10px] text-white/65 font-mono">
                  Profil: {profile.profile_completion ?? 0}%
                </span>
              </div>

              <div className="text-center rounded-2xl bg-[#0640E5]/30 border border-[#93C5FD]/35 p-3">
                <span className="text-[10px] uppercase font-bold text-[#DBEAFE] block tracking-wider">
                  Maturity (Bukti)
                </span>
                <span className="text-base font-black text-white block">
                  {profile.career_maturity || "EXPLORE"}
                </span>
                <span className="text-[10px] text-[#93C5FD] font-mono">
                  Skor: {profile.career_maturity_score || 0}%
                </span>
              </div>

              <Link
                href="/onboarding"
                className="rounded-full border border-white/20 bg-white/10 hover:bg-white/20 px-4 py-2 text-[11px] font-bold text-white transition-colors"
              >
                Wizard Onboarding
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Notification Alerts */}
      {successMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-semibold text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Account Management Tabs */}
      <div
        role="tablist"
        aria-label="Bagian Pengelolaan Akun"
        className="mb-6 flex flex-wrap items-center gap-2 border-b border-white/12 pb-3"
      >
        {[
          { id: "profile" as const, label: "Profil & Edukasi", icon: User },
          { id: "history" as const, label: "Riwayat 6 Modul", icon: History },
          { id: "settings" as const, label: "Pengaturan, Privasi & Notifikasi", icon: Sliders },
        ].map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                selected
                  ? "bg-[#EFF6FF] text-[#09111F]"
                  : "bg-white/6 text-white/80 border border-white/16 hover:bg-white/12"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "history" ? (
        <AccountHistoryTab />
      ) : activeTab === "settings" ? (
        <AccountSettingsTab
          onRequestLogout={() => setLogoutConfirmOpen(true)}
          onPublicVisibilitySynced={(nextPublic) => setIsPublic(nextPublic)}
        />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Profile Form (2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl">
            <div className="flex items-center gap-2.5 pb-5 border-b border-white/12 mb-6">
              <User className="h-5 w-5 text-[#93C5FD]" />
              <div>
                <h3 className="text-base font-bold text-white">
                  Informasi Profil Pengguna
                </h3>
                <p className="text-xs text-white/55">
                  Perbarui identitas, kontak, dan bio deskripsi diri Anda.
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-fullname" className="block text-xs font-bold text-white/85 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    id="profile-fullname"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-email" className="block text-xs font-bold text-white/85 mb-1.5">
                    {Boolean(Number(profile.email_verified ?? 0))
                      ? "Alamat Email (Terverifikasi)"
                      : "Alamat Email (Belum Terverifikasi)"}
                  </label>
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    disabled
                    value={profile.email}
                    className="w-full rounded-[10px] border border-white/12 bg-white/5 py-2.5 px-4 text-xs text-white/50 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-phone" className="block text-xs font-bold text-white/85 mb-1.5">
                    Nomor WhatsApp / Telepon
                  </label>
                  <input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Contoh: 08123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-edu-level" className="block text-xs font-bold text-white/85 mb-1.5">
                    Jenjang Pendidikan
                  </label>
                  <select
                    id="profile-edu-level"
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white focus:border-[#5B83F6] focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="SMP">SMP / MTs (Eksplorasi Awal)</option>
                    <option value="SMA">SMA / MA (Peminatan Akademik)</option>
                    <option value="SMK">SMK (Peminatan Vokasi / Kejuruan)</option>
                    <option value="MAHASISWA">Mahasiswa (Semester 1 - 6)</option>
                    <option value="MAHASISWA_AKHIR">Mahasiswa Tingkat Akhir / Skripsi</option>
                    <option value="UMUM">Umum / Profesional</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-location" className="block text-xs font-bold text-white/85 mb-1.5">
                    Kota / Domisili
                  </label>
                  <input
                    id="profile-location"
                    name="location"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="Contoh: Malang, Jawa Timur"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-avatar-url" className="block text-xs font-bold text-white/85 mb-1.5">
                    URL Foto Profil (Opsional)
                  </label>
                  <input
                    id="profile-avatar-url"
                    name="avatarUrl"
                    type="url"
                    autoComplete="photo"
                    placeholder="https://..."
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="profile-school-name" className="block text-xs font-bold text-white/85 mb-1.5">
                    Sekolah / Universitas
                  </label>
                  <input
                    id="profile-school-name"
                    name="schoolName"
                    type="text"
                    autoComplete="organization"
                    placeholder="Nama sekolah / kampus"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-study-program" className="block text-xs font-bold text-white/85 mb-1.5">
                    Program Studi / Jurusan
                  </label>
                  <input
                    id="profile-study-program"
                    name="studyProgram"
                    type="text"
                    placeholder="Contoh: Informatika / IPA"
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-grad-year" className="block text-xs font-bold text-white/85 mb-1.5">
                    Tahun / Target Lulus
                  </label>
                  <input
                    id="profile-grad-year"
                    name="graduationYear"
                    type="number"
                    min={1980}
                    max={2035}
                    placeholder="2027"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-career-stage" className="block text-xs font-bold text-white/85 mb-1.5">
                  Klasifikasi Tahapan Karier (Career Stage)
                </label>
                <select
                  id="profile-career-stage"
                  name="careerStage"
                  value={careerStage}
                  onChange={(e) =>
                    setCareerStage(e.target.value as "EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION")
                  }
                  className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white focus:border-[#5B83F6] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="EXPLORE">EXPLORE: Eksplorasi Minat &amp; Profesi</option>
                  <option value="PLAN">PLAN: Pilihan Studi &amp; Target Karier</option>
                  <option value="DEVELOP">DEVELOP: Skill Gap, Proyek &amp; Magang</option>
                  <option value="TRANSITION">TRANSITION: Portofolio &amp; Kesiapan Kerja</option>
                </select>
              </div>

              <div>
                <label htmlFor="profile-bio" className="block text-xs font-bold text-white/85 mb-1.5">
                  Bio / Deskripsi Singkat Diri
                </label>
                <textarea
                  id="profile-bio"
                  name="bio"
                  rows={3}
                  placeholder="Ceritakan latar belakang minat, keahlian, atau tujuan karier Anda..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 p-3.5 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label htmlFor="profile-interests" className="block text-xs font-bold text-white/85 mb-1.5">
                  Minat &amp; Kata Kunci Karier (Pisahkan dengan koma)
                </label>
                <input
                  id="profile-interests"
                  name="interests"
                  type="text"
                  placeholder="Contoh: Machine Learning, Cloud Architecture, Data Analytics, Fintech"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-preferred-fields" className="block text-xs font-bold text-white/85 mb-1.5">
                    Bidang Profesi yang Diminati
                  </label>
                  <input
                    id="profile-preferred-fields"
                    name="preferredFields"
                    type="text"
                    placeholder="Contoh: Software Engineering, Data Science"
                    value={preferredFields}
                    onChange={(e) => setPreferredFields(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-initial-interests" className="block text-xs font-bold text-white/85 mb-1.5">
                    Ketertarikan Karier Awal
                  </label>
                  <input
                    id="profile-initial-interests"
                    name="initialCareerInterests"
                    type="text"
                    placeholder="Catatan eksplorasi awal"
                    value={initialCareerInterests}
                    onChange={(e) => setInitialCareerInterests(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-study-goal" className="block text-xs font-bold text-white/85 mb-1.5">
                    Tujuan Studi
                  </label>
                  <input
                    id="profile-study-goal"
                    name="studyGoal"
                    type="text"
                    placeholder="Target studi lanjut / kelulusan"
                    value={studyGoal}
                    onChange={(e) => setStudyGoal(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-aspiration" className="block text-xs font-bold text-white/85 mb-1.5">
                    Aspirasi Karier Utama
                  </label>
                  <input
                    id="profile-aspiration"
                    name="careerAspiration"
                    type="text"
                    placeholder="Profesi / dampak karier yang dituju"
                    value={careerAspiration}
                    onChange={(e) => setCareerAspiration(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-short-term" className="block text-xs font-bold text-white/85 mb-1.5">
                    Target Jangka Pendek
                  </label>
                  <input
                    id="profile-short-term"
                    name="shortTermGoal"
                    type="text"
                    placeholder="Target 3–6 bulan ke depan"
                    value={shortTermGoal}
                    onChange={(e) => setShortTermGoal(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-long-term" className="block text-xs font-bold text-white/85 mb-1.5">
                    Target Jangka Panjang
                  </label>
                  <input
                    id="profile-long-term"
                    name="longTermGoal"
                    type="text"
                    placeholder="Target 1–3 tahun ke depan"
                    value={longTermGoal}
                    onChange={(e) => setLongTermGoal(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-existing-skills" className="block text-xs font-bold text-white/85 mb-1.5">
                    Keahlian Saat Ini
                  </label>
                  <input
                    id="profile-existing-skills"
                    name="existingSkills"
                    type="text"
                    placeholder="Contoh: Python, SQL, Figma"
                    value={existingSkills}
                    onChange={(e) => setExistingSkills(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-certifications" className="block text-xs font-bold text-white/85 mb-1.5">
                    Sertifikasi (Jika Tersedia)
                  </label>
                  <input
                    id="profile-certifications"
                    name="certificationsSummary"
                    type="text"
                    placeholder="Contoh: BNSP Web Developer"
                    value={certificationsSummary}
                    onChange={(e) => setCertificationsSummary(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-projects" className="block text-xs font-bold text-white/85 mb-1.5">
                    Ringkasan Proyek
                  </label>
                  <textarea
                    id="profile-projects"
                    name="projectsSummary"
                    rows={2}
                    placeholder="Proyek yang pernah dikerjakan"
                    value={projectsSummary}
                    onChange={(e) => setProjectsSummary(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 p-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="profile-experience" className="block text-xs font-bold text-white/85 mb-1.5">
                    Pengalaman Relevan
                  </label>
                  <textarea
                    id="profile-experience"
                    name="experienceSummary"
                    rows={2}
                    placeholder="Organisasi, magang, atau perlombaan"
                    value={experienceSummary}
                    onChange={(e) => setExperienceSummary(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 p-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-target-career" className="block text-xs font-bold text-white/85 mb-1.5">
                  Target Okupasi / Karier Idaman
                </label>
                <select
                  id="profile-target-career"
                  name="targetCareerId"
                  value={targetCareerId}
                  onChange={(e) => setTargetCareerId(e.target.value)}
                  className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white focus:border-[#5B83F6] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="">-- Belum Memilih Target Karier --</option>
                  {careers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Institution link input if not attached */}
              {!profile.institution && (
                <div>
                  <label htmlFor="profile-institution-code" className="block text-xs font-bold text-white/85 mb-1.5">
                    Hubungkan ke Institusi / Kampus (Kode Institusi)
                  </label>
                  <input
                    id="profile-institution-code"
                    name="institutionCode"
                    type="text"
                    placeholder="Contoh: ITB-CDC atau SMAN1-JKT"
                    value={institutionCode}
                    onChange={(e) => setInstitutionCode(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                  <p className="mt-1 text-[11px] text-white/55">
                    Masukkan kode resmi dari sekolah/universitas Anda untuk mengaktifkan pemantauan karier oleh pembimbing.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  name="isPublic"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
                />
                <label htmlFor="isPublic" className="text-xs text-white/80 cursor-pointer">
                  Izinkan profil portofolio dan lencana kompetensi saya dapat dilihat oleh perekrut publik.
                </label>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-2.5 text-xs font-semibold text-[#09111F] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? "Menyimpan Perubahan..." : "Simpan Pembaruan Profil"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl">
            <div className="flex items-center gap-2.5 pb-5 border-b border-white/12 mb-6">
              <KeyRound className="h-5 w-5 text-[#93C5FD]" />
              <div>
                <h3 className="text-base font-bold text-white">
                  Ganti Kata Sandi
                </h3>
                <p className="text-xs text-white/55">
                  Pastikan akun Anda menggunakan kombinasi sandi yang kuat dan aman.
                </p>
              </div>
            </div>

            {passwordMsg && (
              <div
                className={`mb-5 flex items-center gap-2.5 rounded-2xl border p-3.5 text-xs font-semibold ${
                  passwordMsg.isError
                    ? "border-red-400/35 bg-red-500/15 text-red-200"
                    : "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                }`}
              >
                {passwordMsg.isError ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={profile.email}
                readOnly
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />
              <div>
                <label htmlFor="pwd-current" className="block text-xs font-bold text-white/85 mb-1.5">
                  Kata Sandi Saat Ini
                </label>
                <input
                  id="pwd-current"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pwd-new" className="block text-xs font-bold text-white/85 mb-1.5">
                    Kata Sandi Baru
                  </label>
                  <input
                    id="pwd-new"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    placeholder="Minimal 8 karakter (huruf & angka)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="pwd-confirm" className="block text-xs font-bold text-white/85 mb-1.5">
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    id="pwd-confirm"
                    name="confirmNewPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    placeholder="Ulangi kata sandi baru"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 px-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 px-5 py-2.5 text-xs font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>{passwordSaving ? "Memperbarui..." : "Perbarui Kata Sandi"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar Details (1 col) */}
        <div className="space-y-6">
          {/* Target Career Status Card */}
          <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-white mb-3">
              <Target className="h-4 w-4 text-[#93C5FD]" />
              <span>Target Okupasi Aktif</span>
            </div>
            {profile.target_career_title ? (
              <div className="rounded-2xl border border-[#93C5FD]/30 bg-[#0640E5]/20 p-4">
                <h4 className="text-sm font-black text-white">
                  {profile.target_career_title}
                </h4>
                <p className="text-[11px] text-white/65 font-medium">
                  Bidang: {profile.target_career_category}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <Link
                    href={`/career-map`}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#93C5FD] hover:text-white"
                  >
                    <span>Lihat Peta Karier</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/20 p-4 text-center">
                <p className="text-xs text-white/60 mb-2">Belum ada target karier yang dipilih.</p>
                <Link
                  href="/assessments"
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white transition-colors"
                >
                  <Bot className="h-3 w-3 text-[#93C5FD]" />
                  <span>Ikuti Asesmen RIASEC</span>
                </Link>
              </div>
            )}
          </div>

          {/* Institution Membership Card */}
          <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-white mb-3">
              <Building className="h-4 w-4 text-[#93C5FD]" />
              <span>Afiliasi Institusi Kampus / Sekolah</span>
            </div>

            {profile.institution ? (
              <div className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase bg-[#0640E5]/28 border border-[#93C5FD]/30 text-[#DBEAFE] px-2 py-0.5 rounded-full font-bold">
                    {profile.institution.institution_code}
                  </span>
                  <span className="text-[10px] text-white/55">
                    {profile.institution.institution_type}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white leading-tight">
                  {profile.institution.institution_name}
                </h4>
                <p className="text-[11px] text-white/65">
                  Peran: <strong className="text-white">{profile.institution.member_role}</strong>
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/12 bg-white/5 p-4 text-center">
                <p className="text-xs text-white/60">
                  Akun Anda belum terhubung ke institusi pendidikan formal.
                </p>
              </div>
            )}
          </div>

          {/* Security & Audit Activity */}
          <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-white mb-3">
              <History className="h-4 w-4 text-[#93C5FD]" />
              <span>Riwayat Aktivitas Keamanan</span>
            </div>

            {profile.recentActivity && profile.recentActivity.length > 0 ? (
              <div className="space-y-2">
                {profile.recentActivity.map((act, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between border-b border-white/10 pb-2 text-[11px]"
                  >
                    <div>
                      <p className="font-semibold text-white font-mono">
                        {act.action}
                      </p>
                      <p className="text-[10px] text-white/55">Target: {act.resource}</p>
                    </div>
                    <span className="text-[10px] text-white/55 shrink-0 font-mono">
                      {new Date(act.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/55">Belum ada catatan aktivitas keamanan.</p>
            )}
          </div>
        </div>
      </div>
      )}
      </div>

      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040914]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-logout-title"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/18 bg-[#0F1B33]/95 backdrop-blur-2xl p-6 shadow-2xl text-white space-y-4">
            <div className="space-y-1">
              <h3 id="profile-logout-title" className="text-base font-black text-white">
                Konfirmasi Keluar Akun
              </h3>
              <p className="text-xs text-white/75 leading-relaxed">
                Sesi akun akan diakhiri di server dan Anda akan diarahkan kembali ke halaman beranda publik.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setLogoutConfirmOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-full border border-white/20 bg-white/8 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={confirmLogout}
                className="min-h-[40px] px-4 py-2 rounded-full bg-red-500/25 border border-red-400/40 hover:bg-red-500/35 text-xs font-bold text-red-100 cursor-pointer disabled:opacity-50"
              >
                {loggingOut ? "Memproses..." : "Ya, Keluar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
