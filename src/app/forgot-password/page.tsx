"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Mail,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { IllustrationForgotMail } from "@/components/ui/KutubIllustrations";
import { KutubLogoMark } from "@/components/KutubLogoMark";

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
    <div className="min-h-screen bg-[#F8FAFC] py-10 sm:py-16 px-4 text-[#172033]">
      <div className="mx-auto max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>{t("Kembali ke Masuk", "Back to Login")}</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2">
            <KutubLogoMark size={26} variant="light" decorative />
            <span className="text-sm font-bold text-[#172554]">KUTUB</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-8 space-y-6 shadow-sm">
          <IllustrationForgotMail className="w-full h-36 rounded-2xl border border-[#EFF6FF]" />

          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold text-[#172033] tracking-tight">
              {t("Lupa Kata Sandi?", "Forgot Password?")}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              {t(
                "Masukkan alamat email akun KUTUB Anda untuk menerima tautan pengaturan ulang kata sandi.",
                "Enter your KUTUB account email to receive a secure one-time password reset link."
              )}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs font-medium text-[#DC2626]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-[#99F6E4] bg-[#CCFBF1]/45 p-4 text-xs font-medium text-[#0F766E] space-y-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488] mt-0.5" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
              {devResetUrl && (
                <div className="pt-2 border-t border-[#99F6E4] space-y-1">
                  <p className="text-[11px] font-bold text-[#172554]">
                    Mode Pengembangan (SMTP belum dikonfigurasi):
                  </p>
                  <Link
                    href={devResetUrl}
                    className="inline-flex items-center gap-1 font-bold text-[#2563EB] hover:underline break-all"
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
              <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#172033] mb-1.5">
                {t("Alamat Email Terdaftar", "Registered Email Address")}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] py-3 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span>
                {loading
                  ? t("Mengirim Permintaan...", "Sending Request...")
                  : t("Kirim Tautan", "Send Reset Link")}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="text-center pt-1">
              <Link href="/login" className="text-xs font-semibold text-[#64748B] hover:text-[#2563EB]">
                {t("Kembali ke Masuk", "Back to Sign In")}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}