"use client";

import React from "react";
import Link from "next/link";
import { RefreshCw, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16 text-white">
      <div className="max-w-md w-full rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-8 text-center space-y-5 shadow-2xl">
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white">
            {t("Kendala Memuat Halaman", "Unable to Load Page")}
          </h1>
          <p className="text-xs text-white/70 leading-relaxed">
            {t(
              "Terjadi gangguan sementara saat memproses halaman ini. Silakan coba muat ulang.",
              "A temporary error occurred while rendering this view. Please try again."
            )}
          </p>
          {error?.digest && (
            <p className="font-mono text-[10px] text-white/45">Ref: {error.digest}</p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 h-10 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("Muat Ulang", "Try Again")}</span>
          </button>
          <Link
            href="/"
            prefetch={false}
            className="flex-1 h-10 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("Beranda", "Home")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
