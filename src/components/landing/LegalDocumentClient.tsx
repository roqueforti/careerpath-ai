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
    <div className="min-h-screen bg-[#F5F7FA] py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#E5E8EF] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0640E5] hover:text-[#0640E5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t("Kembali ke Beranda", "Back to Home")}</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E5E8EF] bg-white p-6 sm:p-10 shadow-2xs space-y-6">
          <div className="space-y-3 border-b border-[#E5E8EF] pb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-3 py-1 text-xs font-semibold text-[#92400E]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C2410C]" />
              <span>{t(badgeId, badgeEn)}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0F172A]">
              {t(titleId, titleEn)}
            </h1>
            <p className="text-sm text-[#334155] leading-relaxed">
              {t(subtitleId, subtitleEn)}
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="text-base sm:text-lg font-semibold text-[#0F172A]">
                  {idx + 1}. {t(section.headingId, section.headingEn)}
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {t(section.bodyId, section.bodyEn)}
                </p>
              </section>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E5E8EF] flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
            <span>{t("Kontak Tata Kelola Data: kontak@careerpath.id", "Data Governance Contact: kontak@careerpath.id")}</span>
            <div className="flex items-center gap-3 font-semibold">
              <Link href="/register" className="text-[#C2410C] hover:underline">
                {t("Daftar Akun", "Create Account")}
              </Link>
              <Link href="/login" className="text-[#0640E5] hover:underline">
                {t("Masuk", "Sign In")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
