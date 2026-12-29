"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
import { KutubAtmosphere } from "@/components/KutubAtmosphere";
import { hardNavigateToPath, resolvePostAuthPath } from "@/lib/auth/client-redirect";

function LoginFormContent() {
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

  useEffect(() => {
    if (errorParam === "forbidden" || errorParam === "session_expired") return;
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

      const target = resolvePostAuthPath({
        onboardingCompleted: data.onboardingCompleted,
        nextPath,
        redirectTo: data.redirectTo,
        role: data.user?.role,
      });
      hardNavigateToPath(target);
    } catch (err) {
      console.error("Login submit error:", err);
      setError("Terjadi gangguan koneksi saat menghubungi server. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div
      data-kutub-stage="active"
      className="relative min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#09111F] text-white font-sans overflow-x-clip"
    >
      <KutubAtmosphere forcedKind="aurora-ribbons" labelOverride="KUTUB · ACCESS PORTAL" />
      <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#071024] border-r border-white/10 text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 pointer-events-none"
          style={{ backgroundImage: "url('/bg-login-portal.jpg')" }}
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
            badge="Kori · Senang Ketemu Lagi"
            step={6}
            message="Masuk pakai email atau Google yuk—progres belajar, portofolio, dan catatan mentormu menunggu di dalam."
          />
          <h2 className="text-3xl font-semibold tracking-tight leading-snug text-white">
            Lanjutkan langkahmu menuju karier impian, satu progres nyata setiap hari.
          </h2>
          <p className="text-sm text-[#DBEAFE]/85 leading-relaxed">
            Setiap hasil asesmen, roadmap skill, dan bukti proyekmu tersimpan aman dan siap direview langsung oleh mentor pembimbing.
          </p>
          <div className="space-y-3 border-t border-white/14 pt-5 text-xs text-[#DBEAFE]/85">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#FDE68A] shrink-0" aria-hidden="true" />
              <span>Enkripsi kata sandi bcrypt &amp; JWT HttpOnly</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
              <span>Kontrol akses berbasis peran (RBAC)</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 font-mono text-[11px] text-[#93C5FD]/85">O*NET v31.0 / KBJI / Holland RIASEC</div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-8 sm:px-12 lg:px-16 relative">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 80% 15%, rgba(6, 64, 229, 0.16), transparent 45%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-md mx-auto space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-[#93C5FD] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <span className="text-xs text-white/65">
              Belum punya akun?{" "}
              <Link href="/register" className="font-semibold text-[#93C5FD] hover:text-white hover:underline">
                Daftar
              </Link>
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
              Masuk ke workspace Anda
            </h1>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              Akses asesmen minat RIASEC, rencana IDP, dan Skill Passport dalam satu akun.
            </p>
          </div>

          <div className="lg:hidden">
            <KoriCompanionBanner
              seamless
              badge="Kori · Senang Ketemu Lagi"
              step={6}
              message="Senang melihatmu lagi! Masuk pakai email atau Google untuk lanjut."
            />
          </div>

          <div className="rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl space-y-4">
            {resetSuccess && !error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300 mt-0.5" aria-hidden="true" />
                <span>Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/15 p-3.5 text-xs font-medium text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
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
              <div className="h-px flex-1 bg-white/12" />
              <span className="text-[11px] text-white/50">atau masuk dengan email</span>
              <div className="h-px flex-1 bg-white/12" />
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-white/85 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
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
                    className="w-full h-10 rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-white/85">
                    Kata Sandi
                  </label>
                  <Link href="/forgot-password" className="text-[11px] font-medium text-[#93C5FD] hover:text-white hover:underline">
                    Lupa kata sandi?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-white/45" aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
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

              <label htmlFor="login-remember" className="flex items-center gap-2 cursor-pointer text-xs text-white/70">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/30 bg-[#09111F] text-[#0640E5]"
                />
                <span>Ingat sesi saya di perangkat ini</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-xs font-semibold text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span>{loading ? "Memproses Autentikasi…" : "Masuk ke Workspace"}</span>
              </button>
            </form>

            <div className="border-t border-white/12 pt-4 text-center text-xs text-white/65">
              Belum memiliki akun?{" "}
              <Link href="/register" className="font-semibold text-[#93C5FD] hover:text-white hover:underline">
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
    <Suspense fallback={<div className="min-h-screen bg-[#09111F]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
