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
    <div className="min-h-screen bg-[#09111F] py-10 sm:py-16 px-4 text-white">
      <div className="mx-auto max-w-lg space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("Ke Dashboard", "Go to Dashboard")}</span>
        </Link>

        <div className="rounded-[24px] border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-7 sm:p-9 space-y-6 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0640E5]/25 border border-[#93C5FD]/30 text-[#93C5FD]">
            <MailCheck className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {t("Verifikasi Alamat Email", "Email Verification")}
            </h1>
            <p className="text-xs sm:text-sm text-white/65">
              {t(
                "Verifikasi email memastikan keamanan pemulihan akun serta notifikasi bimbingan mentor.",
                "Email verification secures account recovery and mentor notifications."
              )}
            </p>
          </div>

          {status === "verifying" && (
            <div className="py-4 space-y-2">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6]" />
              <p className="text-xs text-white/65">
                {t("Memverifikasi token Anda...", "Verifying your token...")}
              </p>
            </div>
          )}

          {status === "verified" && (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-xs font-medium text-emerald-200 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {status === "error" && (
            <div className="rounded-2xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200 flex items-center justify-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-300 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {status === "idle" && message && (
            <div className="rounded-2xl border border-white/14 bg-[#09111F]/70 p-4 text-xs font-medium text-white/85 space-y-2 text-left">
              <p>{message}</p>
              {devVerificationUrl && (
                <Link
                  href={devVerificationUrl}
                  className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline break-all"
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
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-2.5 text-xs font-semibold text-[#09111F] cursor-pointer disabled:opacity-50 transition-colors"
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
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/8 px-6 py-3 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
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
