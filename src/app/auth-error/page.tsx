"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Lock, ShieldAlert, ArrowLeft, LogIn, Home } from "lucide-react";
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
        "Anda harus masuk terlebih dahulu untuk mengakses halaman atau fitur CareerPath tersebut.",
        "You need to sign in before accessing that CareerPath page or workspace."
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
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-7 sm:p-10 shadow-sm space-y-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600">
          {reason === "forbidden" ? (
            <ShieldAlert className="h-7 w-7" />
          ) : reason === "rate_limited" ? (
            <AlertTriangle className="h-7 w-7" />
          ) : (
            <Lock className="h-7 w-7" />
          )}
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-[11px] font-mono font-bold text-zinc-700 dark:text-zinc-300">
            {info.code}
          </span>
          <h1 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight">
            {info.title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {info.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-700 px-6 py-3 text-xs font-bold text-white shadow-xs transition-colors"
          >
            <LogIn className="h-4 w-4" />
            <span>{t("Masuk ke Akun", "Go to Login")}</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 px-5 py-3 text-xs font-bold text-zinc-800 dark:text-zinc-200 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t("Kembali ke Dashboard", "Back to Dashboard")}</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 px-5 py-3 text-xs font-bold text-zinc-700 dark:text-zinc-300 transition-colors"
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
    <Suspense fallback={null}>
      <AuthErrorContent />
    </Suspense>
  );
}
