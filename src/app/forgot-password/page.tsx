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
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] py-10 sm:py-16 px-4">
      <div className="mx-auto max-w-lg space-y-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("Kembali ke Login", "Back to Login")}</span>
        </Link>

        <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-7 sm:p-9 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600">
              <KeyRound className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight">
              {t("Lupa Kata Sandi?", "Forgot Password?")}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t(
                "Masukkan alamat email akun CareerPath Anda. Kami akan menyiapkan tautan aman satu kali pakai untuk mengatur ulang kata sandi.",
                "Enter your CareerPath account email address. We will prepare a secure one-time link to reset your password."
              )}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200 space-y-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>{successMsg}</span>
              </div>
              {devResetUrl && (
                <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800 space-y-1">
                  <p className="text-[11px] font-bold">
                    Mode Pengembangan (SMTP belum dikonfigurasi):
                  </p>
                  <Link
                    href={devResetUrl}
                    className="inline-flex items-center gap-1 font-bold text-red-700 hover:underline break-all"
                  >
                    <span>Buka Tautan Reset Kata Sandi</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-1.5">
                {t("Alamat Email Terdaftar", "Registered Email Address")}
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800 py-3 pl-11 pr-4 text-xs text-zinc-900 dark:text-white focus:border-red-600 focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-700 py-3.5 text-xs font-bold text-white shadow-xs transition-all disabled:opacity-50 cursor-pointer"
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
