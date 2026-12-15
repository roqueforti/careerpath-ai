"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Lock,
  Mail,
  User,
  GraduationCap,
  Building,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  Phone,
  Eye,
  EyeOff,
  Target,
  Sparkles,
  FileCheck,
} from "lucide-react";
import GoogleAuthModal, { GoogleIcon } from "@/components/GoogleAuthModal";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [educationLevel, setEducationLevel] = useState<
    "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM"
  >("SMA");
  const [institutionCode, setInstitutionCode] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(true);

  const [loading, setLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsDuplicateEmail(false);

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok. Harap periksa kembali.");
      return;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Kata sandi minimal harus 8 karakter dan mengombinasikan huruf serta angka.");
      return;
    }

    if (!consent) {
      setError("Persetujuan pemrosesan data karier wajib dicentang untuk membuat akun.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          educationLevel,
          institutionCode: institutionCode.trim() || undefined,
          phone: phone.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setIsDuplicateEmail(data.code === "EMAIL_EXISTS" || res.status === 409);
        setError(data.error || "Gagal melakukan registrasi akun baru.");
        setLoading(false);
        return;
      }

      const target = data.redirectTo || "/onboarding";
      router.push(`${target}?verifyPending=1`);
      router.refresh();
    } catch (err) {
      console.error("Register submit error:", err);
      setError("Terjadi gangguan koneksi saat menghubungi server.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F7F9] text-[#24262D] font-sans selection:bg-[#0F7680] selection:text-white py-6 sm:py-10 lg:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Top Back Nav & Brand Tagline */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#CFD3DB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2C313A] hover:text-[#0F7680] hover:border-[#0F7680] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[#5E677B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F7680]" />
            <span>Jaringan Institusi &amp; Mentor Terverifikasi</span>
          </div>
        </div>

        {/* 2-Column Editorial Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Form & Role Switcher */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            {/* Header Narrative */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F7680]">
                Pendaftaran Akun Baru
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#24262D] leading-[1.1]">
                Mulai Perjalanan <span className="text-[#0F7680]">Karier</span> Berbasis Bukti.
              </h1>

              <p className="text-xs sm:text-sm text-[#5E677B] max-w-xl leading-relaxed">
                Buat akun untuk mengaktifkan pemetaan minat RIASEC, penyusunan IDP terukur, Skill Passport, dan bimbingan mentor terstruktur.
              </p>
            </div>

            {/* Compact Visual Card for Mobile / Tablet view */}
            <div className="lg:hidden rounded-[20px] border border-[#E4E7EC] bg-white p-3 overflow-hidden">
              <div className="relative h-44 rounded-xl overflow-hidden">
                <Image
                  src="/collaborative_mentoring_sofa.jpg"
                  alt="Kolaborasi mahasiswa CareerPath"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2540]/85 via-[#0A2540]/25 to-transparent" />
                <div className="absolute top-3 right-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0F7680] border border-[#B0D8F9]">
                  RIASEC &amp; O*NET
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-xs font-bold leading-tight">Ekosistem Karier Terpadu</p>
                  <p className="text-[10px] text-slate-200">L1-L4 Career Maturity terstruktur untuk pelajar dan mahasiswa.</p>
                </div>
              </div>
            </div>

            {/* Account Type Notice */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E7EC] bg-white px-4 py-3 text-xs">
              <div className="inline-flex items-center gap-2 font-bold text-[#24262D]">
                <GraduationCap className="h-4 w-4 text-[#0F7680]" />
                <span>Pendaftaran Akun Siswa &amp; Mahasiswa</span>
              </div>
              <span className="text-[11px] text-[#5E677B]">
                Mentor / Admin Institusi?{" "}
                <Link href="/login" className="font-bold text-[#0F7680] hover:underline">
                  Masuk Akun Institusi
                </Link>
              </span>
            </div>

            {/* Registration Form Card */}
            <div className="rounded-[24px] border border-[#E4E7EC] bg-white p-7 sm:p-9">
              {error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <div className="space-y-1">
                    <span>{error}</span>
                    {isDuplicateEmail && (
                      <div>
                        <Link href="/login" className="font-bold underline hover:text-red-950">
                          Klik di sini untuk masuk ke akun Anda
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Google Sign-in Button */}
              <button
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-3 rounded-[10px] border border-[#CFD3DB] bg-white py-2.5 px-4 text-xs font-bold text-[#24262D] hover:bg-[#F2F5FA] hover:border-[#0F7680] transition-colors cursor-pointer"
              >
                <GoogleIcon className="h-4 w-4" />
                <span>Daftar dengan Google</span>
              </button>

              <div className="relative my-4 flex items-center justify-center">
                <div className="w-full border-t border-[#E4E7EC]" />
                <span className="absolute bg-white px-3 text-[11px] font-medium text-[#5E677B]">
                  atau daftar dengan email
                </span>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                    Nama Lengkap &amp; Gelar
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-4 text-xs text-[#24262D] placeholder:text-[#5E677B] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                      Alamat Email Aktif
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                      <input
                        type="email"
                        required
                        placeholder="nama@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-4 text-xs text-[#24262D] placeholder:text-[#5E677B] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                      Nomor WhatsApp / Telepon
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                      <input
                        type="tel"
                        placeholder="0812xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-4 text-xs text-[#24262D] placeholder:text-[#5E677B] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                      Kata Sandi (Min. 8 Karakter, Huruf &amp; Angka)
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-11 text-xs text-[#24262D] placeholder:text-[#5E677B] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-3.5 text-[#5E677B] hover:text-[#24262D] cursor-pointer"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                      Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-4 text-xs text-[#24262D] placeholder:text-[#5E677B] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                      Jenjang Pendidikan
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                      <select
                        value={educationLevel}
                        onChange={(e) => setEducationLevel(e.target.value as "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM")}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-4 text-xs text-[#24262D] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors cursor-pointer"
                      >
                        <option value="SMP">SMP / MTs (Eksplorasi Awal)</option>
                        <option value="SMA">SMA / MA (Peminatan Akademik)</option>
                        <option value="SMK">SMK (Peminatan Vokasi / Kejuruan)</option>
                        <option value="MAHASISWA">Mahasiswa (Semester 1 - 6)</option>
                        <option value="MAHASISWA_AKHIR">Mahasiswa Tingkat Akhir / Skripsi</option>
                        <option value="UMUM">Umum / Fresh Graduate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                      Kode Institusi / Kampus (Opsional)
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5E677B]" />
                      <input
                        type="text"
                        placeholder="Contoh: ITB-CDC / SMAN1-JKT"
                        value={institutionCode}
                        onChange={(e) => setInstitutionCode(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-10 pr-4 text-xs text-[#24262D] placeholder:text-[#5E677B] focus:border-[#0F7680] focus:bg-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Privacy Consent Box */}
                <div className="rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] p-3.5 text-xs text-[#2C313A]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 rounded border-[#CFD3DB] text-[#0F7680]"
                    />
                    <span className="text-[11px] leading-relaxed">
                      Saya menyetujui pemrosesan data profil, minat, dan portofolio untuk keperluan
                      rekomendasi karier personal sesuai standar privasi data dan etika AI.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[46px] mt-2 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0F7680] py-3 text-xs font-bold text-white hover:bg-[#0C6068] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Mendaftarkan Akun..." : "Daftar Akun Baru"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <div className="mt-6 border-t border-[#E4E7EC] pt-5 text-center text-xs text-[#5E677B]">
                Sudah memiliki akun CareerPath?{" "}
                <Link href="/login" className="font-bold text-[#0F7680] hover:underline">
                  Masuk ke Akun Anda
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-[#5E677B]">
              <ShieldCheck className="h-4 w-4 text-[#0F7680]" />
              <span>Data terenkripsi dan dilindungi dengan kontrol akses berbasis peran (RBAC)</span>
            </div>
          </div>

          {/* Right Column: Editorial Visual Showcase */}
          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-[24px] border border-[#E4E7EC] bg-white p-3.5 h-full flex flex-col">
              <div className="relative flex-1 min-h-[640px] rounded-[18px] overflow-hidden border border-[#E4E7EC]">
                <Image
                  src="/collaborative_mentoring_sofa.jpg"
                  alt="Kolaborasi perencanaan karier CareerPath"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />

                <div className="absolute top-5 right-5 flex items-center gap-2 rounded-full bg-white text-[#24262D] px-4 py-1.5 text-xs font-bold border border-[#B0D8F9]">
                  <span className="h-2 w-2 rounded-full bg-[#0F7680]" />
                  <span>Terstandar RIASEC &amp; O*NET</span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 bg-white rounded-2xl p-5 border border-[#E4E7EC] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0F7680]" />
                      <span className="text-[11px] font-bold text-[#24262D]">Ekosistem Karier Terpadu</span>
                    </div>
                    <span className="rounded-full bg-[#E0EEFA] text-[#0F7680] px-2.5 py-0.5 text-[10px] font-bold">Gratis Pelajar</span>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E0EEFA] mt-0.5">
                        <Target className="h-3.5 w-3.5 text-[#0F7680]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#24262D]">Asesmen Minat Multidimensi</p>
                        <p className="text-[11px] text-[#5E677B]">Pemetaan Holland Code RIASEC ke katalog profesi baku.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DEF3F5] mt-0.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#0F7680]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#24262D]">Individual Development Plan (IDP)</p>
                        <p className="text-[11px] text-[#5E677B]">Penyusunan target aksi dan milestone yang dapat diukur.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FAF4E0] mt-0.5">
                        <FileCheck className="h-3.5 w-3.5 text-[#C94E00]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#24262D]">Validasi Portofolio Berjenjang</p>
                        <p className="text-[11px] text-[#5E677B]">Bukti sertifikat dan proyek dikurasi oleh mentor manusia.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GoogleAuthModal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
        role="STUDENT"
        educationLevel={educationLevel}
      />
    </div>
  );
}
