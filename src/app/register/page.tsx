"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { GoogleSignInButton, mapGoogleOAuthErrorParam } from "@/components/GoogleAuthModal";
import { KoriCompanionBanner } from "@/components/KoriMascot";
import { KutubLogoMark } from "@/components/KutubLogoMark";
import { IllustrationMentorPair } from "@/components/ui/KutubIllustrations";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const nextPath = searchParams.get("next");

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
  const [showInstitutionField, setShowInstitutionField] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => mapGoogleOAuthErrorParam(errorParam));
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] text-[#172033] font-sans overflow-x-clip">
      <div className="hidden lg:flex lg:col-span-5 bg-[#EFF6FF] border-r border-[#DBEAFE] p-10 xl:p-12 flex-col justify-between">
        <Link href="/" className="group/logo inline-flex items-center gap-2.5 w-fit">
          <KutubLogoMark size={32} variant="light" decorative />
          <span className="text-base font-bold tracking-tight text-[#172554]">KUTUB</span>
        </Link>

        <div className="space-y-5 max-w-md">
          <IllustrationMentorPair className="w-full h-44 rounded-2xl border border-[#DBEAFE] bg-white p-2 shadow-2xs" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-[#172554]">
              Bergabung dengan KUTUB
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Mulai perjalanan pengembangan karier dari jenjang pendidikanmu saat ini dengan bimbingan terstruktur.
            </p>
          </div>
          <KoriCompanionBanner
            badge="Kori · Navigator"
            step={1}
            message="Daftar dalam hitungan detik! Setelah masuk, Kori akan memandumu mengisi profil awal langkah demi langkah."
          />

          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-4 space-y-2.5 text-xs">
            <div className="font-bold text-[#172554]">Klasifikasi Awal Career Stage</div>
            <div className="grid grid-cols-2 gap-2 text-[#475569]">
              <div>SMP / MTs → <span className="font-mono font-bold text-[#2563EB]">EXPLORE</span></div>
              <div>SMA / SMK / MA → <span className="font-mono font-bold text-[#2563EB]">PLAN</span></div>
              <div>Mahasiswa → <span className="font-mono font-bold text-[#0D9488]">DEVELOP</span></div>
              <div>Tingkat Akhir → <span className="font-mono font-bold text-[#D97706]">TRANSITION</span></div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
          <span>Data terenkripsi &amp; kontrol akses RBAC</span>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-14">
        <div className="w-full max-w-lg mx-auto space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#2563EB] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <span className="text-xs text-[#64748B]">
              Sudah punya akun?{" "}
              <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
                Masuk
              </Link>
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#172033]">
              Daftar Akun Baru
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Aktifkan asesmen minat RIASEC, peta okupasi, IDP, dan Skill Passport terverifikasi.
            </p>
          </div>

          <div className="lg:hidden">
            <KoriCompanionBanner
              badge="Kori · Navigator"
              step={1}
              message="Daftar dalam hitungan detik! Kori akan memandumu mengisi profil awal."
            />
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-sm space-y-4">
            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs font-medium text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <span>{error}</span>
                  {isDuplicateEmail && (
                    <div>
                      <Link href="/login" className="font-bold text-[#172033] underline hover:text-[#2563EB]">
                        Klik di sini untuk masuk ke akun Anda
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            <GoogleSignInButton
              source="register"
              label="Daftar dengan Google"
              nextPath={nextPath}
              educationLevel={educationLevel}
              onError={(msg) => setError(msg)}
            />

            <div className="flex items-center gap-3 py-0.5">
              <div className="h-px flex-1 bg-[#E2E8F0]" />
              <span className="text-[11px] font-medium text-[#64748B]">atau daftar dengan email</span>
              <div className="h-px flex-1 bg-[#E2E8F0]" />
            </div>

            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                    <input
                      id="reg-fullname"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Nama lengkap Anda"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    No. WhatsApp (Opsional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="0812xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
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
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-education" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Jenjang Pendidikan
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                    <select
                      id="reg-education"
                      value={educationLevel}
                      onChange={(e) =>
                        setEducationLevel(
                          e.target.value as "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM"
                        )
                      }
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none cursor-pointer"
                    >
                      <option value="SMP">SMP / MTs (Explore)</option>
                      <option value="SMA">SMA / MA (Plan)</option>
                      <option value="SMK">SMK (Vokasi / Plan)</option>
                      <option value="MAHASISWA">Mahasiswa (Develop)</option>
                      <option value="MAHASISWA_AKHIR">Mahasiswa Tingkat Akhir</option>
                      <option value="UMUM">Umum / Fresh Graduate</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Kata Sandi (Min. 8 Karakter)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Minimal 8 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-10 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      className="absolute right-2.5 top-1.5 p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Konfirmasi Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                    <input
                      id="reg-confirm-password"
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Ulangi kata sandi"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                {!showInstitutionField ? (
                  <button
                    type="button"
                    onClick={() => setShowInstitutionField(true)}
                    className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    + Punya kode institusi / sekolah? (Opsional)
                  </button>
                ) : (
                  <div>
                    <label htmlFor="reg-institution" className="block text-xs font-semibold text-[#172033] mb-1.5">
                      Kode Institusi (Opsional)
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                      <input
                        id="reg-institution"
                        type="text"
                        placeholder="Kode institusi jika ada"
                        value={institutionCode}
                        onChange={(e) => setInstitutionCode(e.target.value)}
                        className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <label
                htmlFor="reg-consent"
                className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11px] leading-relaxed text-[#475569] cursor-pointer"
              >
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-[#CBD5E1] text-[#2563EB]"
                />
                <span>
                  Saya menyetujui pemrosesan data profil, asesmen, dan portofolio untuk rekomendasi karier personal sesuai kebijakan privasi.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-xs font-semibold text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span>{loading ? "Mendaftarkan Akun…" : "Daftar Akun Baru"}</span>
              </button>
            </form>

            <div className="border-t border-[#F1F5F9] pt-4 text-center text-xs text-[#64748B]">
              Sudah memiliki akun?{" "}
              <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
                Masuk ke Akun Anda
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <RegisterFormContent />
    </Suspense>
  );
}