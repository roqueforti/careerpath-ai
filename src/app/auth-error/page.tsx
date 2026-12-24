"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Home, Lock, LogIn, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const reason = searchParams.get("reason") || "unauthorized";

  const errorMap: Record<
    string,
    { title: string; description: string; code: string }
  > = {
    unauthorized: {
      code: "401 // UNAUTHORIZED",
      title: t("Autentikasi Diperlukan", "Authentication Required"),
      description: t(
        "Anda harus masuk terlebih dahulu untuk mengakses halaman atau fitur KUTUB tersebut.",
        "You need to sign in before accessing that KUTUB page or workspace."
      ),
    },
    session_expired: {
      code: "401 // SESSION_EXPIRED",
      title: t("Sesi Anda Telah Berakhir", "Session Expired"),
      description: t(
        "Sesi masuk Anda telah berakhir atau dicabut. Silakan masuk kembali untuk melanjutkan dengan aman.",
        "Your authentication session has expired or been revoked. Please sign in again to continue safely."
      ),
    },
    forbidden: {
      code: "403 // FORBIDDEN",
      title: t("Akses Peran Tidak Diizinkan", "Access Denied"),
      description: t(
        "Akun Anda tidak memiliki hak akses peran (RBAC) untuk membuka portal atau sumber daya ini.",
        "Your account role does not have permission to open this portal or resource."
      ),
    },
    invalid_token: {
      code: "400 // INVALID_TOKEN",
      title: t("Token Tidak Valid atau Kedaluwarsa", "Invalid or Expired Token"),
      description: t(
        "Tautan verifikasi atau reset kata sandi sudah tidak berlaku. Silakan ajukan tautan baru.",
        "This verification or password reset link is invalid or expired. Please request a new one."
      ),
    },
    rate_limited: {
      code: "429 // RATE_LIMITED",
      title: t("Batas Percobaan Terlampaui", "Too Many Attempts"),
      description: t(
        "Terlalu banyak percobaan autentikasi gagal dalam waktu singkat. Tunggu beberapa menit sebelum mencoba kembali.",
        "Too many failed authentication attempts in a short window. Please wait a few minutes and try again."
      ),
    },
  };

  const info = errorMap[reason] || errorMap.unauthorized;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6 text-[#172033]">
      <div className="w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-10 space-y-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
          {reason === "forbidden" ? (
            <ShieldAlert className="h-7 w-7 text-[#DC2626]" />
          ) : reason === "rate_limited" ? (
            <AlertTriangle className="h-7 w-7 text-[#D97706]" />
          ) : (
            <Lock className="h-7 w-7" />
          )}
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 text-[11px] font-mono font-bold text-[#2563EB]">
            {info.code}
          </span>
          <h1 className="text-2xl font-bold text-[#172033] tracking-tight">
            {info.title}
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            {info.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <Link
            href="/login"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-6 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            <LogIn className="h-4 w-4" />
            <span>{t("Masuk ke Akun", "Go to Login")}</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-5 py-3 text-xs font-semibold text-[#172033] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t("Kembali ke Dashboard", "Back to Dashboard")}</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#475569] transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>{t("Beranda", "Home")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <AuthErrorContent />
    </Suspense>
  );
}