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
    <div className="min-h-screen bg-[#09111F] text-white py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t("Kembali ke Beranda", "Back to Home")}</span>
          </Link>
        </div>

        <div className="rounded-[26px] border border-white/16 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-10 shadow-[0_24px_64px_rgba(9,17,31,0.5)] space-y-6">
          <div className="space-y-3 border-b border-white/12 pb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/28 border border-[#93C5FD]/30 px-3.5 py-1 text-xs font-semibold text-[#DBEAFE]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#FDE68A]" />
              <span>{t(badgeId, badgeEn)}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
              {t(titleId, titleEn)}
            </h1>
            <p className="text-sm text-white/78 leading-relaxed">
              {t(subtitleId, subtitleEn)}
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  {idx + 1}. {t(section.headingId, section.headingEn)}
                </h2>
                <p className="text-sm text-white/75 leading-relaxed">
                  {t(section.bodyId, section.bodyEn)}
                </p>
              </section>
            ))}
          </div>

          <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs text-white/65">
            <span>{t("Kontak Tata Kelola Data: kontak@careerpath.id", "Data Governance Contact: kontak@careerpath.id")}</span>
            <div className="flex items-center gap-3 font-semibold">
              <Link href="/register" className="text-[#FDE68A] hover:underline">
                {t("Daftar Akun", "Create Account")}
              </Link>
              <Link href="/login" className="text-white hover:underline">
                {t("Masuk", "Sign In")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
