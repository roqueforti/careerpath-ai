"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setDevResetUrl(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || t("Gagal memproses permintaan.", "Failed to process request."));
        setLoading(false);
        return;
      }

      setSuccessMsg(data.message);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err) {
      console.error("Forgot password submit error:", err);
      setError(t("Terjadi gangguan koneksi ke server.", "Connection error while contacting server."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09111F] py-10 sm:py-16 px-4 text-white flex flex-col justify-center">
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
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {t("Lupa Kata Sandi?", "Forgot Password?")}
            </h1>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              {t(
                "Masukkan alamat email akun Kutub Anda. Kami akan menyiapkan tautan aman satu kali pakai untuk mengatur ulang kata sandi.",
                "Enter your Kutub account email address. We will prepare a secure one-time link to reset your password."
              )}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-xs font-medium text-emerald-200 space-y-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300 mt-0.5" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
              {devResetUrl && (
                <div className="pt-2 border-t border-emerald-400/20 space-y-1">
                  <p className="text-[11px] font-bold text-[#FDE68A]">
                    Mode Pengembangan (SMTP belum dikonfigurasi):
                  </p>
                  <Link
                    href={devResetUrl}
                    className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline break-all"
                  >
                    <span>Buka Tautan Reset Kata Sandi</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-xs font-semibold text-white/85 mb-1.5">
                {t("Alamat Email Terdaftar", "Registered Email Address")}
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-4 w-4 text-white/45" aria-hidden="true" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2.5 pl-11 pr-4 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:bg-[#09111F] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white py-3 text-xs font-semibold text-[#09111F] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span>
                {loading
                  ? t("Mengirim Permintaan...", "Sending Request...")
                  : t("Kirim Tautan Reset", "Send Reset Link")}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
