"use client";

import React from "react";
import Link from "next/link";
import { Compass, Mail, ShieldCheck, FileText } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto bg-white text-[#111827] border-t border-[#E5E8EF] font-sans pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3">
            <Link href="/#home" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#115E3F] text-white">
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <span className="text-base font-semibold tracking-tight text-[#111827]">
                CareerPath
              </span>
            </Link>
            <p className="text-xs text-[#4B5565] leading-relaxed max-w-sm">
              {t(
                "Sistem bimbingan karier terstruktur untuk siswa dan mahasiswa: asesmen minat RIASEC, pemetaan O*NET dan KBJI, rencana IDP, Skill Passport, dan tinjauan mentor.",
                "Structured career guidance for secondary and university students: RIASEC assessments, O*NET and KBJI mapping, IDP plans, Skill Passports, and mentor review."
              )}
            </p>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#111827]">
              {t("Navigasi", "Navigation")}
            </h3>
            <ul className="space-y-2 text-xs text-[#4B5565]">
              <li>
                <Link href="/#home" className="hover:text-[#111827]">
                  {t("Beranda", "Home")}
                </Link>
              </li>
              <li>
                <Link href="/#pipeline" className="hover:text-[#111827]">
                  {t("Alur modul", "Module workflow")}
                </Link>
              </li>
              <li>
                <Link href="/#maturity" className="hover:text-[#111827]">
                  {t("Tahapan L1 sampai L4", "L1 to L4 progression")}
                </Link>
              </li>
              <li>
                <Link href="/#mentoring" className="hover:text-[#111827]">
                  {t("AI dan mentor", "AI and mentors")}
                </Link>
              </li>
              <li>
                <Link href="/architecture" className="hover:text-[#111827]">
                  {t("Arsitektur sistem", "System architecture")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#111827]">
              {t("Modul utama", "Core modules")}
            </h3>
            <ul className="space-y-2 text-xs text-[#4B5565]">
              <li>
                <Link href="/assessments" className="hover:text-[#111827]">
                  {t("Asesmen minat dan potensi", "Interest and competency assessments")}
                </Link>
              </li>
              <li>
                <Link href="/career-map" className="hover:text-[#111827]">
                  {t("Peta okupasi dan jalur studi", "Occupation and study map")}
                </Link>
              </li>
              <li>
                <Link href="/development-plans" className="hover:text-[#111827]">
                  {t("Rencana aksi individu (IDP)", "Individual development plan")}
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-[#111827]">
                  {t("Portofolio dan Skill Passport", "Portfolio and Skill Passport")}
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-[#111827]">
                  {t("Peluang magang dan beasiswa", "Internships and scholarships")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#111827]">
              {t("Kontak dan legal", "Contact and legal")}
            </h3>
            <ul className="space-y-2 text-xs text-[#4B5565]">
              <li>
                <a
                  href="mailto:kontak@careerpath.id"
                  className="inline-flex items-center gap-2 hover:text-[#111827]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#5B6472] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>kontak@careerpath.id</span>
                </a>
              </li>
              <li>
                <Link href="/privacy" className="inline-flex items-center gap-2 hover:text-[#111827]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#5B6472] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t("Kebijakan privasi", "Privacy policy")}</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex items-center gap-2 hover:text-[#111827]">
                  <FileText className="h-3.5 w-3.5 text-[#5B6472] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t("Syarat dan ketentuan", "Terms and conditions")}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E5E8EF] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5B6472]">
          <span>
            {t(
              "Kepemilikan data terlindungi kontrol akses berbasis peran (RBAC).",
              "Learner data ownership protected under role-based access control."
            )}
          </span>
          <span>&copy; {new Date().getFullYear()} CareerPath AI-Assisted Mentoring</span>
        </div>
      </div>
    </footer>
  );
}
