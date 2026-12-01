"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  MailCheck,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Send,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">(
    token ? "verifying" : "idle"
  );
  const [message, setMessage] = useState<string>("");
  const [resending, setResending] = useState(false);
  const [devVerificationUrl, setDevVerificationUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    let active = true;
    async function verify() {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (!active) return;

        if (res.ok && data.success) {
          setStatus("verified");
          setMessage(
            data.message ||
              t("Alamat email Anda berhasil diverifikasi.", "Your email has been verified.")
          );
        } else {
          setStatus("error");
          setMessage(
            data.error ||
              t("Token verifikasi tidak valid atau kedaluwarsa.", "Verification token invalid or expired.")
          );
        }
      } catch {
        if (!active) return;
        setStatus("error");
        setMessage(t("Gagal menghubungi server verifikasi.", "Failed to reach verification service."));
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [token, t]);

  async function handleResend() {
    setResending(true);
    setDevVerificationUrl(null);
    try {
      const res = await fetch("/api/auth/resend-verification", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatus("error");
        setMessage(data.error || t("Silakan masuk terlebih dahulu.", "Please sign in first."));
      } else if (data.alreadyVerified) {
        setStatus("verified");
        setMessage(t("Email Anda sudah terverifikasi sebelumnya.", "Your email is already verified."));
      } else {
        setStatus("idle");
        setMessage(
          data.emailSent
            ? t("Tautan verifikasi baru telah dikirim ke email Anda.", "A new verification link has been sent.")
            : t(
                "Permintaan verifikasi dicatat. Layanan pengiriman email eksternal belum dikonfigurasi pada server ini.",
                "Verification token issued. External email delivery is not configured on this server."
              )
        );
        if (data.devVerificationUrl) {
          setDevVerificationUrl(data.devVerificationUrl);
        }
      }
    } catch {
      setStatus("error");
      setMessage(t("Terjadi gangguan koneksi.", "Connection error."));
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] py-10 sm:py-16 px-4">
      <div className="mx-auto max-w-lg space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("Ke Dashboard", "Go to Dashboard")}</span>
        </Link>

        <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-7 sm:p-9 shadow-xs space-y-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600">
            <MailCheck className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight">
              {t("Verifikasi Alamat Email", "Email Verification")}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {t(
                "Verifikasi email memastikan keamanan pemulihan akun serta notifikasi bimbingan mentor.",
                "Email verification secures account recovery and mentor notifications."
              )}
            </p>
          </div>

          {status === "verifying" && (
            <div className="py-4 space-y-2">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-zinc-300 border-t-red-600" />
              <p className="text-xs text-zinc-500">
                {t("Memverifikasi token Anda...", "Verifying your token...")}
              </p>
            </div>
          )}

          {status === "verified" && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-900 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {status === "error" && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800 flex items-center justify-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {status === "idle" && message && (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs font-medium text-zinc-800 space-y-2 text-left">
              <p>{message}</p>
              {devVerificationUrl && (
                <Link
                  href={devVerificationUrl}
                  className="inline-flex items-center gap-1 font-bold text-red-600 hover:underline break-all"
                >
                  <span>Buka Tautan Verifikasi (Mode Dev)</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </Link>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            {status !== "verified" && (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-700 px-6 py-3 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {resending
                    ? t("Mengirim...", "Sending...")
                    : t("Kirim Ulang Tautan Verifikasi", "Resend Verification Link")}
                </span>
              </button>
            )}

            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-700 px-6 py-3 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50"
            >
              <span>{t("Lanjutkan ke Onboarding", "Continue to Onboarding")}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
