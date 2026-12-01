"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Target,
  Map,
  Sparkles,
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
 * Editorial Red Material 3 Bottom Navigation Bar for mobile viewports (< lg).
 * Provides thumb-friendly access to the 5 primary CareerPath AI destinations.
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
      icon: Sparkles,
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
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-lg border-t border-zinc-200/90 shadow-[0_-6px_24px_rgba(9,9,11,0.08)] flutter-bottom-bar"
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
                className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
                  tab.active
                    ? "bg-gradient-to-tr from-red-600 to-rose-600 text-white shadow-sm shadow-red-600/30 scale-[1.03]"
                    : tab.highlight
                    ? "bg-red-50 text-red-600 group-hover:bg-red-100"
                    : "text-zinc-500 group-hover:text-zinc-900"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`text-[10px] mt-1 tracking-tight leading-none truncate max-w-full px-0.5 ${
                  tab.active
                    ? "font-extrabold text-red-600"
                    : "font-semibold text-zinc-500"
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
 * Editorial Red Material 3 Navigation Drawer Sheet for mobile viewports (< lg).
 * Provides full access to all 5 Grand Design pillars, governance portals, and account controls.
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

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      onCloseRef.current();
    }
  }, [pathname]);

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
        { href: "/#career-journey", label: t("Perjalanan Karier (L1–L4)", "Career Journey (L1–L4)"), icon: Map },
        { href: "/#features", label: t("Fitur Utama (5 Pilar)", "Main Features (5 Modules)"), icon: Target },
        { href: "/#ai-mentoring", label: "AI Mentoring", icon: Sparkles },
        { href: "/#ecosystem", label: t("Ekosistem Pemangku Kepentingan", "Ecosystem"), icon: Layers },
        { href: drawerHref("/dashboard"), label: t("Dashboard Karier", "Career Dashboard"), icon: LayoutDashboard },
        { href: "/architecture", label: t("Arsitektur Sistem", "System Architecture"), icon: Award },
      ],
    },
    {
      title: t("5 Pilar Grand Design", "5 Grand Design Pillars"),
      items: [
        { href: drawerHref("/assessments"), label: t("01 · Asesmen RIASEC", "01 · RIASEC Assessments"), icon: Target },
        { href: drawerHref("/input"), label: t("01 · Simulasi Cepat", "01 · Quick Simulator"), icon: Compass },
        { href: drawerHref("/career-map"), label: t("02 · Peta Okupasi 1.016+", "02 · Career Map 1,016+"), icon: Map },
        { href: drawerHref("/development-plans"), label: t("03 · Rencana Aksi (IDP)", "03 · Action Plan (IDP)"), icon: GraduationCap },
        { href: drawerHref("/portfolio"), label: t("04 · Skill Passport", "04 · Skill Passport"), icon: FileCheck },
        { href: drawerHref("/opportunities"), label: t("05 · Peluang Industri", "05 · Opportunities"), icon: Briefcase },
      ],
    },
    {
      title: t("AI & Tata Kelola", "AI & Governance"),
      items: [
        { href: drawerHref("/ai-mentor"), label: "AI Career Mentor", icon: Sparkles },
        { href: drawerHref("/mentoring"), label: t("Portal Mentor", "Mentor Studio"), icon: MessageSquare },
        { href: drawerHref("/institution"), label: t("Analitik Institusi", "Institution Analytics"), icon: GraduationCap },
        { href: drawerHref("/admin"), label: t("Pusat Kendali Admin", "Admin Control Center"), icon: ShieldCheck },
      ],
    },
  ];

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs animate-fadeIn"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-[84vw] max-w-[320px] h-full bg-white shadow-2xl flex flex-col justify-between rounded-r-3xl border-r border-zinc-200 z-50 overflow-hidden animate-slideInLeft">
        {/* Drawer Editorial Red Gradient Header */}
        <div className="bg-gradient-to-br from-zinc-950 via-red-950 to-red-700 p-5 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors flutter-press"
            aria-label={t("Tutup Menu", "Close Menu")}
          >
            <X className="w-4 h-4" />
          </button>

          {user ? (
            <div className="space-y-3 pr-8">
              <div className="flex items-center gap-3">
                <CuteStudentAvatar className="w-12 h-12 shrink-0" showBadge={false} />
                <div className="min-w-0">
                  <div className="text-sm font-black text-white truncate leading-tight">
                    {user.fullName}
                  </div>
                  <div className="text-[11px] text-red-200 truncate">{user.email}</div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-white">
                <Award className="w-3 h-3 text-red-300" />
                <span>{user.role}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
                  <Compass className="h-4 w-4" />
                </div>
                <span className="text-lg font-black tracking-tight text-white">
                  Career<span className="text-red-400">Path.</span>
                </span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                {t(
                  "Sistem bimbingan karier presisi berbasis O*NET v31.0 & KBJI 2026.",
                  "Precision career mentoring powered by O*NET v31.0 & KBJI 2026."
                )}
              </p>
            </div>
          )}
        </div>

        {/* Scrollable Navigation List Tiles */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5 no-scrollbar">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 px-3 pb-1">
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
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs transition-all flutter-press ${
                      active
                        ? "bg-red-50 text-red-600 font-extrabold border border-red-100"
                        : "text-zinc-700 font-semibold hover:bg-zinc-50 hover:text-zinc-950"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-red-600" : "text-zinc-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? "text-red-500" : "text-zinc-300"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Drawer Footer Account Controls */}
        <div className="p-3.5 border-t border-zinc-100 bg-zinc-50/80 shrink-0">
          {user ? (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/profile"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-zinc-200 text-xs font-bold text-zinc-800 hover:bg-zinc-50 flutter-press"
              >
                <User className="w-3.5 h-3.5 text-zinc-500" />
                <span>{t("Profil", "Profile")}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-600 hover:bg-red-100 flutter-press cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t("Keluar", "Sign Out")}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-800 text-xs font-bold flutter-press"
              >
                <LogIn className="w-3.5 h-3.5 text-zinc-500" />
                <span>{t("Masuk", "Sign In")}</span>
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-bold shadow-xs flutter-press"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t("Mulai Sekarang", "Get Started")}</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
