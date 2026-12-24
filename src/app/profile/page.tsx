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
import { KoriLoadingView } from "@/components/KoriMascot";

interface ProfileData {
  id: string;
  email: string;
  full_name: string;
  role: "STUDENT" | "MENTOR" | "INSTITUTION_ADMIN" | "PLATFORM_ADMIN";
  avatar_url?: string | null;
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
      <div className="min-h-screen bg-[#F8FAFC] text-[#172033] mx-auto px-4 py-20 sm:px-6 font-sans text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-[#DC2626]" />
        <h2 className="mt-4 text-lg font-bold text-[#172033]">Sesi Akun Tidak Ditemukan</h2>
        <p className="mt-2 text-xs text-[#64748B]">Silakan masuk ke akun Anda terlebih dahulu.</p>
        <Link
          href="/login"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm"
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
    <div className="min-h-[calc(100vh-65px)] text-[#172033] font-sans selection:bg-[#2563EB] selection:text-white py-5 sm:py-6 pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
      {/* Clean Frame 19 Header */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172554]">
            Profil &amp; Pengaturan
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
            Kelola informasi akun, profil pendidikan, dan preferensimu.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/onboarding"
            className="rounded-xl border border-[#DCE7F7] bg-white hover:bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#172554] transition-colors"
          >
            Wizard Onboarding
          </Link>
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DC2626]/25 bg-[#FEE2E2] px-4 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FECACA] transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Frame 19 Two Signature Top Cards: Informasi Profil + Pengaturan Akun */}
      <div className="mb-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Informasi Profil Card */}
        <section className="lg:col-span-7 kutub-card p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-bold text-[#172554]">Informasi Profil</h2>
            <button
              type="button"
              onClick={() => {
                setActiveTab("profile");
                document.getElementById("profile-editor-form")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] hover:bg-[#DBEAFE] px-4 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors cursor-pointer"
            >
              Ubah Profil
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#DCE7F7] bg-[#EFF6FF] text-[#2563EB] font-extrabold text-xl">
              {profile.avatar_url && /^https?:\/\//i.test(profile.avatar_url) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={`Foto profil ${profile.full_name}`}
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
              <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-[#0D9488]" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-[#172554] truncate">{profile.full_name}</h3>
                <span className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-0.5 text-[10px] font-bold text-[#2563EB]">
                  {roleLabels[profile.role] || profile.role}
                </span>
              </div>
              <p className="text-xs text-[#64748B] truncate">{profile.email}</p>
              <p className="text-[11px] text-[#64748B]">
                {profile.education_level ? eduLabels[profile.education_level] || profile.education_level : "Pelajar"} · Stage {profile.career_stage || "EXPLORE"}
              </p>
            </div>
          </div>
        </section>

        {/* Pengaturan Akun Quick Summary Card (Frame 19) */}
        <section className="lg:col-span-5 kutub-card p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#172554]">Pengaturan Akun</h2>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Semua Pengaturan →
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-4 py-3">
              <div>
                <div className="text-xs font-bold text-[#172554]">Visibilitas Portofolio</div>
                <div className="text-[11px] text-[#64748B]">Tampilkan pratinjau publik</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPublic}
                onClick={() => setActiveTab("settings")}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  isPublic ? "bg-[#2563EB]" : "bg-[#CBD5E1]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    isPublic ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-4 py-3">
              <div>
                <div className="text-xs font-bold text-[#172554]">Notifikasi &amp; Privasi</div>
                <div className="text-[11px] text-[#64748B]">Kematangan: {profile.career_maturity || "EXPLORE"} ({profile.career_maturity_score || 0}%)</div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className="rounded-lg bg-white border border-[#DCE7F7] hover:border-[#2563EB] px-3 py-1.5 text-[11px] font-semibold text-[#2563EB] cursor-pointer"
              >
                Atur
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Notification Alerts */}
      {successMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-[#0D9488]/25 bg-[#CCFBF1] p-4 text-xs font-semibold text-[#0F766E]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-[#DC2626]/25 bg-[#FEE2E2] p-4 text-xs font-semibold text-[#DC2626]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Account Management Tabs */}
      <div
        role="tablist"
        aria-label="Bagian Pengelolaan Akun"
        className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3"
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
              className={`min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                selected
                  ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                  : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#172033]"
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
          <div id="profile-editor-form" className="kutub-card p-6 sm:p-8">
            <div className="flex items-center gap-2.5 pb-5 border-b border-[#E2E8F0] mb-6">
              <User className="h-5 w-5 text-[#2563EB]" />
              <div>
                <h3 className="text-base font-bold text-[#172033]">
                  Informasi Profil Pengguna
                </h3>
                <p className="text-xs text-[#64748B]">
                  Perbarui identitas, kontak, dan bio deskripsi diri Anda.
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Alamat Email (Akun Terverifikasi)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] py-2.5 px-4 text-xs text-[#64748B] cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Nomor WhatsApp / Telepon
                  </label>
                  <input
                    type="tel"
                    placeholder="Contoh: 08123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Jenjang Pendidikan
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors cursor-pointer"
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
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Kota / Domisili
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Malang, Jawa Timur"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    URL Foto Profil (Opsional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Sekolah / Universitas
                  </label>
                  <input
                    type="text"
                    placeholder="Nama sekolah / kampus"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Program Studi / Jurusan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Informatika / IPA"
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Tahun / Target Lulus
                  </label>
                  <input
                    type="number"
                    min={1980}
                    max={2035}
                    placeholder="2027"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Klasifikasi Tahapan Karier (Career Stage)
                </label>
                <select
                  value={careerStage}
                  onChange={(e) =>
                    setCareerStage(e.target.value as "EXPLORE" | "PLAN" | "DEVELOP" | "TRANSITION")
                  }
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="EXPLORE">EXPLORE: Eksplorasi Minat &amp; Profesi</option>
                  <option value="PLAN">PLAN: Pilihan Studi &amp; Target Karier</option>
                  <option value="DEVELOP">DEVELOP: Skill Gap, Proyek &amp; Magang</option>
                  <option value="TRANSITION">TRANSITION: Portofolio &amp; Kesiapan Kerja</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Bio / Deskripsi Singkat Diri
                </label>
                <textarea
                  rows={3}
                  placeholder="Ceritakan latar belakang minat, keahlian, atau tujuan karier Anda..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Minat &amp; Kata Kunci Karier (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Machine Learning, Cloud Architecture, Data Analytics, Fintech"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Bidang Profesi yang Diminati
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Software Engineering, Data Science"
                    value={preferredFields}
                    onChange={(e) => setPreferredFields(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Ketertarikan Karier Awal
                  </label>
                  <input
                    type="text"
                    placeholder="Catatan eksplorasi awal"
                    value={initialCareerInterests}
                    onChange={(e) => setInitialCareerInterests(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Tujuan Studi
                  </label>
                  <input
                    type="text"
                    placeholder="Target studi lanjut / kelulusan"
                    value={studyGoal}
                    onChange={(e) => setStudyGoal(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Aspirasi Karier Utama
                  </label>
                  <input
                    type="text"
                    placeholder="Profesi / dampak karier yang dituju"
                    value={careerAspiration}
                    onChange={(e) => setCareerAspiration(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Target Jangka Pendek
                  </label>
                  <input
                    type="text"
                    placeholder="Target 3–6 bulan ke depan"
                    value={shortTermGoal}
                    onChange={(e) => setShortTermGoal(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Target Jangka Panjang
                  </label>
                  <input
                    type="text"
                    placeholder="Target 1–3 tahun ke depan"
                    value={longTermGoal}
                    onChange={(e) => setLongTermGoal(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Keahlian Saat Ini
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Python, SQL, Figma"
                    value={existingSkills}
                    onChange={(e) => setExistingSkills(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Sertifikasi (Jika Tersedia)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: BNSP Web Developer"
                    value={certificationsSummary}
                    onChange={(e) => setCertificationsSummary(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Ringkasan Proyek
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Proyek yang pernah dikerjakan"
                    value={projectsSummary}
                    onChange={(e) => setProjectsSummary(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Pengalaman Relevan
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Organisasi, magang, atau perlombaan"
                    value={experienceSummary}
                    onChange={(e) => setExperienceSummary(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Target Okupasi / Karier Idaman
                </label>
                <select
                  value={targetCareerId}
                  onChange={(e) => setTargetCareerId(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors cursor-pointer"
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
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Hubungkan ke Institusi / Kampus (Kode Institusi)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: ITB-CDC atau SMAN1-JKT"
                    value={institutionCode}
                    onChange={(e) => setInstitutionCode(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Masukkan kode resmi dari sekolah/universitas Anda untuk mengaktifkan pemantauan karier oleh pembimbing.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="rounded border-[#CBD5E1] accent-[#2563EB]"
                />
                <label htmlFor="isPublic" className="text-xs text-[#475569] cursor-pointer">
                  Izinkan profil portofolio dan lencana kompetensi saya dapat dilihat oleh perekrut publik.
                </label>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? "Menyimpan Perubahan..." : "Simpan Pembaruan Profil"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 pb-5 border-b border-[#E2E8F0] mb-6">
              <KeyRound className="h-5 w-5 text-[#2563EB]" />
              <div>
                <h3 className="text-base font-bold text-[#172033]">
                  Ganti Kata Sandi
                </h3>
                <p className="text-xs text-[#64748B]">
                  Pastikan akun Anda menggunakan kombinasi sandi yang kuat dan aman.
                </p>
              </div>
            </div>

            {passwordMsg && (
              <div
                className={`mb-5 flex items-center gap-2.5 rounded-2xl border p-3.5 text-xs font-semibold ${
                  passwordMsg.isError
                    ? "border-[#DC2626]/25 bg-[#FEE2E2] text-[#DC2626]"
                    : "border-[#0D9488]/25 bg-[#CCFBF1] text-[#0F766E]"
                }`}
              >
                {passwordMsg.isError ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Kata Sandi Saat Ini
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Minimal 8 karakter (huruf & angka)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Ulangi kata sandi baru"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 px-5 py-2.5 text-xs font-semibold text-[#172033] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>{passwordSaving ? "Memperbarui..." : "Perbarui Kata Sandi"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar Details (1 col) */}
        <div className="space-y-6">
          {/* Target Career Status Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172033] mb-3">
              <Target className="h-4 w-4 text-[#2563EB]" />
              <span>Target Okupasi Aktif</span>
            </div>
            {profile.target_career_title ? (
              <div className="rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] p-4">
                <h4 className="text-sm font-bold text-[#172033]">
                  {profile.target_career_title}
                </h4>
                <p className="text-[11px] text-[#475569] font-medium">
                  Bidang: {profile.target_career_category}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <Link
                    href={`/career-map`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:text-[#1E40AF]"
                  >
                    <span>Lihat Peta Karier</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 text-center">
                <p className="text-xs text-[#64748B] mb-2">Belum ada target karier yang dipilih.</p>
                <Link
                  href="/assessments"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] px-3 py-1.5 text-[11px] font-semibold text-[#2563EB] transition-colors"
                >
                  <Bot className="h-3 w-3" />
                  <span>Ikuti Asesmen RIASEC</span>
                </Link>
              </div>
            )}
          </div>

          {/* Institution Membership Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172033] mb-3">
              <Building className="h-4 w-4 text-[#2563EB]" />
              <span>Afiliasi Institusi Kampus / Sekolah</span>
            </div>

            {profile.institution ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase bg-[#EFF6FF] border border-[#2563EB]/20 text-[#2563EB] px-2 py-0.5 rounded-full font-bold">
                    {profile.institution.institution_code}
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    {profile.institution.institution_type}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#172033] leading-tight">
                  {profile.institution.institution_name}
                </h4>
                <p className="text-[11px] text-[#64748B]">
                  Peran: <strong className="text-[#172033]">{profile.institution.member_role}</strong>
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-center">
                <p className="text-xs text-[#64748B]">
                  Akun Anda belum terhubung ke institusi pendidikan formal.
                </p>
              </div>
            )}
          </div>

          {/* Security & Audit Activity */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172033] mb-3">
              <History className="h-4 w-4 text-[#2563EB]" />
              <span>Riwayat Aktivitas Keamanan</span>
            </div>

            {profile.recentActivity && profile.recentActivity.length > 0 ? (
              <div className="space-y-2">
                {profile.recentActivity.map((act, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between border-b border-[#E2E8F0] pb-2 text-[11px]"
                  >
                    <div>
                      <p className="font-semibold text-[#172033] font-mono">
                        {act.action}
                      </p>
                      <p className="text-[10px] text-[#64748B]">Target: {act.resource}</p>
                    </div>
                    <span className="text-[10px] text-[#64748B] shrink-0 font-mono">
                      {new Date(act.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">Belum ada catatan aktivitas keamanan.</p>
            )}
          </div>
        </div>
      </div>
      )}
      </div>

      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172033]/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-logout-title"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xl text-[#172033] space-y-4">
            <div className="space-y-1">
              <h3 id="profile-logout-title" className="text-base font-bold text-[#172033]">
                Konfirmasi Keluar Akun
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Sesi akun akan diakhiri di server dan Anda akan diarahkan kembali ke halaman beranda publik.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setLogoutConfirmOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={confirmLogout}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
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
