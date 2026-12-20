"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import GoogleAuthModal, { GoogleIcon } from "@/components/GoogleAuthModal";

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
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [error, setError] = useState<string | null>(() => {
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
            Satu profil untuk seluruh progres asesmen, rencana IDP, dan Skill Passport.
          </h2>
          <p className="text-sm text-[#DBEAFE] leading-relaxed">
            Setiap hasil psikometri dan artefak karya tersimpan aman dengan kepemilikan akun dan tinjauan pembimbing berwenang.
          </p>
          <div className="space-y-3 border-t border-[#1E3A8A] pt-5 text-xs text-[#DBEAFE]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
              <span>Enkripsi kata sandi bcrypt &amp; JWT HttpOnly</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
              <span>Kontrol akses berbasis peran (RBAC)</span>
            </div>
          </div>
        </div>

        <div className="font-mono text-[11px] text-[#93C5FD]">O*NET v31.0 / KBJI / Holland RIASEC</div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-10 sm:px-12 lg:px-16">
        <div className="w-full max-w-md mx-auto space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0640E5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1220]">
              Masuk ke workspace Anda
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Akses asesmen minat RIASEC, rencana pengembangan IDP, Skill Passport, dan bimbingan mentor.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-2xs space-y-5">
            {resetSuccess && !error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
                <span>Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGoogleModal(true)}
              className="w-full h-11 inline-flex items-center justify-center gap-3 rounded-[8px] border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0B1220] hover:bg-[#F4F6FB] hover:border-[#0640E5] cursor-pointer"
            >
              <GoogleIcon className="h-4 w-4" />
              <span>Masuk dengan Google</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-[#E2E8F0]" />
              <span className="bg-white px-3 text-[11px] text-[#475569] absolute">atau masuk dengan email</span>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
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
                    className="w-full h-10 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB] pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#0640E5] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[#0B1220]">
                    Kata Sandi
                  </label>
                  <Link href="/forgot-password" className="text-[11px] font-medium text-[#0640E5] hover:underline">
                    Lupa kata sandi?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-[#475569]" aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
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

              <label htmlFor="login-remember" className="flex items-center gap-2 cursor-pointer text-xs text-[#475569]">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#CBD5E1] text-[#0640E5]"
                />
                <span>Ingat sesi saya di perangkat ini</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? "Memproses Autentikasi…" : "Masuk ke Workspace"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>

            <div className="border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#475569]">
              Belum memiliki akun?{" "}
              <Link href="/register" className="font-semibold text-[#0640E5] hover:underline">
                Daftar Akun Baru
              </Link>
            </div>
          </div>
        </div>
      </div>

      <GoogleAuthModal isOpen={showGoogleModal} onClose={() => setShowGoogleModal(false)} />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F6FB]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
