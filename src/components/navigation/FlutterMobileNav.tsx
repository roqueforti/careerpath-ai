"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Target,
  Map,
  Bot,
  LayoutDashboard,
  Briefcase,
  FileCheck,
  ShieldCheck,
  MessageSquare,
  GraduationCap,
  ChevronRight,
  X,
  LogOut,
  LogIn,
  User,
  Layers,
  Award,
} from "lucide-react";
import { CuteStudentAvatar } from "@/components/CustomIcons";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";

export interface FlutterNavUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl?: string | null;
  educationLevel?: string;
}

/**
 * Mobile bottom navigation bar (< lg) anchored in the 60-30-10 Ruangguru light system.
 */
export function FlutterMobileBottomBar({
  user,
}: {
  user?: FlutterNavUser | null;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const isAdmin = user?.role === "PLATFORM_ADMIN";
  const isMentor = user?.role === "MENTOR";
  const isInstitution = user?.role === "INSTITUTION_ADMIN";

  const isHome = pathname === "/";
  const isAssess =
    pathname.startsWith("/assessments") ||
    pathname.startsWith("/assessment-results") ||
    pathname === "/input";
  const isMap =
    pathname.startsWith("/career-map") || pathname === "/output";
  const isAiOrIdp =
    pathname === "/ai-mentor" ||
    pathname === "/development-plans" ||
    pathname === "/portfolio" ||
    pathname === "/opportunities";
  const isPortal =
    pathname === "/dashboard" ||
    pathname === "/admin" ||
    pathname === "/mentoring" ||
    pathname === "/institution" ||
    pathname === "/profile" ||
    pathname === "/login" ||
    pathname === "/register";

  const portalHref = isAdmin
    ? "/admin"
    : isMentor
    ? "/mentoring"
    : isInstitution
    ? "/institution"
    : user
    ? "/dashboard"
    : "/login";

  const portalLabel = isAdmin
    ? "Admin"
    : isMentor
    ? "Mentor"
    : isInstitution
    ? t("Kampus", "Campus")
    : user
    ? "Dashboard"
    : t("Masuk", "Sign In");

  const isAuthed = Boolean(user);

  const tabs = [
    {
      href: "/",
      label: t("Beranda", "Home"),
      icon: Home,
      active: isHome,
      highlight: false,
    },
    {
      href: guardProtectedHref("/assessments", isAuthed),
      label: t("Asesmen", "Assess"),
      icon: Target,
      active: isAssess,
      highlight: false,
    },
    {
      href: guardProtectedHref("/career-map", isAuthed),
      label: t("Peta Karier", "Map"),
      icon: Map,
      active: isMap,
      highlight: false,
    },
    {
      href: guardProtectedHref("/ai-mentor", isAuthed),
      label: "AI Mentor",
      icon: Bot,
      active: isAiOrIdp,
      highlight: true,
    },
    {
      href: portalHref,
      label: portalLabel,
      icon: isAdmin ? ShieldCheck : user ? LayoutDashboard : User,
      active: isPortal,
      highlight: false,
    },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-[#D8E4EE] flutter-bottom-bar"
      aria-label={t("Navigasi Utama Mobile", "Mobile Primary Navigation")}
    >
      <div className="grid grid-cols-5 items-center px-1.5 pt-1.5 pb-1 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center justify-center py-0.5 group flutter-press"
            >
              <div
                className={`w-12 h-7 rounded-full flex items-center justify-center transition-colors duration-150 ${
                  tab.active
                    ? "bg-[#0C7790] text-white"
                    : tab.highlight
                    ? "bg-[#E8F6FA] text-[#085A6E] group-hover:bg-[#D8EFF6]"
                    : "text-[#4A5568] group-hover:text-[#182230]"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <span
                className={`text-[10px] mt-1 tracking-tight leading-none truncate max-w-full px-0.5 ${
                  tab.active
                    ? "font-bold text-[#085A6E]"
                    : "font-semibold text-[#4A5568]"
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Mobile drawer sheet (< lg) with Escape dismissal and focus restoration.
 */
export function FlutterMobileDrawer({
  isOpen,
  onClose,
  user,
  onLogout,
}: {
  isOpen: boolean;
  onClose: () => void;
  user?: FlutterNavUser | null;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const onCloseRef = useRef(onClose);
  const prevPathRef = useRef(pathname);
  const prevOpenRef = useRef(false);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      onCloseRef.current();
    }
  }, [pathname]);

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      lastFocusedRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      requestAnimationFrame(() => closeButtonRef.current?.focus());
    } else if (!isOpen && prevOpenRef.current) {
      lastFocusedRef.current?.focus();
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCloseRef.current();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const isDrawerAuthed = Boolean(user);
  const drawerHref = (href: string) => {
    if (href.startsWith("/#") || href === "/architecture") return href;
    return guardProtectedHref(href, isDrawerAuthed);
  };

  const sections = [
    {
      title: t("Beranda & Eksplorasi", "Landing & Sections"),
      items: [
        { href: "/#home", label: t("Beranda Utama", "Home"), icon: Home },
        { href: "/#about", label: t("Tentang CareerPath", "About CareerPath"), icon: Compass },
        { href: "/#career-journey", label: t("Perjalanan Karier (L1-L4)", "Career Journey (L1-L4)"), icon: Map },
        { href: "/#features", label: t("Fitur Utama (5 Pilar)", "Main Features (5 Modules)"), icon: Target },
        { href: "/#ai-mentoring", label: "AI Mentoring", icon: Bot },
        { href: "/#ecosystem", label: t("Ekosistem Pemangku Kepentingan", "Ecosystem"), icon: Layers },
        { href: drawerHref("/dashboard"), label: t("Dashboard Karier", "Career Dashboard"), icon: LayoutDashboard },
        { href: "/architecture", label: t("Arsitektur Sistem", "System Architecture"), icon: Award },
      ],
    },
    {
      title: t("5 Pilar Utama", "5 Core Modules"),
      items: [
        { href: drawerHref("/assessments"), label: t("01 · Asesmen RIASEC", "01 · RIASEC Assessments"), icon: Target },
        { href: drawerHref("/input"), label: t("01 · Simulasi Cepat", "01 · Quick Simulator"), icon: Compass },
        { href: drawerHref("/career-map"), label: t("02 · Peta Okupasi", "02 · Career Map"), icon: Map },
        { href: drawerHref("/development-plans"), label: t("03 · Rencana Aksi (IDP)", "03 · Action Plan (IDP)"), icon: GraduationCap },
        { href: drawerHref("/portfolio"), label: t("04 · Skill Passport", "04 · Skill Passport"), icon: FileCheck },
        { href: drawerHref("/opportunities"), label: t("05 · Peluang Industri", "05 · Opportunities"), icon: Briefcase },
      ],
    },
    {
      title: t("AI & Tata Kelola", "AI & Governance"),
      items: [
        { href: drawerHref("/ai-mentor"), label: "AI Career Mentor", icon: Bot },
        { href: drawerHref("/mentoring"), label: t("Portal Mentor", "Mentor Studio"), icon: MessageSquare },
        { href: drawerHref("/institution"), label: t("Analitik Institusi", "Institution Analytics"), icon: GraduationCap },
        { href: drawerHref("/admin"), label: t("Pusat Kendali Admin", "Admin Control Center"), icon: ShieldCheck },
      ],
    },
  ];

  return (
    <div
      className="lg:hidden fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label={t("Menu Navigasi Mobile", "Mobile Navigation Menu")}
    >
      <div className="fixed inset-0 bg-[#082442]/50 animate-fadeIn" aria-hidden="true" onClick={onClose} />

      <div className="relative w-[84vw] max-w-[320px] h-full bg-white shadow-2xl flex flex-col justify-between rounded-r-2xl border-r border-[#D8E4EE] z-50 overflow-hidden overscroll-contain animate-slideInLeft">
        <div className="ruangguru-hero-bg p-5 text-white relative shrink-0">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors flutter-press cursor-pointer"
            aria-label={t("Tutup Menu", "Close Menu")}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          {user ? (
            <div className="space-y-3 pr-8">
              <div className="flex items-center gap-3">
                <CuteStudentAvatar className="w-12 h-12 shrink-0" showBadge={false} />
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-white truncate leading-tight">
                    {user.fullName}
                  </div>
                  <div className="text-[11px] text-[#E8F6FA] truncate">{user.email}</div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold uppercase tracking-wider text-white">
                <Award className="w-3 h-3 text-[#FFF3C4]" aria-hidden="true" />
                <span>{user.role}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#085A6E]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="text-lg font-extrabold tracking-tight text-white">
                  Career<span className="text-[#FFF3C4]">Path.</span>
                </span>
              </div>
              <p className="text-[11px] text-white/90 leading-relaxed">
                {t(
                  "Sistem bimbingan karier terstruktur berbasis O*NET v31.0 & KBJI.",
                  "Structured career guidance grounded in O*NET v31.0 & KBJI."
                )}
              </p>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5 no-scrollbar">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5568] px-3 pb-1">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-colors flutter-press ${
                      active
                        ? "bg-[#E8F6FA] text-[#085A6E] font-bold border border-[#B8E1ED]"
                        : "text-[#182230] font-semibold hover:bg-[#F5F9FC]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#085A6E]" : "text-[#4A5568]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? "text-[#085A6E]" : "text-[#64748B]"
                      }`}
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        <div className="p-3.5 border-t border-[#D8E4EE] bg-[#F5F9FC] shrink-0">
          {user ? (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/profile"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[10px] bg-white border border-[#CBD5E1] text-xs font-bold text-[#182230] hover:bg-[#E8F6FA] flutter-press"
              >
                <User className="w-3.5 h-3.5 text-[#4A5568]" aria-hidden="true" />
                <span>{t("Profil", "Profile")}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[10px] bg-[#FFF4EA] border border-[#F3D7B0] text-xs font-bold text-[#9E3B00] hover:bg-[#FFE6CE] flutter-press cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("Keluar", "Sign Out")}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-[10px] bg-white border border-[#CBD5E1] text-[#182230] text-xs font-bold flutter-press"
              >
                <LogIn className="w-3.5 h-3.5 text-[#4A5568]" aria-hidden="true" />
                <span>{t("Masuk", "Sign In")}</span>
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-[10px] bg-[#C94D00] hover:bg-[#AE4200] text-white text-xs font-bold flutter-press"
              >
                <span>{t("Daftar Gratis", "Get Started Free")}</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
