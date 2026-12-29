"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KoriPenguinSvg } from "@/components/KoriMascot";
import { KutubLogoMark } from "@/components/KutubLogoMark";

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16 text-white">
      <div className="max-w-lg w-full rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-8 sm:p-10 text-center space-y-6 shadow-2xl">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-white/75">
          <KutubLogoMark size={24} variant="dark" decorative />
          <span>Kutub</span>
        </div>

        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#93C5FD]/25 bg-[#0640E5]/15">
          <KoriPenguinSvg step={4} size={72} seedKey="NotFoundKori" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/25 px-3 py-0.5 font-mono text-[11px] font-semibold text-[#DBEAFE]">
            HTTP 404
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t("Halaman Tidak Ditemukan", "Page Not Found")}
          </h1>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            {t(
              "Rute yang Anda tuju tidak tersedia atau telah berpindah. Mari kembali ke jalur navigasi karier Kutub.",
              "The route you requested does not exist or has moved. Return to the main Kutub career workspace."
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            prefetch={false}
            className="w-full sm:w-auto h-10 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("Kembali ke Beranda", "Back to Home")}</span>
          </Link>
          <Link
            href="/dashboard"
            prefetch={false}
            className="w-full sm:w-auto h-10 px-5 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Compass className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>{t("Buka Dashboard", "Open Dashboard")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
