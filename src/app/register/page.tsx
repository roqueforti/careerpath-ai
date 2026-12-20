"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F6FB] text-[#0B1220] font-sans">
      <div className="hidden lg:flex lg:col-span-5 bg-[#081C54] text-white p-12 flex-col justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0640E5] text-white">
            <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-base font-semibold tracking-tight">CareerPath</span>
        </Link>

        <div className="space-y-6 max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight leading-snug">
            Mulai perjalanan karier berbasis bukti dari jenjang pendidikan Anda saat ini.
          </h2>
          <p className="text-sm text-[#DBEAFE] leading-relaxed">
            Setelah mendaftar, alur onboarding menetapkan tahap awal karier dan membuka akses penuh ke asesmen RIASEC, pemetaan O*NET, serta rencana IDP.
          </p>

          <div className="rounded-xl border border-[#1E3A8A] bg-white/5 p-5 space-y-3 text-xs">
            <div className="font-semibold text-white">Klasifikasi Awal Career Stage</div>
            <div className="grid grid-cols-2 gap-2.5 text-[#DBEAFE]">
              <div>SMP / MTs → <span className="font-mono text-white">EXPLORE</span></div>
              <div>SMA / SMK / MA → <span className="font-mono text-white">PLAN</span></div>
              <div>Mahasiswa → <span className="font-mono text-white">DEVELOP</span></div>
              <div>Tingkat Akhir → <span className="font-mono text-white">TRANSITION</span></div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#93C5FD]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Data terenkripsi &amp; kontrol akses RBAC</span>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-xl mx-auto space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0640E5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
            <span className="text-xs text-[#475569]">
              Mentor / Institusi?{" "}
              <Link href="/login" className="font-semibold text-[#0640E5] hover:underline">
                Masuk di sini
              </Link>
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1220]">
              Daftar akun pelajar &amp; mahasiswa
            </h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              Aktifkan asesmen minat, peta okupasi, IDP, dan Skill Passport terverifikasi.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-2xs space-y-5">
            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <span>{error}</span>
                  {isDuplicateEmail && (
                    <div>
                      <Link href="/login" className="font-semibold underline hover:text-red-950">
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
              className="w-full h-11 inline-flex items-center justify-center gap-3 rounded-[8px] border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0B1220] hover:bg-[#F4F6FB] hover:border-[#0640E5] cursor-pointer"
            >
              <GoogleIcon className="h-4 w-4" />
              <span>Daftar dengan Google</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-[#E2E8F0]" />
              <span className="bg-white px-3 text-[11px] text-[#475569] absolute">atau daftar dengan email</span>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                  Nama Lengkap &amp; Gelar
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                  <input
                    id="reg-fullname"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Nama lengkap Anda"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                    Alamat Email Aktif
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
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
                      className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                    Nomor Telepon / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="0812xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                    Kata Sandi (Min. 8 Karakter)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Minimal 8 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-10 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      className="absolute right-2 top-1.5 p-1.5 rounded-md text-[#475569] hover:text-[#0B1220] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                    Konfirmasi Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <input
                      id="reg-confirm-password"
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Ulangi kata sandi"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-education" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                    Jenjang Pendidikan
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <select
                      id="reg-education"
                      value={educationLevel}
                      onChange={(e) =>
                        setEducationLevel(
                          e.target.value as "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM"
                        )
                      }
                      className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white cursor-pointer"
                    >
                      <option value="SMP">SMP / MTs (Eksplorasi Awal)</option>
                      <option value="SMA">SMA / MA (Peminatan Akademik)</option>
                      <option value="SMK">SMK (Vokasi / Kejuruan)</option>
                      <option value="MAHASISWA">Mahasiswa (Semester 1 - 6)</option>
                      <option value="MAHASISWA_AKHIR">Mahasiswa Tingkat Akhir</option>
                      <option value="UMUM">Umum / Fresh Graduate</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-institution" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                    Kode Institusi (Opsional)
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <input
                      id="reg-institution"
                      type="text"
                      placeholder="Kode institusi jika ada"
                      value={institutionCode}
                      onChange={(e) => setInstitutionCode(e.target.value)}
                      className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <label
                htmlFor="reg-consent"
                className="flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F4F6FB] p-3 text-[11px] leading-relaxed text-[#334155] cursor-pointer"
              >
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-[#CBD5E1] text-[#0640E5]"
                />
                <span>
                  Saya menyetujui pemrosesan data profil, asesmen, dan portofolio untuk rekomendasi karier personal sesuai kebijakan privasi.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? "Mendaftarkan Akun…" : "Daftar Akun Baru"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>

            <div className="border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#475569]">
              Sudah memiliki akun?{" "}
              <Link href="/login" className="font-semibold text-[#0640E5] hover:underline">
                Masuk ke Akun Anda
              </Link>
            </div>
          </div>
        </div>
      </div>

      <GoogleAuthModal isOpen={showGoogleModal} onClose={() => setShowGoogleModal(false)} />
    </div>
  );
}
