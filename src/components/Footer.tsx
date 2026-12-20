"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, FileText, Mail, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function Footer() {
  const pathname = usePathname();
  const { t } = useLanguage();

  if (pathname === "/") {
    return null;
  }

  return (
    <footer className="mt-auto bg-[#09111F] text-white border-t border-white/12 font-sans pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1280px] px-6 pt-12 pb-8 sm:px-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3.5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0640E5] border border-white/20 text-white">
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <span className="text-base font-semibold tracking-tight text-white">
                CareerPath
              </span>
            </Link>
            <p className="text-xs text-white/75 leading-relaxed max-w-sm">
              {t(
                "Platform bimbingan karier berbasis bukti untuk siswa dan mahasiswa: asesmen RIASEC, pemetaan O*NET dan KBJI, IDP, Skill Passport, dan validasi mentor.",
                "Evidence-based career guidance platform connecting RIASEC testing, O*NET and KBJI mapping, IDPs, Skill Passports, and human advisors."
              )}
            </p>
            <div className="pt-1 flex items-center gap-3">
              <Link
                href="/register"
                className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center transition-colors"
              >
                {t("Buat akun gratis", "Create free account")}
              </Link>
              <Link href="/login" className="text-xs font-medium text-white/80 hover:text-white">
                {t("Masuk", "Sign in")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-white">{t("Navigasi", "Navigation")}</h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li><Link href="/" className="hover:text-white">{t("Beranda", "Home")}</Link></li>
              <li><Link href="/architecture" className="hover:text-white">{t("Arsitektur", "Architecture")}</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-white">{t("5 Modul Inti", "5 Core Modules")}</h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li><Link href="/assessments" className="hover:text-white">01 ASSESS</Link></li>
              <li><Link href="/career-map" className="hover:text-white">02 MAP</Link></li>
              <li><Link href="/development-plans" className="hover:text-white">03 DEVELOP</Link></li>
              <li><Link href="/portfolio" className="hover:text-white">04 PROVE</Link></li>
              <li><Link href="/opportunities" className="hover:text-white">05 MATCH</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-white">{t("Kontak & Legal", "Contact & Legal")}</h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <a href="mailto:kontak@careerpath.id" className="inline-flex items-center gap-2 hover:text-white">
                  <Mail className="h-3.5 w-3.5 text-[#FDE68A]" strokeWidth={1.5} aria-hidden="true" />
                  <span>kontak@careerpath.id</span>
                </a>
              </li>
              <li>
                <Link href="/privacy" className="inline-flex items-center gap-2 hover:text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#93C5FD]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t("Kebijakan Privasi", "Privacy Policy")}</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex items-center gap-2 hover:text-white">
                  <FileText className="h-3.5 w-3.5 text-[#93C5FD]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t("Syarat dan Ketentuan", "Terms and Conditions")}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/12 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <span>{t("Kepemilikan data dilindungi RBAC.", "Data ownership protected under strict RBAC.")}</span>
          <span>&copy; {new Date().getFullYear()} CareerPath</span>
        </div>
      </div>
    </footer>
  );
}
