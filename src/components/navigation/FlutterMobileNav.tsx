"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  Briefcase,
  ChevronRight,
  Compass,
  FileCheck,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  MessageSquare,
  ShieldCheck,
  Target,
  User,
  X,
} from "lucide-react";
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

  const portalHref = isAdmin
    ? "/admin"
    : isMentor
    ? "/mentoring"
    : isInstitution
    ? "/institution"
    : user
    ? "/dashboard"
    : "/login";

  const isAuthed = Boolean(user);

  const tabs = [
    { href: "/", label: t("Beranda", "Home"), icon: Home, active: pathname === "/" },
    {
      href: guardProtectedHref("/assessments", isAuthed),
      label: t("Asesmen", "Assess"),
      icon: Target,
      active: pathname.startsWith("/assessments") || pathname.startsWith("/assessment-results"),
    },
    {
      href: guardProtectedHref("/career-map", isAuthed),
      label: t("Okupasi", "Map"),
      icon: Map,
      active: pathname.startsWith("/career-map"),
    },
    {
      href: guardProtectedHref("/ai-mentor", isAuthed),
      label: t("Tanya Kori", "Ask Kori"),
      icon: Bot,
      active: pathname === "/ai-mentor" || pathname === "/development-plans" || pathname === "/portfolio",
    },
    {
      href: portalHref,
      label: user ? "Dashboard" : t("Masuk", "Sign in"),
      icon: isAdmin ? ShieldCheck : user ? LayoutDashboard : User,
      active: pathname === "/dashboard" || pathname === "/login" || pathname === "/profile",
    },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0B1426]/92 backdrop-blur-xl border-t border-white/12 flutter-bottom-bar"
      aria-label={t("Navigasi Utama Mobile", "Mobile Primary Navigation")}
    >
      <div className="grid grid-cols-5 items-center px-1.5 pt-1.5 pb-1 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href} className="flex flex-col items-center justify-center py-0.5 flutter-press">
              <div
                className={`w-11 h-7 rounded-full flex items-center justify-center ${
                  tab.active ? "bg-[#EFF6FF] text-[#09111F]" : "text-white/70"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <span
                className={`text-[10px] mt-1 leading-none truncate max-w-full px-0.5 ${
                  tab.active ? "font-semibold text-[#FDE68A]" : "font-medium text-white/65"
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
      if (e.key === "Escape") onCloseRef.current();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const isDrawerAuthed = Boolean(user);
  const drawerHref = (href: string) => {
    if (href.startsWith("/#") || href === "/architecture") return href;
    return guardProtectedHref(href, isDrawerAuthed);
  };

  const links = [
    { href: "/", label: t("Beranda", "Home"), icon: Home },
    { href: "/architecture", label: t("Arsitektur Sistem", "System Architecture"), icon: Compass },
    { href: drawerHref("/dashboard"), label: "Dashboard", icon: LayoutDashboard },
    { href: drawerHref("/assessments"), label: "01 ASSESS", icon: Target },
    { href: drawerHref("/career-map"), label: "02 MAP", icon: Map },
    { href: drawerHref("/development-plans"), label: "03 DEVELOP", icon: GraduationCap },
    { href: drawerHref("/portfolio"), label: "04 PROVE", icon: FileCheck },
    { href: drawerHref("/opportunities"), label: "05 MATCH", icon: Briefcase },
    { href: drawerHref("/ai-mentor"), label: "AI Career Mentor", icon: Bot },
    { href: drawerHref("/mentoring"), label: t("Portal Mentor", "Mentoring"), icon: MessageSquare },
  ];

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={t("Menu Navigasi", "Navigation Menu")}>
      <div className="fixed inset-0 bg-[#09111F]/75 backdrop-blur-xs animate-fadeIn" aria-hidden="true" onClick={onClose} />
      <div className="relative w-[84vw] max-w-[310px] h-full bg-[#09111F] border-r border-white/14 text-white shadow-2xl flex flex-col justify-between z-50 overflow-hidden overscroll-contain animate-slideInLeft">
        <div className="bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736] border-b border-white/12 p-5 text-white relative shrink-0">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer"
            aria-label={t("Tutup Menu", "Close Menu")}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="font-semibold text-base pr-8">{user ? user.fullName : "CareerPath"}</div>
          <div className="text-[11px] text-[#DBEAFE]/80 truncate mt-0.5">
            {user ? user.email : t("Platform Karier L1-L4", "L1-L4 Career Guidance")}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 no-scrollbar">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs ${
                  active ? "bg-[#0640E5]/30 border border-white/20 text-white font-semibold" : "text-white/80 hover:bg-white/6 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#FDE68A]" : ""}`} strokeWidth={1.5} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-white/45" aria-hidden="true" />
              </Link>
            );
          })}
        </div>

        <div className="p-3.5 border-t border-white/12 bg-[#0B1426] shrink-0">
          {user ? (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/profile" onClick={onClose} className="h-9 flex items-center justify-center rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white">
                {t("Profil", "Profile")}
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="h-9 flex items-center justify-center gap-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#09111F] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("Keluar", "Sign Out")}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/login" onClick={onClose} className="h-10 flex items-center justify-center gap-1.5 rounded-xl bg-[#101D36] border border-white/20 text-xs font-semibold text-white hover:bg-[#162747] transition-colors">
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("Masuk", "Sign in")}</span>
              </Link>
              <Link href="/register" onClick={onClose} className="h-10 flex items-center justify-center rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-xs font-semibold text-white transition-colors">
                {t("Daftar", "Register")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
