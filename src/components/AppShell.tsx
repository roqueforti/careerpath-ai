"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import {
  Briefcase as PhBriefcase,
  ChatsCircle as PhChatsCircle,
  Compass as PhCompass,
  GraduationCap as PhGraduationCap,
  MapTrifold as PhMapTrifold,
  Medal as PhMedal,
  Robot as PhRobot,
  SealCheck as PhSealCheck,
  ShieldCheck as PhShieldCheck,
  SquaresFour as PhSquaresFour,
  Target as PhTarget,
  UserCircle as PhUserCircle,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  FlutterMobileBottomBar,
  FlutterMobileDrawer,
} from "@/components/navigation/FlutterMobileNav";
import { KutubAtmosphere } from "@/components/KutubAtmosphere";
import { ChatbotMenuFab } from "@/components/ai/ChatbotMenuFab";
import { KutubLogoMark } from "@/components/KutubLogoMark";

const LANDING_SECTION_IDS = [
  "sec-hero",
  "sec-mission",
  "sec-pipeline",
  "sec-maturity",
  "sec-ecosystem",
  "sec-portfolio",
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [publicMobileMenuOpen, setPublicMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    fullName: string;
    role: string;
    avatarUrl?: string | null;
    educationLevel?: string;
  } | null>(null);
  const [notifications, setNotifications] = useState<
    Array<{
      id: string;
      type: string;
      title: string;
      message: string;
      linkUrl: string | null;
      isRead: boolean;
      createdAt: string;
    }>
  >([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setPublicMobileMenuOpen(false);
    setMobileSidebarOpen(false);
  }

  useEffect(() => {
    if (pathname !== "/") return;
    let rafId = 0;
    const compute = () => {
      rafId = 0;
      const offset = 130;
      let currentIdx = 0;
      for (let i = 0; i < LANDING_SECTION_IDS.length; i++) {
        const el = document.getElementById(LANDING_SECTION_IDS[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            currentIdx = i;
          }
        }
      }
      setActiveSection(currentIdx);
    };
    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(compute);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  function handleSectionJump(e: React.MouseEvent, sectionId: string, idx: number) {
    if (pathname !== "/") return;
    const el = document.getElementById(sectionId);
    if (el) {
      e.preventDefault();
      setActiveSection(idx);
      const y = el.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  }

  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch("/api/auth/me?optional=1");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setCurrentUser(data.user);
            const nRes = await fetch("/api/notifications");
            if (nRes.ok) {
              const nData = await nRes.json();
              setNotifications(nData.notifications || []);
              setUnreadCount(Number(nData.unreadCount || 0));
            }
          } else {
            setCurrentUser(null);
            setNotifications([]);
            setUnreadCount(0);
          }
        } else {
          setCurrentUser(null);
          setNotifications([]);
          setUnreadCount(0);
        }
      } catch {
        setCurrentUser(null);
      }
    }
    fetchMe();
  }, [pathname]);

  async function markNotificationRead(notificationId?: string, markAll = false) {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(markAll ? { markAll: true } : { notificationId }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (markAll || n.id === notificationId ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => (markAll ? 0 : Math.max(0, prev - 1)));
      }
    } catch {
      // keep existing UI state on transient failure
    }
  }

  useEffect(() => {
    if (!logoutConfirmOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loggingOut) {
        setLogoutConfirmOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [logoutConfirmOpen, loggingOut]);

  function handleLogout() {
    setUserMenuOpen(false);
    setNotificationsOpen(false);
    setLogoutConfirmOpen(true);
  }

  async function confirmLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setCurrentUser(null);
      setNotifications([]);
      setUnreadCount(0);
      setUserMenuOpen(false);
      setLogoutConfirmOpen(false);
      setLoggingOut(false);
      window.location.replace("/");
    }
  }

  const logoutConfirmModal = logoutConfirmOpen ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172554]/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E2E8F0] p-6 text-[#172033] shadow-xl space-y-4 overscroll-contain">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] shrink-0">
            <LogOut className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 id="logout-confirm-title" className="text-base font-bold text-[#172033]">
              {t("Konfirmasi Keluar Akun", "Confirm Sign Out")}
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {t(
                "Sesi login Anda akan diakhiri dan Anda akan kembali ke beranda publik.",
                "Your active session will be revoked and you will be redirected to the public landing page."
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={loggingOut}
            onClick={() => setLogoutConfirmOpen(false)}
            className="h-9 px-4 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            {t("Batal", "Cancel")}
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={confirmLogout}
            className="h-9 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {loggingOut ? t("Memproses…", "Signing out…") : t("Ya, Keluar", "Yes, Sign Out")}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email" ||
    pathname === "/onboarding" ||
    pathname === "/auth-error";

  const isPublicPage =
    pathname === "/" ||
    pathname === "/architecture" ||
    pathname === "/privacy" ||
    pathname === "/terms";

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    if (path.startsWith("/#")) return false;
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (isPublicPage) {
    const publicNavItems = [
      { id: "sec-hero", href: "/#sec-hero", label: t("Beranda", "Home") },
      { id: "sec-mission", href: "/#sec-mission", label: t("Minat & Kesiapan", "Readiness") },
      { id: "sec-pipeline", href: "/#sec-pipeline", label: t("Modul", "Modules") },
      { id: "sec-maturity", href: "/#sec-maturity", label: t("Tahap L1–L4", "L1–L4") },
      { id: "sec-ecosystem", href: "/#sec-ecosystem", label: t("Mentor", "Mentors") },
      { id: "sec-portfolio", href: "/#sec-portfolio", label: t("Portofolio", "Portfolio") },
    ];

    return (
      <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col font-sans antialiased bg-[#EEF5FE] text-[#172033]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          {t("Lewati ke konten utama", "Skip to main content")}
        </a>

        <header className="sticky top-0 inset-x-0 z-40 w-full max-w-full bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] flutter-top-bar">
          <div className="max-w-[1280px] mx-auto h-16 px-5 sm:px-8 flex items-center justify-between gap-4">
            <Link
              href="/#sec-hero"
              onClick={(e) => handleSectionJump(e, "sec-hero", 0)}
              className="group/logo flex items-center gap-2.5 shrink-0"
            >
              <KutubLogoMark size={32} variant="light" decorative />
              <span className="text-base font-bold tracking-tight text-[#172554]">
                KUTUB
              </span>
            </Link>

            <nav
              className="hidden lg:flex items-center gap-5 text-xs font-medium text-[#64748B]"
              aria-label={t("Navigasi Utama", "Primary Navigation")}
            >
              {publicNavItems.map((sec, idx) => {
                const isSecActive = pathname === "/" && activeSection === idx;
                return (
                  <Link
                    key={sec.href}
                    href={sec.href}
                    onClick={(e) => handleSectionJump(e, sec.id, idx)}
                    aria-current={isSecActive ? "location" : undefined}
                    className={`relative py-2 inline-flex items-center transition-colors ${
                      isSecActive
                        ? "text-[#2563EB] font-semibold"
                        : "text-[#64748B] hover:text-[#172033]"
                    }`}
                  >
                    <span>{sec.label}</span>
                    {isSecActive && (
                      <span
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#2563EB]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}

              <span className="h-3.5 w-px bg-[#E2E8F0]" aria-hidden="true" />

              <Link
                href={currentUser ? "/career-map" : "/architecture"}
                className={`relative py-2 inline-flex items-center transition-colors ${
                  pathname === "/architecture"
                    ? "text-[#2563EB] font-semibold"
                    : "text-[#475569] hover:text-[#172033]"
                }`}
              >
                <span>
                  {currentUser
                    ? t("Peta Okupasi", "Occupations")
                    : t("Arsitektur", "Architecture")}
                </span>
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center p-0.5 rounded-full border shrink-0 bg-[#F1F5F9] border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setLanguage("id")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    language === "id" ? "bg-white text-[#172554] shadow-xs" : "text-[#64748B] hover:text-[#172033]"
                  }`}
                  title="Bahasa Indonesia"
                  aria-label="Ubah ke Bahasa Indonesia"
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    language === "en" ? "bg-white text-[#172554] shadow-xs" : "text-[#64748B] hover:text-[#172033]"
                  }`}
                  title="English"
                  aria-label="Switch to English"
                >
                  EN
                </button>
              </div>

              {currentUser ? (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    href={
                      currentUser.role === "PLATFORM_ADMIN"
                        ? "/admin"
                        : currentUser.role === "INSTITUTION_ADMIN"
                        ? "/institution"
                        : currentUser.role === "MENTOR"
                        ? "/mentoring"
                        : "/dashboard"
                    }
                    className="h-9 flex items-center gap-1.5 px-4 rounded-xl text-xs font-semibold transition-colors bg-[#2563EB] hover:bg-[#1E40AF] text-white"
                  >
                    <span>Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 rounded-xl border border-[#E2E8F0] bg-white cursor-pointer transition-colors text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                    title={t("Keluar Akun", "Sign Out")}
                    aria-label={t("Keluar Akun", "Sign Out")}
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2 pl-1">
                  <Link
                    href="/login"
                    className="h-9 px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold flex items-center text-[#172033] transition-colors"
                  >
                    {t("Masuk", "Sign in")}
                  </Link>
                  <Link
                    href="/register"
                    className="h-9 px-4 rounded-xl text-xs font-semibold flex items-center transition-colors bg-[#2563EB] hover:bg-[#1E40AF] text-white shadow-xs"
                  >
                    {t("Daftar Gratis", "Get started")}
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPublicMobileMenuOpen(true)}
                className="lg:hidden w-9 h-9 rounded-xl border border-[#E2E8F0] bg-white flex items-center justify-center cursor-pointer shrink-0 text-[#172033] hover:bg-[#F8FAFC]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          key={pathname}
          data-kutub-stage={pathname !== "/" ? "active" : undefined}
          className="relative z-10 flex-1 w-full max-w-full overflow-x-clip"
        >
          {pathname !== "/" && <KutubAtmosphere />}
          <div className="kutub-stage-content">{children}</div>
        </main>

        <FlutterMobileDrawer
          isOpen={publicMobileMenuOpen}
          onClose={() => setPublicMobileMenuOpen(false)}
          user={currentUser}
          onLogout={handleLogout}
        />
        <FlutterMobileBottomBar user={currentUser} />
        {logoutConfirmModal}
      </div>
    );
  }

  const navGroups = [
    {
      label: t("Modul Utama", "Core Modules"),
      items: [
        { name: t("Asesmen RIASEC", "Assessment RIASEC"), href: "/assessments", icon: PhTarget },
        { name: t("Simulasi Cepat", "Quick Fit Simulator"), href: "/input", icon: PhCompass },
        { name: t("Peta Eksplorasi", "Exploration Map"), href: "/career-map", icon: PhMapTrifold },
        { name: t("Rencana Aksi (IDP)", "Action Plan (IDP)"), href: "/development-plans", icon: PhGraduationCap },
        { name: t("Skill Passport", "Skill Passport"), href: "/portfolio", icon: PhSealCheck },
        { name: t("Peluang Karier", "Opportunities"), href: "/opportunities", icon: PhBriefcase },
        { name: t("Chat dengan Kori", "Chat with Kori"), href: "/ai-mentor", icon: PhRobot },
      ],
    },
    {
      label: t("Bimbingan & Akun", "Advising & Account"),
      items: [
        { name: t("Portal Mentor", "Mentor Portal"), href: "/mentoring", icon: PhChatsCircle },
        { name: t("Profil & Pengaturan", "Profile & Settings"), href: "/profile", icon: PhUserCircle },
        { name: t("Analitik Institusi", "Institution Analytics"), href: "/institution", icon: PhMedal },
        { name: t("Kendali Admin", "Admin Center"), href: "/admin", icon: PhShieldCheck },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#EEF5FE] text-[#172033] font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        {t("Lewati ke konten utama", "Skip to main content")}
      </a>

      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-[#E2E8F0] bg-white flex-col justify-between">
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <Link href="/" className="group/logo flex items-center gap-2.5 px-2">
            <KutubLogoMark size={30} variant="light" decorative />
            <span className="text-lg font-bold tracking-tight text-[#172554]">KUTUB</span>
          </Link>

          <nav className="space-y-5 text-xs font-medium" aria-label={t("Navigasi Aplikasi", "Application Navigation")}>
            <div>
              <Link
                href="/dashboard"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                  isActive("/dashboard")
                    ? "bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] font-semibold"
                    : "text-[#475569] hover:text-[#172033] hover:bg-[#F8FAFC]"
                }`}
              >
                <PhSquaresFour
                  weight="duotone"
                  className={`h-[18px] w-[18px] shrink-0 ${isActive("/dashboard") ? "text-[#2563EB]" : "text-[#64748B]"}`}
                  aria-hidden="true"
                />
                <span>Dashboard Karier</span>
              </Link>
            </div>

            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                        active
                          ? "bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] font-semibold"
                          : "text-[#475569] hover:text-[#172033] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Icon
                        weight="duotone"
                        className={`h-[18px] w-[18px] shrink-0 ${active ? "text-[#2563EB]" : "text-[#64748B]"}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E2E8F0]">
          <div className="rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#172554]">
              {t("Bimbingan Pembimbing", "Advisor Consultation")}
            </div>
            <p className="text-[11px] text-[#475569] leading-snug">
              {t(
                "Hubungkan target IDP dengan umpan balik mentor resmi.",
                "Connect IDP milestones with authorized mentor feedback."
              )}
            </p>
            <button
              type="button"
              onClick={() => setMentorModalOpen(true)}
              className="w-full h-8 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {t("Info Bimbingan", "Advising Info")}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-clip lg:pl-64">
        <header className="sticky top-0 z-30 h-14 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-2 w-full max-w-full flutter-top-bar">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#172033] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link href="/" className="lg:hidden text-sm font-bold text-[#172554]">
              KUTUB
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748B] truncate">
              <Link href="/dashboard" className="hover:text-[#172033] font-medium">
                KUTUB
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#172033] truncate">
                {pathname === "/dashboard" && t("Dashboard Karier", "Career Dashboard")}
                {pathname.startsWith("/assessments") && t("Asesmen RIASEC", "Assessments")}
                {pathname.startsWith("/assessment-results") && t("Hasil Asesmen", "Assessment Results")}
                {pathname === "/input" && t("Simulasi Cepat", "Quick Fit Simulator")}
                {pathname === "/output" && t("Hasil Peta Karier", "Career Output")}
                {pathname.startsWith("/career-map") && t("Peta Eksplorasi", "Exploration Map")}
                {pathname === "/development-plans" && t("Rencana Aksi IDP", "IDP Workspace")}
                {pathname === "/portfolio" && "Skill Passport"}
                {pathname.startsWith("/opportunities") && t("Peluang Karier", "Opportunities")}
                {pathname === "/ai-mentor" && "Chat with Kori"}
                {pathname === "/mentoring" && t("Portal Mentor", "Mentoring")}
                {pathname === "/institution" && t("Analitik Institusi", "Institution Analytics")}
                {pathname === "/profile" && t("Profil & Pengaturan", "Profile & Settings")}
                {pathname === "/admin" && t("Admin Center", "Admin Center")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                  language === "id" ? "bg-white text-[#172554] shadow-xs" : "text-[#64748B] hover:text-[#172033]"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                  language === "en" ? "bg-white text-[#172554] shadow-xs" : "text-[#64748B] hover:text-[#172033]"
                }`}
              >
                EN
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setUserMenuOpen(false);
                }}
                className="relative p-2 rounded-xl text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#DC2626] ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 rounded-2xl bg-white border border-[#E2E8F0] shadow-xl py-3 z-50 text-xs divide-y divide-[#F1F5F9]">
                  <div className="px-4 pb-2 flex items-center justify-between gap-2">
                    <span className="font-bold text-[#172033]">{t("Notifikasi", "Notifications")}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(undefined, true)}
                        className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        {t("Tandai Dibaca", "Mark All Read")}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F9]">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.isRead) markNotificationRead(n.id);
                            setNotificationsOpen(false);
                            if (n.linkUrl) router.push(n.linkUrl);
                          }}
                          className={`w-full text-left px-4 py-2.5 hover:bg-[#F8FAFC] cursor-pointer ${
                            !n.isRead ? "bg-[#EFF6FF]/60" : ""
                          }`}
                        >
                          <div className="font-semibold text-[#172033]">{n.title}</div>
                          <div className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">{n.message}</div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-[11px] text-[#94A3B8]">
                        {t("Belum ada notifikasi baru.", "No new notifications.")}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(!userMenuOpen);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2 p-1 sm:pr-3 rounded-full border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-[#172033]">
                    {currentUser.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#64748B] hidden sm:block" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#E2E8F0] shadow-xl py-2 z-50 text-xs divide-y divide-[#F1F5F9]"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <div className="px-3.5 py-2.5">
                      <div className="font-bold text-[#172033] truncate">{currentUser.fullName}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{currentUser.email}</div>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link href="/profile" className="block px-3 py-1.5 rounded-lg text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB] font-medium">
                        {t("Profil & Pengaturan", "Profile & Settings")}
                      </Link>
                      <Link href="/portfolio" className="block px-3 py-1.5 rounded-lg text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB] font-medium">
                        Skill Passport
                      </Link>
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] font-semibold cursor-pointer"
                      >
                        {t("Keluar Akun", "Sign Out")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="h-8 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold flex items-center"
              >
                {t("Masuk", "Sign in")}
              </Link>
            )}
          </div>
        </header>

        <main
          id="main-content"
          key={pathname}
          data-kutub-stage="active"
          className="relative z-10 flex-1 w-full"
        >
          <KutubAtmosphere withSidebarOffset />
          <div className="kutub-stage-content">{children}</div>
        </main>
      </div>

      {mentorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172554]/35 backdrop-blur-xs animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-mentor-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 text-[#172033] shadow-xl space-y-4 overscroll-contain">
            <div className="flex items-start justify-between">
              <h3 id="app-mentor-modal-title" className="text-base font-bold text-[#172033]">
                {t("Portal Bimbingan Pembimbing", "Advisor & Mentor Portal")}
              </h3>
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                aria-label={t("Tutup dialog", "Close dialog")}
                className="p-1 rounded-xl text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              {t(
                "Diskusi asinkron, pemberian tugas bertenggat, dan tinjauan Skill Passport oleh Guru BK, Dosen, atau Praktisi tersedia pada Portal Mentoring.",
                "Asynchronous threads, dated milestone tasks, and Skill Passport artifact reviews live inside the Mentoring Portal."
              )}
            </p>
            <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-3 flex items-center gap-2 text-xs text-[#1E40AF]">
              <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0" />
              <span>{t("Terhubung langsung ke IDP & Skill Passport", "Connected to IDP & Skill Passport")}</span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                className="h-9 px-4 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                {t("Tutup", "Close")}
              </button>
              <Link
                href="/mentoring"
                onClick={() => setMentorModalOpen(false)}
                className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold flex items-center"
              >
                {t("Buka Portal Mentoring", "Open Mentoring Portal")}
              </Link>
            </div>
          </div>
        </div>
      )}

      <FlutterMobileDrawer
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        user={currentUser}
        onLogout={handleLogout}
      />
      <FlutterMobileBottomBar user={currentUser} />
      {currentUser && pathname !== "/ai-mentor" && <ChatbotMenuFab />}
      {logoutConfirmModal}
    </div>
  );
}