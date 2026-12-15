"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export interface LegalSectionItem {
  headingId: string;
  headingEn: string;
  bodyId: string;
  bodyEn: string;
}

export function LegalDocumentClient({
  badgeId,
  badgeEn,
  titleId,
  titleEn,
  subtitleId,
  subtitleEn,
  sections,
}: {
  badgeId: string;
  badgeEn: string;
  titleId: string;
  titleEn: string;
  subtitleId: string;
  subtitleEn: string;
  sections: LegalSectionItem[];
}) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#09090b] py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E4E7EC] dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-1.5 text-xs font-bold text-[#2C313A] dark:text-zinc-200 hover:border-[#0F7680] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t("Kembali ke Beranda", "Back to Home")}</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 shadow-xs space-y-6">
          <div className="space-y-3 border-b border-zinc-100 dark:border-zinc-800 pb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E0EEFA] dark:bg-[#0F7680]/20 px-3 py-1 text-xs font-bold text-[#0F7680] dark:text-[#5EEAD4]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t(badgeId, badgeEn)}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-950 dark:text-white">
              {t(titleId, titleEn)}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t(subtitleId, subtitleEn)}
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="text-base sm:text-lg font-black text-zinc-950 dark:text-white">
                  {idx + 1}. {t(section.headingId, section.headingEn)}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {t(section.bodyId, section.bodyEn)}
                </p>
              </section>
            ))}
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
            <span>{t("Kontak Tata Kelola Data: kontak@careerpath.id", "Data Governance Contact: kontak@careerpath.id")}</span>
            <div className="flex items-center gap-3 font-bold">
              <Link href="/register" className="text-[#0F7680] hover:underline">
                {t("Daftar Akun", "Create Account")}
              </Link>
              <Link href="/login" className="text-zinc-700 dark:text-zinc-300 hover:underline">
                {t("Masuk", "Login")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
