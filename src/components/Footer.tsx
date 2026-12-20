"use client";

import React from "react";
import Link from "next/link";
import { Compass, FileText, Mail, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { ClosingElevationMotif } from "@/components/landing/CareerMotifs";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative overflow-hidden mt-auto bg-[#0B462E] text-white border-t border-[#115E3F] font-sans pb-20 lg:pb-0">
      <ClosingElevationMotif />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-14 pb-8 sm:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <Link href="/#home" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#0B462E]">
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <span className="text-base font-semibold tracking-tight text-white">
                CareerPath
              </span>
            </Link>
            <p className="text-xs text-[#D1FAE5] leading-relaxed max-w-sm">
              {t(
                "Platform bimbingan karier terstruktur untuk siswa dan mahasiswa: asesmen minat RIASEC, pemetaan O*NET dan KBJI, rencana IDP, Skill Passport, dan tinjauan mentor.",
                "Structured career guidance for secondary and university students: RIASEC assessments, O*NET and KBJI mapping, IDP plans, Skill Passports, and mentor review."
              )}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="h-9 px-4 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center shadow-xs"
              >
                {t("Daftar gratis", "Register free")}
              </Link>
              <Link
                href="/login"
                className="text-xs font-semibold text-[#FEF3C7] hover:underline"
              >
                {t("Masuk akun", "Sign in")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#FEF3C7]">
              {t("Navigasi", "Navigation")}
            </h3>
            <ul className="space-y-2 text-xs text-[#D1FAE5]">
              <li>
                <Link href="/#home" className="hover:text-white">
                  {t("Beranda", "Home")}
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-white">
                  {t("Misi & Orbit", "Mission & Orbit")}
                </Link>
              </li>
              <li>
                <Link href="/#pipeline" className="hover:text-white">
                  {t("Alur modul", "Module workflow")}
                </Link>
              </li>
              <li>
                <Link href="/#maturity" className="hover:text-white">
                  {t("Dial L1-L4", "L1-L4 Dial")}
                </Link>
              </li>
              <li>
                <Link href="/architecture" className="hover:text-white">
                  {t("Arsitektur sistem", "System architecture")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#FEF3C7]">
              {t("Modul utama", "Core modules")}
            </h3>
            <ul className="space-y-2 text-xs text-[#D1FAE5]">
              <li>
                <Link href="/assessments" className="hover:text-white">
                  {t("Asesmen minat dan potensi", "Interest and competency assessments")}
                </Link>
              </li>
              <li>
                <Link href="/career-map" className="hover:text-white">
                  {t("Peta okupasi dan jalur studi", "Occupation and study map")}
                </Link>
              </li>
              <li>
                <Link href="/development-plans" className="hover:text-white">
                  {t("Rencana aksi individu (IDP)", "Individual development plan")}
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-white">
                  {t("Portofolio dan Skill Passport", "Portfolio and Skill Passport")}
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-white">
                  {t("Peluang magang dan beasiswa", "Internships and scholarships")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#FEF3C7]">
              {t("Kontak dan legal", "Contact and legal")}
            </h3>
            <ul className="space-y-2 text-xs text-[#D1FAE5]">
              <li>
                <a
                  href="mailto:kontak@careerpath.id"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-[#FEF3C7] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>kontak@careerpath.id</span>
                </a>
              </li>
              <li>
                <Link href="/privacy" className="inline-flex items-center gap-2 hover:text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FEF3C7] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t("Kebijakan privasi", "Privacy policy")}</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex items-center gap-2 hover:text-white">
                  <FileText className="h-3.5 w-3.5 text-[#FEF3C7] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t("Syarat dan ketentuan", "Terms and conditions")}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#115E3F] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A7F3D0]">
          <span>
            {t(
              "Kepemilikan data terlindungi kontrol akses berbasis peran (RBAC).",
              "Learner data ownership protected under role-based access control."
            )}
          </span>
          <span>&copy; {new Date().getFullYear()} CareerPath AI-Assisted Mentoring</span>
        </div>

        {/* Oversized Editorial Floor Wordmark (inspired by closing horizon frame) */}
        <div className="pt-2 overflow-hidden select-none" aria-hidden="true">
          <div className="text-[13vw] sm:text-[9vw] font-semibold tracking-[-0.04em] leading-[0.86] text-[#FEF3C7]/15 text-center sm:text-left">
            CAREERPATH
          </div>
        </div>
      </div>
    </footer>
  );
}
