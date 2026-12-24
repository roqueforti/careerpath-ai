"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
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
    <div className="min-h-screen bg-[#F8FAFC] py-10 sm:py-16 px-4 text-[#172033]">
      <div className="mx-auto max-w-md space-y-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>{t("Kembali ke Login", "Back to Login")}</span>
        </Link>

        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-[#172033] tracking-tight">
              {t("Atur Ulang Kata Sandi", "Reset Password")}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B]">
              {t(
                "Gunakan kombinasi minimal 8 karakter yang terdiri dari huruf dan angka.",
                "Use at least 8 characters combining letters and numbers."
              )}
            </p>
          </div>

          {checkingToken ? (
            <div className="py-8 text-center space-y-3">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB]" />
              <p className="text-xs font-medium text-[#64748B]">
                {t("Memvalidasi tautan keamanan...", "Validating security token...")}
              </p>
            </div>
          ) : !tokenValid ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs font-medium text-[#DC2626]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{tokenError}</span>
              </div>
              <Link
                href="/forgot-password"
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] py-3 text-xs font-semibold text-white transition-colors"
              >
                <span>{t("Minta Tautan Reset Baru", "Request New Reset Link")}</span>
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#99F6E4] bg-[#CCFBF1]/50 p-4 text-xs font-medium text-[#0F766E]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488] mt-0.5" aria-hidden="true" />
                <span>
                  {t(
                    "Kata sandi berhasil diperbarui. Mengalihkan ke halaman login...",
                    "Password successfully updated. Redirecting to login..."
                  )}
                </span>
              </div>
              <Link
                href="/login?reset=success"
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] py-3 text-xs font-semibold text-white transition-colors"
              >
                <span>{t("Masuk Sekarang", "Sign In Now")}</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs font-medium text-[#DC2626]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="reset-password" className="block text-xs font-semibold text-[#172033] mb-1.5">
                  {t("Kata Sandi Baru", "New Password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Minimal 8 karakter (huruf & angka)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-11 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute right-3 top-2 p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-semibold text-[#172033] mb-1.5">
                  {t("Konfirmasi Kata Sandi Baru", "Confirm New Password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] py-3 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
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
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}