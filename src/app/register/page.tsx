"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
  Compass,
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
    <div className="min-h-[calc(100vh-65px)] bg-[#F8FAFC] text-[#0F172A] font-sans selection:bg-[#1D4ED8] selection:text-white py-6 sm:py-10 lg:py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:text-[#1E40AF] hover:border-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[#475569]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Jaringan Institusi &amp; Mentor Terverifikasi</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E40AF]">
                Pendaftaran Akun Baru
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.1]">
                Mulai Perjalanan <span className="text-[#1D4ED8]">Karier</span> Berbasis Bukti.
              </h1>

              <p className="text-xs sm:text-sm text-[#475569] max-w-xl leading-relaxed">
                Buat akun untuk mengaktifkan pemetaan minat RIASEC, penyusunan IDP terukur, Skill Passport, dan bimbingan mentor terstruktur.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs">
              <div className="inline-flex items-center gap-2 font-bold text-[#0F172A]">
                <GraduationCap className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>Pendaftaran Akun Siswa &amp; Mahasiswa</span>
              </div>
              <span className="text-[11px] text-[#475569]">
                Mentor / Admin Institusi?{" "}
                <Link href="/login" className="font-bold text-[#1E40AF] hover:underline">
                  Masuk Akun Institusi
                </Link>
              </span>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-9">
              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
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

              <button
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-3 rounded-[10px] border border-[#CBD5E1] bg-white py-2.5 px-4 text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#1D4ED8] transition-colors cursor-pointer"
              >
                <GoogleIcon className="h-4 w-4" />
                <span>Daftar dengan Google</span>
              </button>

              <div className="relative my-4 flex items-center justify-center">
                <div className="w-full border-t border-[#E2E8F0]" />
                <span className="absolute bg-white px-3 text-[11px] font-medium text-[#475569]">
                  atau daftar dengan email
                </span>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label htmlFor="reg-fullname" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Nama Lengkap &amp; Gelar
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <input
                      id="reg-fullname"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Nama lengkap Anda"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Alamat Email Aktif
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <input
                        id="reg-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        spellCheck={false}
                        required
                        placeholder="nama@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Nomor WhatsApp / Telepon
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <input
                        id="reg-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="0812xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Kata Sandi (Min. 8 Karakter, Huruf &amp; Angka)
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <input
                        id="reg-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        placeholder="Minimal 8 karakter"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-11 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        className="absolute right-2.5 top-2 p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/70 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-confirm-password" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <input
                        id="reg-confirm-password"
                        name="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        placeholder="Ulangi kata sandi"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-education" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Jenjang Pendidikan
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <select
                        id="reg-education"
                        value={educationLevel}
                        onChange={(e) => setEducationLevel(e.target.value as "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM")}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:bg-white transition-colors cursor-pointer"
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
                    <label htmlFor="reg-institution" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Kode Institusi / Kampus (Opsional)
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <input
                        id="reg-institution"
                        type="text"
                        placeholder="Kode institusi jika tersedia"
                        value={institutionCode}
                        onChange={(e) => setInstitutionCode(e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#0F172A]">
                  <label htmlFor="reg-consent" className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      id="reg-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 rounded border-[#CBD5E1] text-[#1D4ED8]"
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
                  className="w-full min-h-[46px] mt-2 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#C2410C] py-3 text-xs font-bold text-white hover:bg-[#9A3412] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? "Mendaftarkan Akun…" : "Daftar Akun Baru"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-xs text-[#475569]">
                Sudah memiliki akun CareerPath?{" "}
                <Link href="/login" className="font-bold text-[#1E40AF] hover:underline">
                  Masuk ke Akun Anda
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-[#475569]">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
              <span>Data terenkripsi dan dilindungi dengan kontrol akses berbasis peran (RBAC)</span>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E40AF]">
                  Ekosistem Karier Terpadu
                </span>
                <span className="rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                  Gratis Pelajar
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-bold text-[#0F172A] tracking-tight">
                  Terstandar RIASEC, O*NET &amp; KBJI
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Setelah mendaftar, onboarding 6 langkah mengklasifikasikan Career Stage awal dan membuka akses asesmen.
                </p>
              </div>

              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                <div className="py-4 flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE]">
                    <Target className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">Asesmen Minat Multidimensi</p>
                    <p className="text-[11px] text-[#475569] mt-0.5">Pemetaan Holland Code RIASEC ke katalog profesi baku.</p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] border border-[#A7F3D0]">
                    <Compass className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">Individual Development Plan (IDP)</p>
                    <p className="text-[11px] text-[#475569] mt-0.5">Penyusunan target aksi dan milestone yang dapat diukur.</p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] border border-[#FDE68A]">
                    <FileCheck className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">Validasi Portofolio Berjenjang</p>
                    <p className="text-[11px] text-[#475569] mt-0.5">Bukti sertifikat dan proyek dikurasi oleh mentor manusia.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                <div className="text-[11px] font-bold text-[#1E40AF] uppercase tracking-wider mb-1">
                  Klasifikasi Awal Jenjang
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#475569]">
                  <span>SMP/MTs → <strong className="text-[#0F172A]">EXPLORE</strong></span>
                  <span>SMA/SMK/MA → <strong className="text-[#0F172A]">PLAN</strong></span>
                  <span>Mahasiswa → <strong className="text-[#0F172A]">DEVELOP</strong></span>
                  <span>Akhir → <strong className="text-[#0F172A]">TRANSITION</strong></span>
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
