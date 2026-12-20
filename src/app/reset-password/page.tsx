"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const token = searchParams.get("token") || "";

  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function verifyToken() {
      if (!token) {
        setTokenValid(false);
        setTokenError(t("Token reset kata sandi tidak ditemukan di URL.", "Reset token missing from URL."));
        setCheckingToken(false);
        return;
      }

      try {
        const res = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (res.ok && data.valid) {
          setTokenValid(true);
        } else {
          setTokenValid(false);
          setTokenError(data.error || t("Token tidak valid atau sudah kedaluwarsa.", "Invalid or expired token."));
        }
      } catch {
        setTokenValid(false);
        setTokenError(t("Gagal memverifikasi tautan reset.", "Failed to validate reset link."));
      } finally {
        setCheckingToken(false);
      }
    }

    verifyToken();
  }, [token, t]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError(t("Kata sandi baru minimal 8 karakter.", "New password must be at least 8 characters."));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t("Konfirmasi kata sandi tidak cocok.", "Password confirmation does not match."));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || t("Gagal memperbarui kata sandi.", "Failed to update password."));
        setSubmitting(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login?reset=success");
      }, 1500);
    } catch {
      setError(t("Terjadi gangguan koneksi ke server.", "Server connection error."));
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09111F] py-10 sm:py-16 px-4 text-white">
      <div className="mx-auto max-w-lg space-y-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("Kembali ke Login", "Back to Login")}</span>
        </Link>

        <div className="rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-7 sm:p-9 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0640E5]/25 border border-[#93C5FD]/30 text-[#93C5FD]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {t("Atur Ulang Kata Sandi", "Reset Password")}
            </h1>
            <p className="text-xs sm:text-sm text-white/65">
              {t(
                "Gunakan kombinasi minimal 8 karakter yang terdiri dari huruf dan angka.",
                "Use at least 8 characters combining letters and numbers."
              )}
            </p>
          </div>

          {checkingToken ? (
            <div className="py-8 text-center space-y-3">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6]" />
              <p className="text-xs font-medium text-white/65">
                {t("Memvalidasi tautan keamanan...", "Validating security token...")}
              </p>
            </div>
          ) : !tokenValid ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
                <span>{tokenError}</span>
              </div>
              <Link
                href="/forgot-password"
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white py-3 text-xs font-semibold text-[#09111F] transition-colors"
              >
                <span>{t("Minta Tautan Reset Baru", "Request New Reset Link")}</span>
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300 mt-0.5" aria-hidden="true" />
                <span>
                  {t(
                    "Kata sandi berhasil diperbarui. Mengalihkan ke halaman login...",
                    "Password successfully updated. Redirecting to login..."
                  )}
                </span>
              </div>
              <Link
                href="/login?reset=success"
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white py-3 text-xs font-semibold text-[#09111F] transition-colors"
              >
                <span>{t("Masuk Sekarang", "Sign In Now")}</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="reset-password" className="block text-xs font-semibold text-white/85 mb-1.5">
                  {t("Kata Sandi Baru", "New Password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-4 w-4 text-white/45" aria-hidden="true" />
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Minimal 8 karakter (huruf & angka)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 pl-11 pr-11 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute right-3 top-2 p-1.5 rounded-lg text-white/50 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-semibold text-white/85 mb-1.5">
                  {t("Konfirmasi Kata Sandi Baru", "Confirm New Password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-4 w-4 text-white/45" aria-hidden="true" />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 pl-11 pr-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white py-3 text-xs font-semibold text-[#09111F] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {submitting
                    ? t("Menyimpan Kata Sandi...", "Updating Password...")
                    : t("Simpan Kata Sandi Baru", "Save New Password")}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
