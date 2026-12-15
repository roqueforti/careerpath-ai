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
    <div className="min-h-screen bg-[#F6F7F9] py-10 sm:py-16 px-4">
      <div className="mx-auto max-w-lg space-y-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-[8px] border border-[#CFD3DB] bg-white px-4 py-1.5 text-xs font-bold text-[#2C313A] hover:border-[#0F7680] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("Kembali ke Login", "Back to Login")}</span>
        </Link>

        <div className="rounded-[24px] border border-[#E4E7EC] bg-white p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E0EEFA] text-[#0F7680]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight">
              {t("Atur Ulang Kata Sandi", "Reset Password")}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {t(
                "Gunakan kombinasi minimal 8 karakter yang terdiri dari huruf dan angka.",
                "Use at least 8 characters combining letters and numbers."
              )}
            </p>
          </div>

          {checkingToken ? (
            <div className="py-8 text-center space-y-3">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#E4E7EC] border-t-[#0F7680]" />
              <p className="text-xs font-medium text-zinc-500">
                {t("Memvalidasi tautan keamanan...", "Validating security token...")}
              </p>
            </div>
          ) : !tokenValid ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span>{tokenError}</span>
              </div>
              <Link
                href="/forgot-password"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] py-3 text-xs font-bold text-white"
              >
                <span>{t("Minta Tautan Reset Baru", "Request New Reset Link")}</span>
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>
                  {t(
                    "Kata sandi berhasil diperbarui. Mengalihkan ke halaman login...",
                    "Password successfully updated. Redirecting to login..."
                  )}
                </span>
              </div>
              <Link
                href="/login?reset=success"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] py-3 text-xs font-bold text-white"
              >
                <span>{t("Masuk Sekarang", "Sign In Now")}</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Kata Sandi Baru", "New Password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Minimal 8 karakter (huruf & angka)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-11 pr-11 text-xs text-[#24262D] focus:border-[#0F7680] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                  {t("Konfirmasi Kata Sandi Baru", "Confirm New Password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] border border-[#CFD3DB] bg-[#F6F7F9] py-2.5 pl-11 pr-4 text-xs text-[#24262D] focus:border-[#0F7680] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0F7680] hover:bg-[#0C6068] py-3 text-xs font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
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
