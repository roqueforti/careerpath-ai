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
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { AuthShellProvider } from "@/lib/auth/AuthShellContext";
import {
  FlutterMobileBottomBar,
  FlutterMobileDrawer,
} from "@/components/navigation/FlutterMobileNav";
import { KutubAtmosphere } from "@/components/KutubAtmosphere";
import { ChatbotMenuFab } from "@/components/ai/ChatbotMenuFab";
import { KutubLogoMark } from "@/components/KutubLogoMark";
import {
  LANDING_CHAPTER_TARGETS,
  resolveLandingChapter,
} from "@/components/landing/ScrollChoreography";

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
  const [activeChapter, setActiveChapter] = useState(0);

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
      const el = document.getElementById("landing-stage");
      if (!el || el.offsetHeight <= 0) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / totalScrollable));
      const next = resolveLandingChapter(raw);
      setActiveChapter(next);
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

  function handleSectionJump(e: React.MouseEvent, chapterIdx: number, targetFraction: number) {
    if (pathname !== "/") return;
    const el = document.getElementById("landing-stage");
    if (el && el.offsetHeight > 0) {
      e.preventDefault();
      if (window.innerWidth >= 1024) {
        window.dispatchEvent(
          new CustomEvent("kutub:snap-chapter", { detail: { index: chapterIdx } })
        );
        return;
      }
      const rect = el.getBoundingClientRect();
      const topOnDoc = rect.top + window.scrollY;
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: topOnDoc + targetFraction * totalScrollable,
        behavior: "smooth",
      });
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
      try {
        localStorage.removeItem("careerpath_grand_design_result");
      } catch {
        // Ignore storage unavailable errors
      }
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div className="w-full max-w-sm rounded-[24px] bg-[#0F1B33] border border-white/18 p-6 text-white shadow-2xl space-y-4 overscroll-contain">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0640E5]/25 border border-[#93C5FD]/30 text-[#FDE68A] shrink-0">
            <LogOut className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 id="logout-confirm-title" className="text-base font-semibold text-white">
              {t("Konfirmasi Keluar Akun", "Confirm Sign Out")}
            </h3>
            <p className="text-xs text-white/75 leading-relaxed">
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
            className="h-9 px-4 rounded-full border border-white/20 text-xs font-medium text-white/85 hover:bg-white/10 cursor-pointer"
          >
            {t("Batal", "Cancel")}
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={confirmLogout}
            className="h-9 px-4 rounded-full bg-[#EFF6FF] hover:bg-white text-xs font-semibold text-[#09111F] disabled:opacity-50 cursor-pointer"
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

  const WORKSPACE_PAGE_PREFIXES = [
    "/dashboard",
    "/assessments",
    "/assessment-results",
    "/career-map",
    "/development-plans",
    "/portfolio",
    "/opportunities",
    "/input",
    "/output",
    "/ai-mentor",
    "/mentoring",
    "/institution",
    "/admin",
    "/profile",
  ];

  const isKnownWorkspacePage = WORKSPACE_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isPublicShell = isPublicPage || !isKnownWorkspacePage;

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    if (path.startsWith("/#")) return false;
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  if (isAuthPage) {
    return <AuthShellProvider user={currentUser}>{children}</AuthShellProvider>;
  }

  const isDarkLanding = pathname === "/";

  if (isPublicShell) {
    return (
      <AuthShellProvider user={currentUser}>
      <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col font-sans antialiased bg-[#09111F] text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#EFF6FF] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#09111F]"
        >
          {t("Lewati ke konten utama", "Skip to main content")}
        </a>

        <header
          className={`${
            isDarkLanding
              ? "absolute lg:fixed top-0 inset-x-0 bg-transparent text-white"
              : "sticky top-0 bg-[#09111F]/85 backdrop-blur-xl border-b border-white/12 text-white"
          } z-40 w-full max-w-full flutter-top-bar`}
        >
          <div className="max-w-[1280px] mx-auto h-16 px-6 sm:px-10 flex items-center justify-between gap-4 drop-shadow-[0_1px_10px_rgba(8,28,84,0.55)]">
            <Link
              href="/#home"
              onClick={(e) => handleSectionJump(e, 0, LANDING_CHAPTER_TARGETS[0])}
              className="group/logo flex items-center gap-2.5 shrink-0"
            >
              <KutubLogoMark size={32} variant="dark" decorative />
              <span className="text-sm sm:text-base font-semibold tracking-tight text-white">
                Kutub
              </span>
            </Link>

            <nav
              className="hidden lg:flex items-center gap-5 text-xs font-medium text-white/75"
              aria-label={t("Navigasi Utama", "Primary Navigation")}
            >
              {[
                { chapter: 0, href: "/#home", target: LANDING_CHAPTER_TARGETS[0], label: t("Beranda", "Intro") },
                { chapter: 1, href: "/#ch-orbit", target: LANDING_CHAPTER_TARGETS[1], label: t("Konsep", "Approach") },
                { chapter: 2, href: "/#ch-pipeline", target: LANDING_CHAPTER_TARGETS[2], label: t("Jalan Masuk", "Roadmap") },
                { chapter: 3, href: "/#ch-dial", target: LANDING_CHAPTER_TARGETS[3], label: t("Tangga Karier", "Entry Path") },
                { chapter: 4, href: "/#ch-ecosystem", target: LANDING_CHAPTER_TARGETS[4], label: t("Mentor", "Mentors") },
                { chapter: 5, href: "/#ch-closing", target: LANDING_CHAPTER_TARGETS[5], label: t("Mulai", "Start") },
              ].map((sec) => {
                const isSecActive = isDarkLanding && activeChapter === sec.chapter;
                return (
                  <Link
                    key={sec.href}
                    href={sec.href}
                    onClick={(e) => handleSectionJump(e, sec.chapter, sec.target)}
                    aria-current={isSecActive ? "location" : undefined}
                    className={`relative py-1.5 inline-flex items-center gap-1.5 transition-colors ${
                      isSecActive ? "text-white font-semibold" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {isSecActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FDE68A]" aria-hidden="true" />
                    )}
                    <span>{sec.label}</span>
                    {isSecActive && (
                      <span
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#FDE68A]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}

              <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

              <Link
                href={currentUser ? "/career-map" : "/architecture"}
                className="py-1.5 inline-flex items-center gap-1.5 transition-colors text-white/75 hover:text-white"
              >
                <span>
                  {currentUser
                    ? t("Peta Okupasi", "Occupations")
                    : t("Arsitektur", "Architecture")}
                </span>
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center p-0.5 rounded-full border shrink-0 bg-white/10 border-white/20 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setLanguage("id")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                    language === "id" ? "bg-white text-[#081C54]" : "text-white/80 hover:text-white"
                  }`}
                  title="Bahasa Indonesia"
                  aria-label="Ubah ke Bahasa Indonesia"
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                    language === "en" ? "bg-white text-[#081C54]" : "text-white/80 hover:text-white"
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
                    className="h-9 flex items-center gap-1.5 px-4 rounded-full text-xs font-semibold transition-colors bg-[#EFF6FF] hover:bg-white text-[#081C54]"
                  >
                    <span>Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 rounded-full cursor-pointer transition-colors text-white/80 hover:text-white hover:bg-white/15"
                    title={t("Keluar Akun", "Sign Out")}
                    aria-label={t("Keluar Akun", "Sign Out")}
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2.5 pl-1">
                  <Link
                    href="/login"
                    className="h-9 px-4 rounded-xl border border-white/20 bg-[#101D36]/85 hover:bg-[#162747] text-xs font-semibold flex items-center text-white transition-colors"
                  >
                    {t("Masuk", "Sign in")}
                  </Link>
                  <Link
                    href="/register"
                    className="h-9 px-4 rounded-xl text-xs font-semibold flex items-center transition-colors bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white"
                  >
                    {t("Daftar gratis", "Get started")}
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPublicMobileMenuOpen(true)}
                className="lg:hidden w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shrink-0 bg-white/10 border-white/25 text-white hover:bg-white/20 backdrop-blur-md"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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
      </AuthShellProvider>
    );
  }

  const governanceItems = [
    { name: t("Portal Mentor", "Mentor Portal"), href: "/mentoring", icon: PhChatsCircle },
    ...(currentUser?.role === "INSTITUTION_ADMIN" || currentUser?.role === "PLATFORM_ADMIN"
      ? [{ name: t("Analitik Institusi", "Institution Analytics"), href: "/institution", icon: PhMedal }]
      : []),
    ...(currentUser?.role === "PLATFORM_ADMIN"
      ? [{ name: t("Kendali Admin", "Admin Center"), href: "/admin", icon: PhShieldCheck }]
      : []),
  ];

  const navGroups = [
    {
      label: t("Modul Utama", "Core Modules"),
      items: [
        { name: t("Asesmen RIASEC", "RIASEC Assessments"), href: "/assessments", icon: PhTarget },
        { name: t("Simulasi Cepat", "Quick Fit Simulator"), href: "/input", icon: PhCompass },
        { name: t("Peta Okupasi", "Occupation Map"), href: "/career-map", icon: PhMapTrifold },
        { name: t("Rencana Aksi (IDP)", "Action Plan (IDP)"), href: "/development-plans", icon: PhGraduationCap },
        { name: t("Skill Passport", "Skill Passport"), href: "/portfolio", icon: PhSealCheck },
        { name: t("Peluang Karier", "Opportunities"), href: "/opportunities", icon: PhBriefcase },
        { name: t("Chat dengan Kori", "Chat with Kori"), href: "/ai-mentor", icon: PhRobot },
      ],
    },
    {
      label: t("Bimbingan & Institusi", "Advising & Governance"),
      items: governanceItems,
    },
  ];

  return (
    <AuthShellProvider user={currentUser}>
    <div className="min-h-screen flex bg-[#09111F] text-white font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#EFF6FF] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#09111F]"
      >
        {t("Lewati ke konten utama", "Skip to main content")}
      </a>

      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-white/12 bg-[#0B1426]/95 backdrop-blur-2xl flex-col justify-between">
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <Link href="/" className="group/logo flex items-center gap-2.5 px-2">
            <KutubLogoMark size={32} variant="dark" decorative />
            <span className="text-lg font-semibold tracking-tight text-white">Kutub</span>
          </Link>

          <nav className="space-y-5 text-xs font-medium" aria-label={t("Navigasi Aplikasi", "Application Navigation")}>
            <div>
              <Link
                href="/dashboard"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                  isActive("/dashboard")
                    ? "bg-gradient-to-r from-[#5B83F6]/30 to-[#0640E5]/30 border border-white/20 text-white font-semibold"
                    : "text-white/65 hover:text-white hover:bg-white/6"
                }`}
              >
                <PhSquaresFour
                  weight="duotone"
                  className={`h-[18px] w-[18px] shrink-0 ${isActive("/dashboard") ? "text-[#FDE68A]" : "text-[#93C5FD]"}`}
                  aria-hidden="true"
                />
                <span>Dashboard</span>
              </Link>
            </div>

            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="px-3 pb-1 text-[11px] font-semibold text-white/45">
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
                          ? "bg-gradient-to-r from-[#5B83F6]/30 to-[#0640E5]/30 border border-white/20 text-white font-semibold"
                          : "text-white/65 hover:text-white hover:bg-white/6"
                      }`}
                    >
                      <Icon
                        weight="duotone"
                        className={`h-[18px] w-[18px] shrink-0 ${active ? "text-[#FDE68A]" : "text-[#93C5FD]/85"}`}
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

        <div className="p-4 border-t border-white/12">
          <div className="rounded-2xl bg-gradient-to-br from-[#5B83F6]/25 via-[#1B4CE2]/22 to-[#0B1736]/60 border border-white/18 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-white">
              {t("Bimbingan Pembimbing", "Advisor Consultation")}
            </div>
            <p className="text-[11px] text-[#DBEAFE]/80 leading-snug">
              {t(
                "Hubungkan target IDP dengan umpan balik mentor resmi.",
                "Connect IDP milestones with authorized mentor feedback."
              )}
            </p>
            <button
              type="button"
              onClick={() => setMentorModalOpen(true)}
              className="w-full h-8 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold cursor-pointer transition-colors"
            >
              {t("Info Bimbingan", "Advising Info")}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-clip lg:pl-64">
        <header className="sticky top-0 z-30 h-14 border-b border-white/12 bg-[#09111F]/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-2 w-full max-w-full flutter-top-bar">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link href="/" className="lg:hidden text-sm font-semibold text-white">
              Kutub
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-white/55 truncate">
              <span>Kutub</span>
              <span>/</span>
              <span className="font-semibold text-white truncate">
                {pathname === "/dashboard" && "Dashboard"}
                {pathname.startsWith("/assessments") && t("Asesmen RIASEC", "Assessments")}
                {pathname.startsWith("/assessment-results") && t("Hasil Asesmen", "Assessment Results")}
                {pathname === "/input" && t("Simulasi Cepat", "Quick Fit Simulator")}
                {pathname === "/output" && t("Hasil Peta Karier", "Career Output")}
                {pathname.startsWith("/career-map") && t("Peta Okupasi", "Career Map")}
                {pathname === "/development-plans" && t("Rencana Aksi IDP", "IDP Workspace")}
                {pathname === "/portfolio" && "Skill Passport"}
                {pathname.startsWith("/opportunities") && t("Peluang Karier", "Opportunities")}
                {pathname === "/ai-mentor" && t("Chat dengan Kori", "Chat with Kori")}
                {pathname === "/mentoring" && t("Portal Mentor", "Mentoring")}
                {pathname === "/institution" && t("Analitik Institusi", "Institution Analytics")}
                {pathname === "/profile" && t("Profil & Akun", "Profile & Account")}
                {pathname === "/admin" && t("Admin Center", "Admin Center")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 rounded-full bg-white/10 border border-white/20">
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                  language === "id" ? "bg-white text-[#081C54]" : "text-white/75 hover:text-white"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                  language === "en" ? "bg-white text-[#081C54]" : "text-white/75 hover:text-white"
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
                className="relative p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#FDE68A] ring-2 ring-[#09111F]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 rounded-2xl bg-[#0F1B33] border border-white/18 shadow-2xl py-3 z-50 text-xs divide-y divide-white/12">
                  <div className="px-4 pb-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{t("Notifikasi", "Notifications")}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(undefined, true)}
                        className="text-[11px] font-medium text-[#FDE68A] hover:underline cursor-pointer"
                      >
                        {t("Tandai Dibaca", "Mark All Read")}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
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
                          className={`w-full text-left px-4 py-2.5 hover:bg-white/8 cursor-pointer ${
                            !n.isRead ? "bg-[#0640E5]/20" : ""
                          }`}
                        >
                          <div className="font-semibold text-white">{n.title}</div>
                          <div className="text-[11px] text-white/70 mt-0.5 line-clamp-2">{n.message}</div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-[11px] text-white/55">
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
                  aria-label={t("Menu akun pengguna", "User account menu")}
                  aria-expanded={userMenuOpen}
                  onClick={() => {
                    setUserMenuOpen(!userMenuOpen);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2 p-1 sm:pr-3 rounded-full border border-white/18 hover:border-white/35 bg-white/8 cursor-pointer"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0640E5] text-white">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-white">
                    {currentUser.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-white/70 hidden sm:block" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#0F1B33] border border-white/18 shadow-2xl py-2 z-50 text-xs divide-y divide-white/12"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <div className="px-3.5 py-2.5">
                      <div className="font-semibold text-white truncate">{currentUser.fullName}</div>
                      <div className="text-[11px] text-white/65 truncate">{currentUser.email}</div>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link href="/profile" className="block px-3 py-1.5 rounded-lg text-white/85 hover:bg-white/10 hover:text-white font-medium">
                        {t("Profil & Pengaturan", "Profile & Settings")}
                      </Link>
                      <Link href="/portfolio" className="block px-3 py-1.5 rounded-lg text-white/85 hover:bg-white/10 hover:text-white font-medium">
                        Skill Passport
                      </Link>
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-[#FDE68A] hover:bg-white/10 font-semibold cursor-pointer"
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
                className="h-8 px-4 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold flex items-center"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/75 backdrop-blur-xs animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-mentor-modal-title"
        >
          <div className="w-full max-w-md rounded-[24px] bg-[#0F1B33] border border-white/18 p-6 text-white shadow-2xl space-y-4 overscroll-contain">
            <div className="flex items-start justify-between">
              <h3 id="app-mentor-modal-title" className="text-base font-semibold text-white">
                {t("Portal Bimbingan Pembimbing", "Advisor & Mentor Portal")}
              </h3>
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                aria-label={t("Tutup dialog", "Close dialog")}
                className="p-1 rounded-full text-white/70 hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              {t(
                "Diskusi asinkron, pemberian tugas bertenggat, dan tinjauan Skill Passport oleh Guru BK, Dosen, atau Praktisi tersedia pada Portal Mentoring.",
                "Asynchronous threads, dated milestone tasks, and Skill Passport artifact reviews live inside the Mentoring Portal."
              )}
            </p>
            <div className="rounded-xl bg-[#0640E5]/25 border border-[#93C5FD]/30 p-3 flex items-center gap-2 text-xs text-[#DBEAFE]">
              <CheckCircle2 className="h-4 w-4 text-[#FDE68A] shrink-0" />
              <span>{t("Terhubung langsung ke IDP & Skill Passport", "Connected to IDP & Skill Passport")}</span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                className="h-9 px-4 rounded-full border border-white/20 text-xs font-medium text-white/85 hover:bg-white/10"
              >
                {t("Tutup", "Close")}
              </button>
              <Link
                href="/mentoring"
                onClick={() => setMentorModalOpen(false)}
                className="h-9 px-4 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] text-xs font-semibold flex items-center"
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
    </AuthShellProvider>
  );
}
