"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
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
            <span>Autentikasi Terenkripsi &amp; Terlindungi</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E40AF]">
                Portal Akses Pengguna
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.1]">
                Masuk ke Ruang <span className="text-[#1D4ED8]">Karier</span> Terintegrasi Anda.
              </h1>

              <p className="text-xs sm:text-sm text-[#475569] max-w-lg leading-relaxed">
                Masuk untuk mengakses Individual Development Plan (IDP), pemetaan minat RIASEC, validasi bukti kompetensi, dan sesi bimbingan bersama mentor.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-9">
              {resetSuccess && !error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
                  <span>Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-3 rounded-[10px] border border-[#CBD5E1] bg-white py-2.5 px-4 text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#1D4ED8] transition-colors cursor-pointer"
              >
                <GoogleIcon className="h-4 w-4" />
                <span>Masuk dengan Google</span>
              </button>

              <div className="relative my-4 flex items-center justify-center">
                <div className="w-full border-t border-[#E2E8F0]" />
                <span className="absolute bg-white px-3 text-[11px] font-medium text-[#475569]">
                  atau masuk dengan email
                </span>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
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
                      className="w-full min-h-[44px] rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-bold text-[#0F172A]">
                      Kata Sandi
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-[11px] font-semibold text-[#1E40AF] hover:underline"
                    >
                      Lupa kata sandi?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" aria-hidden="true" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder="Masukkan kata sandi"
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

                <div className="flex items-center justify-between pt-1">
                  <label htmlFor="login-remember" className="flex items-center gap-2 cursor-pointer text-xs text-[#475569]">
                    <input
                      id="login-remember"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#CBD5E1] text-[#1D4ED8]"
                    />
                    <span>Ingat sesi saya di perangkat ini</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[46px] mt-2 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#C2410C] py-3 text-xs font-bold text-white hover:bg-[#9A3412] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? "Memproses Autentikasi…" : "Masuk ke Workspace"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-xs text-[#475569]">
                Belum memiliki akun terdaftar?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#1E40AF] hover:underline"
                >
                  Daftar Akun Baru
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-[#475569]">
              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3">
                <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                <span>Enkripsi kata sandi bcrypt &amp; JWT HttpOnly</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3">
                <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                <span>Kontrol akses berbasis peran (RBAC)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E40AF]">
                  Arsitektur CareerPath
                </span>
                <span className="rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                  O*NET v31.0 &amp; KBJI
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-bold text-[#0F172A] tracking-tight">
                  Satu Profil Karier Lintas Jenjang (L1-L4)
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Seluruh asesmen, rencana pengembangan, dan artefak karya tersimpan permanen pada profil akun terproteksi.
                </p>
              </div>

              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {[
                  { step: "01 · ASSESS", title: "Psikometri RIASEC & Kompetensi", desc: "Skoring deterministik tersimpan di database untuk dasar pemetaan." },
                  { step: "02 · MAP & DEVELOP", title: "Rekomendasi Profesi & IDP", desc: "Analisis celah keahlian dan milestone terjadwal terpantau mentor." },
                  { step: "03 · PROVE & MATCH", title: "Skill Passport & Peluang Karier", desc: "Unggahan bukti terverifikasi RBAC menuju magang dan beasiswa." },
                ].map((item) => (
                  <div key={item.step} className="py-3.5 space-y-1">
                    <div className="text-[11px] font-extrabold text-[#1D4ED8]">{item.step}</div>
                    <div className="text-xs font-bold text-[#0F172A]">{item.title}</div>
                    <p className="text-[11px] text-[#475569] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                  <ShieldCheck className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                  <span>Proteksi Akses Terverifikasi</span>
                </div>
                <p className="text-[11px] text-[#475569] leading-relaxed">
                  Setiap dokumen portofolio dan catatan bimbingan dibatasi oleh kepemilikan akun dan otorisasi mentor resmi.
                </p>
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
