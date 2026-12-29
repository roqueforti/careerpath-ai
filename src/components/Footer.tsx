"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Mail, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuthShellUser } from "@/lib/auth/AuthShellContext";
import { KutubLogoMark } from "@/components/KutubLogoMark";

export default function Footer() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const currentUser = useAuthShellUser();

  if (pathname === "/") {
    return null;
  }

  const dashboardHref =
    currentUser?.role === "PLATFORM_ADMIN"
      ? "/admin"
      : currentUser?.role === "INSTITUTION_ADMIN"
        ? "/institution"
        : currentUser?.role === "MENTOR"
          ? "/mentoring"
          : "/dashboard";

  const gateHref = (path: string) =>
    currentUser ? path : `/login?next=${encodeURIComponent(path)}`;

  return (
    <footer className="mt-auto bg-[#09111F] text-white border-t border-white/12 font-sans pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1280px] px-6 pt-12 pb-8 sm:px-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3.5">
            <Link href="/" className="group/logo inline-flex items-center gap-2.5">
              <KutubLogoMark size={32} variant="dark" decorative />
              <span className="text-base font-semibold tracking-tight text-white">
                Kutub
              </span>
            </Link>
            <p className="text-xs text-white/75 leading-relaxed max-w-sm">
              {t(
                "Platform bimbingan karier berbasis bukti untuk siswa dan mahasiswa: asesmen RIASEC, pemetaan O*NET dan KBJI, IDP, Skill Passport, dan validasi mentor.",
                "Evidence-based career guidance platform connecting RIASEC testing, O*NET and KBJI mapping, IDPs, Skill Passports, and human advisors."
              )}
            </p>
            <div className="pt-1 flex items-center gap-3">
              {currentUser ? (
                <>
                  <Link
                    href={dashboardHref}
                    className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center transition-colors"
                  >
                    {t("Buka Dashboard", "Open Dashboard")}
                  </Link>
                  <Link href="/profile" className="text-xs font-medium text-white/80 hover:text-white">
                    {t("Profil & Privasi", "Profile & Privacy")}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold inline-flex items-center transition-colors"
                  >
                    {t("Buat akun gratis", "Create free account")}
                  </Link>
                  <Link href="/login" className="text-xs font-medium text-white/80 hover:text-white">
                    {t("Masuk", "Sign in")}
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-white">{t("Navigasi", "Navigation")}</h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li><Link href="/" className="hover:text-white">{t("Beranda", "Home")}</Link></li>
              <li><Link href="/architecture" className="hover:text-white">{t("Arsitektur", "Architecture")}</Link></li>
              <li>
                <Link href={gateHref(dashboardHref)} prefetch={currentUser ? undefined : false} className="hover:text-white">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-white">{t("5 Modul Inti", "5 Core Modules")}</h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li><Link href={gateHref("/assessments")} prefetch={currentUser ? undefined : false} className="hover:text-white">01 ASSESS</Link></li>
              <li><Link href={gateHref("/career-map")} prefetch={currentUser ? undefined : false} className="hover:text-white">02 MAP</Link></li>
              <li><Link href={gateHref("/development-plans")} prefetch={currentUser ? undefined : false} className="hover:text-white">03 DEVELOP</Link></li>
              <li><Link href={gateHref("/portfolio")} prefetch={currentUser ? undefined : false} className="hover:text-white">04 PROVE</Link></li>
              <li><Link href={gateHref("/opportunities")} prefetch={currentUser ? undefined : false} className="hover:text-white">05 MATCH</Link></li>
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
          <span>&copy; {new Date().getFullYear()} Kutub</span>
        </div>
      </div>
    </footer>
  );
}
