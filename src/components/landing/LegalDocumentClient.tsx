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
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] shadow-xs transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>{t("Kembali ke Beranda", "Back to Home")}</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-3 border-b border-[#E2E8F0] pb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-3.5 py-1 text-xs font-semibold text-[#2563EB]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t(badgeId, badgeEn)}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172033]">
              {t(titleId, titleEn)}
            </h1>
            <p className="text-sm text-[#64748B] leading-relaxed">
              {t(subtitleId, subtitleEn)}
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="text-base sm:text-lg font-bold text-[#172033]">
                  {idx + 1}. {t(section.headingId, section.headingEn)}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {t(section.bodyId, section.bodyEn)}
                </p>
              </section>
            ))}
          </div>

          <div className="pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
            <span>{t("Kontak Tata Kelola Data: kontak@careerpath.id", "Data Governance Contact: kontak@careerpath.id")}</span>
            <div className="flex items-center gap-4 font-semibold">
              <Link href="/register" className="text-[#2563EB] hover:underline">
                {t("Daftar Akun", "Create Account")}
              </Link>
              <Link href="/login" className="text-[#172033] hover:underline">
                {t("Masuk", "Sign In")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}