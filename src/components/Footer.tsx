"use client";

import React from "react";
import Link from "next/link";
import { Compass, Mail, ShieldCheck, FileText, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

/**
 * Qwyse-structured anchor footer styled in Ruangguru Deep Navy (#0A2540)
 * with high-contrast Teal (#20A4B0) and Orange (#F26D0F / #C94E00) accents.
 */
export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto bg-[#0A2540] text-white border-t border-[#163A5C] font-sans pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand & About */}
          <div className="lg:col-span-4 space-y-3.5">
            <Link href="/#home" className="inline-flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F7680] text-white">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-lg font-bold tracking-tight text-white">
                  Career<span className="text-[#20A4B0]">Path.</span>
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  AI-Assisted Mentoring
                </div>
              </div>
            </Link>
            <p className="text-xs text-slate-200 leading-relaxed max-w-sm">
              {t(
                "Platform bimbingan karier terpadu untuk siswa SMP/MTs, SMA/SMK/MA, mahasiswa, dan mahasiswa akhir: asesmen minat, pemetaan O*NET & KBJI, IDP, Skill Passport, dan bimbingan mentor.",
                "Integrated career guidance platform for secondary school and university students: psychometric assessment, O*NET & KBJI mapping, IDP action plans, Skill Passport, and mentoring."
              )}
            </p>
            <Link
              href="/#about"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5EEAD4] hover:underline"
            >
              <span>{t("Tentang CareerPath", "About CareerPath")}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              {t("Navigasi", "Navigation")}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-200 font-medium">
              <li>
                <Link href="/#home" className="hover:text-[#5EEAD4] transition-colors">
                  {t("Beranda", "Home")}
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-[#5EEAD4] transition-colors">
                  {t("Tentang", "About")}
                </Link>
              </li>
              <li>
                <Link href="/#career-journey" className="hover:text-[#5EEAD4] transition-colors">
                  {t("Perjalanan Karier", "Career Journey")}
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#5EEAD4] transition-colors">
                  {t("Fitur Utama", "Features")}
                </Link>
              </li>
              <li>
                <Link href="/#ai-mentoring" className="hover:text-[#5EEAD4] transition-colors">
                  AI Mentoring
                </Link>
              </li>
              <li>
                <Link href="/#ecosystem" className="hover:text-[#5EEAD4] transition-colors">
                  {t("Ekosistem", "Ecosystem")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Modules */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              {t("5 Modul Resmi", "5 Official Modules")}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-200 font-medium">
              <li>
                <Link href="/assessments" className="hover:text-[#5EEAD4] transition-colors">
                  01 · ASSESS ({t("Asesmen Minat & Potensi", "Assessments")})
                </Link>
              </li>
              <li>
                <Link href="/career-map" className="hover:text-[#5EEAD4] transition-colors">
                  02 · MAP ({t("Peta Okupasi & Studi", "Career & Study Map")})
                </Link>
              </li>
              <li>
                <Link href="/development-plans" className="hover:text-[#5EEAD4] transition-colors">
                  03 · DEVELOP ({t("Rencana Aksi IDP", "Development Plans")})
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-[#5EEAD4] transition-colors">
                  04 · PROVE (Skill Passport)
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-[#5EEAD4] transition-colors">
                  05 · MATCH ({t("Peluang Magang & Karier", "Opportunities")})
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              {t("Kontak & Legal", "Contact & Legal")}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-200 font-medium">
              <li>
                <a
                  href="mailto:kontak@careerpath.id"
                  className="inline-flex items-center gap-2 hover:text-[#5EEAD4] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#20A4B0] shrink-0" />
                  <span>kontak@careerpath.id</span>
                </a>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex items-center gap-2 hover:text-[#5EEAD4] transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#20A4B0] shrink-0" />
                  <span>{t("Kebijakan Privasi", "Privacy Policy")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-2 hover:text-[#5EEAD4] transition-colors"
                >
                  <FileText className="h-3.5 w-3.5 text-[#20A4B0] shrink-0" />
                  <span>{t("Syarat dan Ketentuan", "Terms and Conditions")}</span>
                </Link>
              </li>
              <li className="pt-2 flex flex-wrap items-center gap-2">
                <Link
                  href="/login"
                  className="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-[8px] border border-slate-500 text-white hover:bg-white/10 font-semibold transition-colors"
                >
                  {t("Masuk", "Sign In")}
                </Link>
                <Link
                  href="/register"
                  className="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-[8px] bg-[#F26D0F] hover:bg-[#DF620B] text-[#0A2540] font-bold transition-colors"
                >
                  {t("Daftar Gratis", "Get Started Free")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Governance & Copyright Row */}
        <div className="border-t border-[#163A5C] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-300">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-semibold text-white">
              {t("Prinsip Tata Kelola:", "Governance Principles:")}
            </span>
            <span>{t("Personalisasi Berbasis Bukti", "Evidence-Based Personalization")}</span>
            <span aria-hidden="true">·</span>
            <span>Human-in-the-Loop</span>
            <span aria-hidden="true">·</span>
            <span>{t("Perlindungan Data Siswa", "Student Data Protection")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Akses Inklusif L1-L4", "Inclusive Access L1-L4")}</span>
          </div>

          <div className="text-center sm:text-right font-medium text-slate-200">
            &copy; {new Date().getFullYear()} CareerPath AI-Assisted Mentoring.
          </div>
        </div>
      </div>
    </footer>
  );
}
