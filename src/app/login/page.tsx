"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { GoogleSignInButton, mapGoogleOAuthErrorParam } from "@/components/GoogleAuthModal";
import { KoriCompanionBanner } from "@/components/KoriMascot";
import { KutubLogoMark } from "@/components/KutubLogoMark";
import { IllustrationHeroStudents } from "@/components/ui/KutubIllustrations";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const resetSuccess = searchParams.get("reset") === "success";
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    const googleErr = mapGoogleOAuthErrorParam(errorParam);
    if (googleErr) return googleErr;
    if (errorParam === "session_expired") {
      return "Sesi Anda telah berakhir. Silakan masuk kembali.";
    }
    if (errorParam === "unauthorized") {
      return "Silakan masuk terlebih dahulu untuk mengakses halaman tersebut.";
    }
    if (errorParam === "forbidden") {
      return "Akun Anda tidak memiliki hak akses peran untuk halaman tersebut.";
    }
    if (errorParam === "rate_limited") {
      return "Terlalu banyak percobaan masuk. Tunggu beberapa menit sebelum mencoba lagi.";
    }
    return null;
  });

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Gagal masuk. Periksa kembali alamat email dan kata sandi Anda.");
        setLoading(false);
        return;
      }

      if (data.onboardingCompleted === false) {
        router.push("/onboarding");
      } else if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
        router.push(nextPath);
      } else if (data.redirectTo) {
        router.push(data.redirectTo);
      } else {
        const role = data.user?.role;
        if (role === "PLATFORM_ADMIN") router.push("/admin");
        else if (role === "INSTITUTION_ADMIN") router.push("/institution");
        else if (role === "MENTOR") router.push("/mentoring");
        else router.push("/dashboard");
      }
      router.refresh();
    } catch (err) {
      console.error("Login submit error:", err);
      setError("Terjadi gangguan koneksi saat menghubungi server. Silakan coba lagi.");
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

        <div className="space-y-6 max-w-md">
          <IllustrationHeroStudents className="w-full h-48 rounded-2xl border border-[#DBEAFE] bg-white p-2 shadow-2xs" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-[#172554]">
              Selamat Datang di KUTUB
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Lanjutkan perjalanan pengembangan kariermu: asesmen RIASEC, rencana belajar IDP, hingga Skill Passport tervalidasi mentor.
            </p>
          </div>
          <KoriCompanionBanner
            badge="Kori · Navigator"
            step={6}
            message="Senang melihatmu lagi! Masuk pakai email atau akun Google untuk melanjutkan progres kariermu."
          />
          <div className="space-y-2 border-t border-[#DBEAFE] pt-4 text-xs text-[#475569]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>Enkripsi kata sandi bcrypt &amp; sesi terproteksi HttpOnly</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0" aria-hidden="true" />
              <span>Kontrol akses berbasis peran (RBAC)</span>
            </div>
          </div>
        </div>

        <div className="font-mono text-[11px] text-[#64748B]">O*NET v31.0 / KBJI / Holland RIASEC</div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-8 sm:px-12 lg:px-16">
        <div className="w-full max-w-md mx-auto space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#2563EB] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <span className="text-xs text-[#64748B]">
              Belum punya akun?{" "}
              <Link href="/register" className="font-semibold text-[#2563EB] hover:underline">
                Daftar
              </Link>
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#172033]">
              Masuk ke Akun
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              Akses hasil asesmen minat, peta okupasi, IDP, dan Skill Passport dalam satu akun.
            </p>
          </div>

          <div className="lg:hidden">
            <KoriCompanionBanner
              badge="Kori · Navigator"
              step={6}
              message="Senang melihatmu lagi! Masuk pakai email atau Google untuk lanjut."
            />
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-sm space-y-4">
            {resetSuccess && !error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#99F6E4] bg-[#CCFBF1]/50 p-3.5 text-xs font-medium text-[#0F766E]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488] mt-0.5" aria-hidden="true" />
                <span>Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs font-medium text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <GoogleSignInButton
              source="login"
              label="Masuk dengan Google"
              nextPath={nextPath}
              onError={(msg) => setError(msg)}
            />

            <div className="flex items-center gap-3 py-0.5">
              <div className="h-px flex-1 bg-[#E2E8F0]" />
              <span className="text-[11px] font-medium text-[#64748B]">atau masuk dengan email</span>
              <div className="h-px flex-1 bg-[#E2E8F0]" />
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  <input
                    id="login-email"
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
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[#172033] mb-0">
                    Kata Sandi
                  </label>
                  <Link href="/forgot-password" className="text-[11px] font-semibold text-[#2563EB] hover:underline">
                    Lupa kata sandi?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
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

              <label htmlFor="login-remember" className="flex items-center gap-2 cursor-pointer text-xs text-[#475569]">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#CBD5E1] text-[#2563EB]"
                />
                <span>Ingat sesi saya di perangkat ini</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-xs font-semibold text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span>{loading ? "Memproses Autentikasi…" : "Masuk"}</span>
              </button>
            </form>

            <div className="border-t border-[#F1F5F9] pt-4 text-center text-xs text-[#64748B]">
              Belum memiliki akun?{" "}
              <Link href="/register" className="font-semibold text-[#2563EB] hover:underline">
                Daftar Akun Baru
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <LoginFormContent />
    </Suspense>
  );
}