"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
import { KutubAtmosphere } from "@/components/KutubAtmosphere";
import { hardNavigateToPath, resolvePostAuthPath } from "@/lib/auth/client-redirect";

function RegisterFormContent() {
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
  const [consent, setConsent] = useState(false);
  const [showInstitutionField, setShowInstitutionField] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => mapGoogleOAuthErrorParam(errorParam));
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);

  useEffect(() => {
    if (errorParam) return;
    let cancelled = false;
    fetch("/api/auth/me?optional=1")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.authenticated || !data?.user) return;
        const target = resolvePostAuthPath({
          onboardingCompleted: data.user.onboardingCompleted,
          nextPath,
          redirectTo: data.redirectTo,
          role: data.user.role,
        });
        hardNavigateToPath(target);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [errorParam, nextPath]);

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
      hardNavigateToPath(`${target}?verifyPending=1`);
    } catch (err) {
      console.error("Register submit error:", err);
      setError("Terjadi gangguan koneksi saat menghubungi server.");
      setLoading(false);
    }
  }

  return (
    <div
      data-kutub-stage="active"
      className="relative min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#09111F] text-white font-sans overflow-x-clip"
    >
      <KutubAtmosphere forcedKind="orbital-trajectory" labelOverride="KUTUB · NEW NAVIGATOR" />
      <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#071024] border-r border-white/10 text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 pointer-events-none"
          style={{ backgroundImage: "url('/bg-register-campus.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(155deg, rgba(6, 64, 229, 0.28) 0%, rgba(9, 17, 31, 0.72) 55%, rgba(9, 17, 31, 0.90) 100%)",
          }}
          aria-hidden="true"
        />
        <Link href="/" className="group/logo relative z-10 inline-flex items-center gap-2.5 w-fit">
          <KutubLogoMark size={32} variant="dark" decorative />
          <span className="text-base font-semibold tracking-tight text-white">Kutub</span>
        </Link>

        <div className="relative z-10 space-y-6 max-w-md">
          <KoriCompanionBanner
            seamless
            badge="Kori · Teman Kariermu"
            step={1}
            message="Mulai dari nol atau pindah jalur? Daftar sebentar yuk, biar Kori bantu susun roadmap masuk ke peran yang kamu tuju."
          />
          <h2 className="text-3xl font-semibold tracking-tight leading-snug text-white">
            Bangun jalan masuk yang jelas ke karier impian dari jenjangmu sekarang.
          </h2>
          <p className="text-sm text-[#DBEAFE]/85 leading-relaxed">
            Dalam beberapa menit, kamu langsung tahu minat terkuatmu, skill apa yang perlu dikejar, dan peluang magang atau entry role yang cocok.
          </p>

          <div className="rounded-xl border border-white/16 bg-[#0F1B33]/75 backdrop-blur-md p-5 space-y-3 text-xs">
            <div className="font-semibold text-white">Klasifikasi Awal Career Stage</div>
            <div className="grid grid-cols-2 gap-2.5 text-[#DBEAFE]/90">
              <div>SMP / MTs → <span className="font-mono text-[#FDE68A]">EXPLORE</span></div>
              <div>SMA / SMK / MA → <span className="font-mono text-[#FDE68A]">PLAN</span></div>
              <div>Mahasiswa → <span className="font-mono text-[#FDE68A]">DEVELOP</span></div>
              <div>Tingkat Akhir → <span className="font-mono text-[#FDE68A]">TRANSITION</span></div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-[#93C5FD]/85">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Data terenkripsi &amp; kontrol akses RBAC</span>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-14 relative">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 80% 15%, rgba(6, 64, 229, 0.16), transparent 45%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-lg mx-auto space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-[#93C5FD] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <span className="text-xs text-white/65">
              Sudah punya akun?{" "}
              <Link href="/login" className="font-semibold text-[#93C5FD] hover:text-white hover:underline">
                Masuk
              </Link>
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
              Daftar akun Kutub
            </h1>
            <p className="text-xs sm:text-sm text-white/65">
              Aktifkan asesmen minat, peta okupasi, IDP, dan Skill Passport terverifikasi.
            </p>
          </div>

          <div className="lg:hidden">
            <KoriCompanionBanner
              seamless
              badge="Kori · Navigator"
              step={1}
              message="Daftar dalam hitungan detik! Kori akan memandumu mengisi profil awal."
            />
          </div>

          <div className="rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl space-y-4">
            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/15 p-3.5 text-xs font-medium text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <span>{error}</span>
                  {isDuplicateEmail && (
                    <div>
                      <Link href="/login" className="font-semibold text-white underline hover:text-[#93C5FD]">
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
              <div className="h-px flex-1 bg-white/12" />
              <span className="text-[11px] text-white/50">atau daftar dengan email</span>
              <div className="h-px flex-1 bg-white/12" />
            </div>

            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-fullname" className="block text-xs font-semibold text-white/85 mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                    <input
                      id="reg-fullname"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Nama lengkap Anda"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-white/85 mb-1.5">
                    No. WhatsApp (Opsional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="0812xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-white/85 mb-1.5">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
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
                      className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-education" className="block text-xs font-semibold text-white/85 mb-1.5">
                    Jenjang Pendidikan
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                    <select
                      id="reg-education"
                      value={educationLevel}
                      onChange={(e) =>
                        setEducationLevel(
                          e.target.value as "SMP" | "SMA" | "SMK" | "MA" | "MAHASISWA" | "MAHASISWA_AKHIR" | "UMUM"
                        )
                      }
                      className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white focus:border-[#5B83F6] focus:bg-[#09111F] cursor-pointer"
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
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-white/85 mb-1.5">
                    Kata Sandi (Min. 8 Karakter)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Minimal 8 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-10 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      className="absolute right-2 top-1.5 p-1.5 rounded-md text-white/50 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-white/85 mb-1.5">
                    Konfirmasi Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                    <input
                      id="reg-confirm-password"
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Ulangi kata sandi"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                    />
                  </div>
                </div>
              </div>

              <div>
                {!showInstitutionField ? (
                  <button
                    type="button"
                    onClick={() => setShowInstitutionField(true)}
                    className="text-[11px] font-medium text-[#93C5FD] hover:text-white hover:underline cursor-pointer"
                  >
                    + Punya kode institusi / sekolah? (Opsional)
                  </button>
                ) : (
                  <div>
                    <label htmlFor="reg-institution" className="block text-xs font-semibold text-white/85 mb-1.5">
                      Kode Institusi (Opsional)
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                      <input
                        id="reg-institution"
                        type="text"
                        placeholder="Kode institusi jika ada"
                        value={institutionCode}
                        onChange={(e) => setInstitutionCode(e.target.value)}
                        className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <label
                htmlFor="reg-consent"
                className="flex items-start gap-2.5 rounded-xl border border-white/14 bg-white/5 p-3 text-[11px] leading-relaxed text-white/75 cursor-pointer"
              >
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-white/30 bg-[#09111F] text-[#0640E5]"
                />
                <span>
                  Saya menyetujui pemrosesan data profil, asesmen, dan portofolio untuk rekomendasi karier personal sesuai kebijakan privasi.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-xs font-semibold text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span>{loading ? "Mendaftarkan Akun…" : "Daftar Akun Baru"}</span>
              </button>
            </form>

            <div className="border-t border-white/12 pt-4 text-center text-xs text-white/65">
              Sudah memiliki akun?{" "}
              <Link href="/login" className="font-semibold text-[#93C5FD] hover:text-white hover:underline">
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
    <Suspense fallback={<div className="min-h-screen bg-[#09111F]" />}>
      <RegisterFormContent />
    </Suspense>
  );
}
