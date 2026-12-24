"use client";

import React from "react";
import Link from "next/link";
import { FileText, Mail, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KutubLogoMark } from "@/components/KutubLogoMark";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto bg-white text-[#172033] border-t border-[#E2E8F0] font-sans pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1280px] px-6 pt-12 pb-8 sm:px-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3.5">
            <Link href="/" className="group/logo inline-flex items-center gap-2.5">
              <KutubLogoMark size={32} variant="light" decorative />
              <span className="text-base font-bold tracking-tight text-[#172554]">
                KUTUB
              </span>
            </Link>
            <p className="text-xs text-[#64748B] leading-relaxed max-w-sm">
              {t(
                "Platform pengembangan karier edukatif untuk pelajar dan mahasiswa Indonesia: asesmen RIASEC, pemetaan O*NET & KBJI, IDP, Skill Passport, dan bimbingan mentor.",
                "Modern educational career development platform connecting RIASEC testing, O*NET and KBJI mapping, IDPs, Skill Passports, and human advisors."
              )}
            </p>
            <div className="pt-1 flex items-center gap-3">
              <Link
                href="/register"
                className="h-9 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center transition-colors"
              >
                {t("Buat akun gratis", "Create free account")}
              </Link>
              <Link href="/login" className="text-xs font-semibold text-[#475569] hover:text-[#172033]">
                {t("Masuk", "Sign in")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-bold text-[#172033]">{t("Navigasi", "Navigation")}</h3>
            <ul className="space-y-2 text-xs text-[#64748B]">
              <li><Link href="/" className="hover:text-[#2563EB] transition-colors">{t("Beranda", "Home")}</Link></li>
              <li><Link href="/architecture" className="hover:text-[#2563EB] transition-colors">{t("Arsitektur", "Architecture")}</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#2563EB] transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold text-[#172033]">{t("5 Modul Inti", "5 Core Modules")}</h3>
            <ul className="space-y-2 text-xs text-[#64748B]">
              <li><Link href="/assessments" className="hover:text-[#2563EB] transition-colors">01 ASSESS</Link></li>
              <li><Link href="/career-map" className="hover:text-[#2563EB] transition-colors">02 MAP</Link></li>
              <li><Link href="/development-plans" className="hover:text-[#2563EB] transition-colors">03 DEVELOP</Link></li>
              <li><Link href="/portfolio" className="hover:text-[#2563EB] transition-colors">04 PROVE</Link></li>
              <li><Link href="/opportunities" className="hover:text-[#2563EB] transition-colors">05 MATCH</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold text-[#172033]">{t("Kontak & Legal", "Contact & Legal")}</h3>
            <ul className="space-y-2 text-xs text-[#64748B]">
              <li>
                <a href="mailto:kontak@careerpath.id" className="inline-flex items-center gap-2 hover:text-[#2563EB] transition-colors">
                  <Mail className="h-3.5 w-3.5 text-[#D97706]" strokeWidth={1.75} aria-hidden="true" />
                  <span>kontak@careerpath.id</span>
                </a>
              </li>
              <li>
                <Link href="/privacy" className="inline-flex items-center gap-2 hover:text-[#2563EB] transition-colors">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t("Kebijakan Privasi", "Privacy Policy")}</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex items-center gap-2 hover:text-[#2563EB] transition-colors">
                  <FileText className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t("Syarat dan Ketentuan", "Terms and Conditions")}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <span>{t("Kepemilikan data dilindungi RBAC.", "Data ownership protected under strict RBAC.")}</span>
          <span>&copy; {new Date().getFullYear()} KUTUB Career Development Platform</span>
        </div>
      </div>
    </footer>
  );
}