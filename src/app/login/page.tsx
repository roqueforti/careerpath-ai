"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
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
        if (role === "PLATFORM_ADMIN") {
          router.push("/admin");
        } else if (role === "INSTITUTION_ADMIN") {
          router.push("/institution");
        } else if (role === "MENTOR") {
          router.push("/mentoring");
        } else {
          router.push("/dashboard");
        }
      }
      router.refresh();
    } catch (err) {
      console.error("Login submit error:", err);
      setError("Terjadi gangguan koneksi saat menghubungi server. Silakan coba lagi.");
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
            <span>Autentikasi Terenkripsi &amp; Terlindungi</span>
          </div>
        </div>

        {/* 2-Column Editorial Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Form & Narrative */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            {/* Header Narrative */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F7680]">
                Portal Akses Pengguna
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#24262D] leading-[1.1]">
                Masuk ke Ruang <span className="text-[#0F7680]">Karier</span> Terintegrasi Anda.
              </h1>

              <p className="text-xs sm:text-sm text-[#5E677B] max-w-lg leading-relaxed">
                Masuk untuk mengakses Individual Development Plan (IDP), pemetaan minat RIASEC, validasi bukti kompetensi, dan sesi bimbingan bersama mentor.
              </p>
            </div>

            {/* Compact Visual Card for Mobile / Tablet view */}
            <div className="lg:hidden rounded-[20px] border border-[#E4E7EC] bg-white p-3 overflow-hidden">
              <div className="relative h-44 rounded-xl overflow-hidden">
                <Image
                  src="/woman_white_blazer_red.jpg"
                  alt="Pelajar dan mahasiswa CareerPath"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2540]/85 via-[#0A2540]/25 to-transparent" />
                <div className="absolute top-3 right-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0F7680] border border-[#B0D8F9]">
                  O*NET v31.0 &amp; KBJI
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-xs font-bold leading-tight">CareerPath Ecosystem</p>
                  <p className="text-[10px] text-slate-200">Terhubung dengan mentor industri &amp; institusi pendidikan.</p>
                </div>
              </div>
            </div>

            {/* Login Card Container */}
            <div className="rounded-[24px] border border-[#E4E7EC] bg-white p-7 sm:p-9">
              {resetSuccess && !error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.</span>
                </div>
              )}

              {error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Google Sign-in Button */}
              <button
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-3 rounded-[10px] border border-[#CFD3DB] bg-white py-2.5 px-4 text-xs font-bold text-[#24262D] hover:bg-[#F2F5FA] hover:border-[#0F7680] transition-colors cursor-pointer"
              >
                <GoogleIcon className="h-4 w-4" />
                <span>Masuk dengan Google</span>
              </button>

              <div className="relative my-4 flex items-center justify-center">
                <div className="w-full border-t border-[#E4E7EC]" />
                <span className="absolute bg-white px-3 text-[11px] font-medium text-[#5E677B]">
                  atau masuk dengan email
                </span>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#24262D] mb-1.5">
                    Alamat Email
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
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-[#24262D]">
                      Kata Sandi
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-[11px] font-semibold text-[#0F7680] hover:underline"
                    >
                      Lupa kata sandi?
                    </Link>
                  </div>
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

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-[#5E677B]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#CFD3DB] text-[#0F7680]"
                    />
                    <span>Ingat sesi saya di perangkat ini</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[46px] mt-2 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0F7680] py-3 text-xs font-bold text-white hover:bg-[#0C6068] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Memproses Autentikasi..." : "Masuk ke Workspace"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <div className="mt-6 border-t border-[#E4E7EC] pt-5 text-center text-xs text-[#5E677B]">
                Belum memiliki akun terdaftar?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#0F7680] hover:underline"
                >
                  Daftar Akun Baru
                </Link>
              </div>
            </div>

            {/* Security Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-[#5E677B]">
              <div className="flex items-center gap-2 rounded-xl border border-[#E4E7EC] bg-white p-3">
                <ShieldCheck className="h-4 w-4 text-[#0F7680] shrink-0" />
                <span>Enkripsi kata sandi bcrypt &amp; JWT HttpOnly</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#E4E7EC] bg-white p-3">
                <CheckCircle2 className="h-4 w-4 text-[#0F7680] shrink-0" />
                <span>Kontrol akses berbasis peran (RBAC)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Visual Showcase */}
          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-[24px] border border-[#E4E7EC] bg-white p-3.5 h-full flex flex-col">
              <div className="relative flex-1 min-h-[580px] rounded-[18px] overflow-hidden border border-[#E4E7EC]">
                <Image
                  src="/woman_white_blazer_red.jpg"
                  alt="Mahasiswa dan talenta muda CareerPath"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />

                <div className="absolute top-5 right-5 flex items-center gap-2 rounded-full bg-white text-[#24262D] px-4 py-1.5 text-xs font-bold border border-[#B0D8F9]">
                  <span className="h-2 w-2 rounded-full bg-[#0F7680]" />
                  <span>O*NET v31.0 &amp; KBJI</span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 bg-white rounded-2xl p-5 border border-[#E4E7EC] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0F7680]" />
                      <span className="text-xs font-bold text-[#24262D]">Alur CareerPath</span>
                    </div>
                    <span className="rounded-md bg-[#E0EEFA] text-[#0F7680] px-2 py-0.5 text-[10px] font-bold">L1-L4</span>
                  </div>
                  <p className="text-xs font-semibold text-[#2C313A] leading-relaxed">
                    ASSESS · MAP · DEVELOP · PROVE · MATCH dalam satu rekam jejak terverifikasi bersama AI &amp; Mentor Manusia.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GoogleAuthModal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormContent />
    </Suspense>
  );
}
