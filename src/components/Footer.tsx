"use client";

import React from "react";
import Link from "next/link";
import { Compass, Mail, ShieldCheck, FileText, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto border-t border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-950 font-sans pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1720px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand & About */}
          <div className="lg:col-span-4 space-y-3">
            <Link href="/#home" className="inline-flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-red-600 to-rose-600 text-white shadow-xs">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-black text-zinc-950 dark:text-white tracking-tight">
                  Career<span className="text-red-600">Path.</span>
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  AI-Assisted Mentoring
                </div>
              </div>
            </Link>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              {t(
                "Platform bimbingan karier terpadu untuk siswa SMP/MTs, SMA/SMK/MA, mahasiswa, dan mahasiswa akhir. Menggabungkan asesmen potensi, peta karier O*NET & KBJI, IDP, Skill Passport, serta sinergi AI dan mentor manusia.",
                "Integrated career guidance platform for secondary school and university students—uniting psychometric assessment, O*NET & KBJI mapping, IDP action plans, Skill Passport, and AI + human mentoring."
              )}
            </p>
            <Link
              href="/#about"
              className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
            >
              <span>{t("Tentang CareerPath", "About CareerPath")}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              {t("Navigasi", "Navigation")}
            </h3>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
              <li>
                <Link href="/#home" className="hover:text-red-600 transition-colors">
                  {t("Beranda", "Home")}
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-red-600 transition-colors">
                  {t("Tentang", "About")}
                </Link>
              </li>
              <li>
                <Link href="/#career-journey" className="hover:text-red-600 transition-colors">
                  {t("Perjalanan Karier", "Career Journey")}
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-red-600 transition-colors">
                  {t("Fitur Utama", "Features")}
                </Link>
              </li>
              <li>
                <Link href="/#ai-mentoring" className="hover:text-red-600 transition-colors">
                  AI Mentoring
                </Link>
              </li>
              <li>
                <Link href="/#ecosystem" className="hover:text-red-600 transition-colors">
                  {t("Ekosistem", "Ecosystem")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Modules */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              {t("5 Modul Resmi", "5 Official Modules")}
            </h3>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
              <li>
                <Link href="/assessments" className="hover:text-red-600 transition-colors">
                  01 · ASSESS ({t("Asesmen Minat & Potensi", "Assessments")})
                </Link>
              </li>
              <li>
                <Link href="/career-map" className="hover:text-red-600 transition-colors">
                  02 · MAP ({t("Peta Okupasi & Studi", "Career & Study Map")})
                </Link>
              </li>
              <li>
                <Link href="/development-plans" className="hover:text-red-600 transition-colors">
                  03 · DEVELOP ({t("Rencana Aksi IDP", "Development Plans")})
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-red-600 transition-colors">
                  04 · PROVE (Skill Passport)
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-red-600 transition-colors">
                  05 · MATCH ({t("Peluang Magang & Karier", "Opportunities")})
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              {t("Kontak & Legal", "Contact & Legal")}
            </h3>
            <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
              <li>
                <a
                  href="mailto:kontak@careerpath.id"
                  className="inline-flex items-center gap-2 hover:text-red-600 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-red-600 shrink-0" />
                  <span>kontak@careerpath.id</span>
                </a>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex items-center gap-2 hover:text-red-600 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-red-600 shrink-0" />
                  <span>{t("Kebijakan Privasi", "Privacy Policy")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-2 hover:text-red-600 transition-colors"
                >
                  <FileText className="h-3.5 w-3.5 text-red-600 shrink-0" />
                  <span>{t("Syarat dan Ketentuan", "Terms and Conditions")}</span>
                </Link>
              </li>
              <li className="pt-1 flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900 font-bold"
                >
                  {t("Masuk", "Login")}
                </Link>
                <Link
                  href="/register"
                  className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  {t("Mulai Sekarang", "Get Started")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Governance & Copyright Row */}
        <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
            <span className="font-bold text-zinc-800 dark:text-zinc-200">
              {t("Prinsip Tata Kelola:", "Governance Principles:")}
            </span>
            <span>{t("Personalisasi Berbasis Bukti", "Evidence-Based Personalization")}</span>
            <span>•</span>
            <span>Human-in-the-Loop</span>
            <span>•</span>
            <span>{t("Perlindungan Data Siswa", "Student Data Protection")}</span>
            <span>•</span>
            <span>{t("Akses Inklusif L1–L4", "Inclusive Access L1–L4")}</span>
          </div>

          <div className="text-center sm:text-right font-medium">
            &copy; {new Date().getFullYear()} CareerPath AI-Assisted Mentoring.
          </div>
        </div>
      </div>
    </footer>
  );
}
