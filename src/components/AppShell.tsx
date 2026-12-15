"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  LayoutDashboard,
  Map,
  GraduationCap,
  FileCheck,
  Briefcase,
  ShieldCheck,
  Bell,
  ChevronDown,
  User,
  LogOut,
  Menu,
  X,
  MessageSquare,
  Sparkles,
  Award,
  CheckCircle2,
  ArrowRight,
  LogIn,
  Lock,
} from "lucide-react";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import {
  CuteStudentAvatar,
  CuteMentorAvatar,
  CuteBotMascot,
  IconCoolRocket,
  IconCoolCompass,
  IconCoolPassport,
  IconCoolTarget,
  IconCoolAI,
} from "@/components/CustomIcons";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  FlutterMobileBottomBar,
  FlutterMobileDrawer,
} from "@/components/navigation/FlutterMobileNav";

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

  // Authenticated user & notifications state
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

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setPublicMobileMenuOpen(false);
    setMobileSidebarOpen(false);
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
      // ignore network transient failure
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
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setCurrentUser(null);
      setNotifications([]);
      setUnreadCount(0);
      setUserMenuOpen(false);
      setLogoutConfirmOpen(false);
      setLoggingOut(false);
      router.push("/");
      router.refresh();
    }
  }

  const logoutConfirmModal = logoutConfirmOpen ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white border border-zinc-200 p-6 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0EEFA] text-[#0F7680] shrink-0">
            <LogOut className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 id="logout-confirm-title" className="text-base font-bold text-[#24262D]">
              {t("Konfirmasi Keluar Akun", "Confirm Sign Out")}
            </h3>
            <p className="text-xs text-[#5E677B] leading-relaxed">
              {t(
                "Sesi login Anda saat ini akan diakhiri dan Anda akan diarahkan kembali ke beranda publik.",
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
            className="min-h-[40px] px-4 py-2 rounded-[8px] border border-[#CFD3DB] text-xs font-semibold text-[#2C313A] hover:bg-[#F6F7F9] focus-visible:outline-2 focus-visible:outline-[#0F7680] cursor-pointer"
          >
            {t("Batal", "Cancel")}
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={confirmLogout}
            className="min-h-[40px] px-4 py-2 rounded-[8px] bg-[#0F7680] hover:bg-[#0C6068] text-xs font-bold text-white shadow-xs disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7680] cursor-pointer"
          >
            {loggingOut ? t("Memproses...", "Signing out...") : t("Ya, Keluar", "Yes, Sign Out")}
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

  const navTools = [
    { name: t("Katalog Asesmen (RIASEC)", "RIASEC Assessments"), href: "/assessments", icon: IconCoolTarget, badge: "Assess" },
    { name: t("Simulasi & Skor Cepat", "Quick Fit Simulator"), href: "/input", icon: IconCoolCompass },
    { name: t("Peta Okupasi (1.016+)", "Career Map (1,016+)"), href: "/career-map", icon: Map },
    { name: t("Hasil Peta Karier", "Career Output"), href: "/output", icon: Compass },
  ];

  const navTasks = [
    { name: t("Rencana Aksi (IDP)", "Individual Plan (IDP)"), href: "/development-plans", icon: IconCoolRocket },
    { name: t("Digital Skill Passport", "Digital Skill Passport"), href: "/portfolio", icon: IconCoolPassport },
    { name: t("Peluang Karier & Magang", "Career & Internships"), href: "/opportunities", icon: Briefcase },
    { name: t("AI Career Mentor", "AI Career Mentor"), href: "/ai-mentor", icon: Sparkles },
  ];

  const navAdmin = [
    { name: t("Portal Mentor", "Mentor Portal"), href: "/mentoring", icon: MessageSquare },
    { name: t("Analitik Institusi", "Institution Analytics"), href: "/institution", icon: GraduationCap },
    { name: t("Pusat Kendali Admin", "Admin Control Center"), href: "/admin", icon: ShieldCheck },
  ];

  // =========================================================
  // SCENARIO A: AUTHENTICATION PAGES (/login, /register)
  // No sidebar, pure full-page auth layout
  // =========================================================
  if (isAuthPage) {
    return <>{children}</>;
  }

  // =========================================================
  // SCENARIO B: PUBLIC LANDING PAGE (/) & PRESENTATION (/architecture)
  // Clean full-width public layout with mobile-responsive navbar
  // =========================================================
  if (isPublicPage) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#F4F9FC] text-[#1F2633] font-sans antialiased">
        {/* Ruangguru cyan-teal top bar carrying Qwyse clean single-row navigation */}
        <header className="sticky top-0 z-40 w-full max-w-full ruangguru-topbar-bg border-b border-white/20 px-4 sm:px-6 lg:px-8 flutter-top-bar shadow-xs">
          <div className="max-w-[1280px] mx-auto h-16 flex items-center justify-between gap-4">
            {/* Left: Brand Logo */}
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-white text-[#0C7388] transition-transform group-hover:scale-105 shrink-0 shadow-xs">
                <Compass className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  Career<span className="text-[#FFE07D]">Path.</span>
                </span>
                <span className="hidden sm:block text-[9px] sm:text-[10px] font-semibold text-white/90 -mt-1 tracking-wider uppercase">
                  AI-Assisted Mentoring
                </span>
              </div>
            </Link>

            {/* Center: Qwyse-style horizontal nav links in Ruangguru white tone */}
            <nav
              className="hidden lg:flex items-center gap-6 text-sm font-semibold text-white/95"
              aria-label={t("Navigasi Utama", "Primary Navigation")}
            >
              <Link
                href="/#home"
                className={`py-2 hover:text-[#FFE07D] transition-colors ${
                  pathname === "/" ? "text-white font-bold underline decoration-[#FFE07D] decoration-2 underline-offset-4" : ""
                }`}
              >
                {t("Beranda", "Home")}
              </Link>
              <Link href="/#about" className="py-2 hover:text-[#FFE07D] transition-colors">
                {t("Tentang", "About")}
              </Link>
              <Link href="/#career-journey" className="py-2 hover:text-[#FFE07D] transition-colors">
                {t("Kematangan Karier", "Career Journey")}
              </Link>
              <Link href="/#features" className="py-2 hover:text-[#FFE07D] transition-colors">
                {t("Fitur", "Features")}
              </Link>
              <Link href="/#ai-mentoring" className="py-2 hover:text-[#FFE07D] transition-colors">
                {t("Mentoring", "Mentoring")}
              </Link>
              <Link
                href={guardProtectedHref("/career-map", Boolean(currentUser))}
                className="py-2 hover:text-[#FFE07D] transition-colors inline-flex items-center gap-1"
              >
                {!currentUser && <Lock className="h-3.5 w-3.5 text-[#FFE07D]" />}
                <span>{t("Peta Karier", "Career Map")}</span>
              </Link>
              <Link
                href="/#ecosystem"
                className="py-2 font-bold text-white underline decoration-[#FF9E44] decoration-2 underline-offset-4 hover:text-[#FFE07D] transition-colors"
              >
                {t("Untuk Institusi", "Higher Ed")}
              </Link>
            </nav>

            {/* Right: Language Pill, Auth Actions & Mobile Hamburger */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="flex items-center p-0.5 rounded-[8px] bg-white/15 border border-white/30 shrink-0">
                <button
                  type="button"
                  onClick={() => setLanguage("id")}
                  className={`px-2 py-1 rounded-[6px] transition-all text-[11px] font-bold cursor-pointer ${
                    language === "id"
                      ? "bg-white text-[#0C7388]"
                      : "text-white hover:bg-white/15"
                  }`}
                  title="Bahasa Indonesia"
                  aria-label="Ubah ke Bahasa Indonesia"
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2 py-1 rounded-[6px] transition-all text-[11px] font-bold cursor-pointer ${
                    language === "en"
                      ? "bg-white text-[#0C7388]"
                      : "text-white hover:bg-white/15"
                  }`}
                  title="English"
                  aria-label="Switch to English"
                >
                  EN
                </button>
              </div>

              {/* Desktop Auth Buttons (Ruangguru Halo White Pill CTA) */}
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
                    className="min-h-[38px] flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-[#E2F4FC] text-[#0C7388] text-xs font-extrabold ring-4 ring-white/25 transition-all cursor-pointer"
                  >
                    <CuteStudentAvatar className="w-4 h-4" showBadge={false} />
                    <span>{t("Dashboard", "Dashboard")}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 text-white hover:bg-white/15 rounded-[8px] transition-colors cursor-pointer"
                    title={t("Keluar Akun", "Sign Out")}
                    aria-label={t("Keluar Akun", "Sign Out")}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-3">
                  <Link
                    href="/login"
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold text-white hover:bg-white/15 transition-colors flex items-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#FFE07D]" />
                    <span>{t("Masuk", "Sign In")}</span>
                  </Link>
                  <Link
                    href="/register"
                    className="min-h-[38px] px-5 py-1.5 rounded-full bg-white hover:bg-[#FFF5EB] text-[#0C7388] text-xs font-extrabold ring-4 ring-white/25 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{t("Daftar Gratis", "Get Started Free")}</span>
                  </Link>
                </div>
              )}

              {/* Mobile Hamburger Toggle Button */}
              <button
                type="button"
                onClick={() => setPublicMobileMenuOpen(true)}
                className="lg:hidden w-10 h-10 rounded-[10px] bg-white/15 border border-white/30 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>
        </header>

        {/* Public Content (Full Width) */}
        <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>

        {/* Flutter Native Mobile Drawer & Material 3 Bottom Navigation Bar */}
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

  // =========================================================
  // SCENARIO C: INTERNAL APP PAGES (/dashboard, /input, /admin, etc.)
  // Full Dashboard Layout with persistent Left Sidebar
  // =========================================================
  return (
    <div className="min-h-screen flex bg-[#F6F7F9] text-[#24262D] font-sans antialiased">
      {/* 1. LEFT SIDEBAR (Desktop Fixed, Hidden on Mobile in favor of Flutter Drawer) */}
      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-50 w-64 border-r border-[#E4E7EC] bg-white flex-col justify-between">
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5 space-y-6">
          {/* Brand Logo Header */}
          <div className="flex items-center justify-between px-2">
            <Link
              href="/"
              onClick={() => setMobileSidebarOpen(false)}
              className="flex items-center gap-2.5 group"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F7680] text-white transition-colors group-hover:bg-[#0C6068]">
                <Compass className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-[#24262D]">
                  Career<span className="text-[#0F7680]">Path.</span>
                </span>
                <span className="text-[10px] font-semibold text-[#5E677B] -mt-1 tracking-wider uppercase">
                  Career Platform
                </span>
              </div>
            </Link>

            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#5E677B] hover:text-[#24262D] hover:bg-[#F2F5FA]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-6 text-xs font-semibold">
            {/* Dashboard Primary Item */}
            <div>
              <Link
                href="/dashboard"
                onClick={() => setMobileSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] transition-colors ${
                  isActive("/dashboard")
                    ? "bg-[#E0EEFA] text-[#0F7680] font-bold border border-[#B0D8F9]"
                    : "text-[#5E677B] hover:text-[#24262D] hover:bg-[#F2F5FA]"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
            </div>

            {/* Group: TOOLS */}
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#5E677B]">
                TOOLS
              </div>
              {navTools.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-[10px] transition-colors ${
                      active
                        ? "bg-[#E0EEFA] text-[#0F7680] font-bold border border-[#B0D8F9]"
                        : "text-[#5E677B] hover:text-[#24262D] hover:bg-[#F2F5FA]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-[#DEF3F5] text-[#0F7680] border border-[#B0D8F9]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Group: TASKS & IDP */}
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#5E677B]">
                TASKS &amp; DEVELOPMENT
              </div>
              {navTasks.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-[10px] transition-colors ${
                      active
                        ? "bg-[#E0EEFA] text-[#0F7680] font-bold border border-[#B0D8F9]"
                        : "text-[#5E677B] hover:text-[#24262D] hover:bg-[#F2F5FA]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Group: GOVERNANCE & ADMIN */}
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#5E677B]">
                GOVERNANCE
              </div>
              {navAdmin.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-[10px] transition-colors ${
                      active
                        ? "bg-[#E0EEFA] text-[#0F7680] font-bold border border-[#B0D8F9]"
                        : "text-[#5E677B] hover:text-[#24262D] hover:bg-[#F2F5FA]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Bottom Support / Help Card */}
        <div className="p-4 border-t border-[#E4E7EC]">
          <div className="rounded-2xl bg-[#DEF3F5] border border-[#B0D8F9] p-4 space-y-3">
            <div className="flex items-center gap-3">
              <CuteBotMascot className="w-10 h-10" />
              <div>
                <div className="font-bold text-[#24262D] text-xs">
                  {t("Butuh Bimbingan Karier?", "Need Career Guidance?")}
                </div>
                <div className="text-[11px] text-[#5E677B] leading-snug mt-0.5">
                  {t("Konsultasikan target karier Anda dengan mentor ahli.", "Consult your career target with an expert mentor.")}
                </div>
              </div>
            </div>
            <button
              onClick={() => setMentorModalOpen(true)}
              className="w-full py-2 px-3 rounded-[8px] bg-[#0F7680] hover:bg-[#0C6068] text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <IconCoolAI className="w-3.5 h-3.5" />
              <span>{t("Hubungi Mentor", "Contact Mentor")}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden lg:pl-64">
        {/* Top Header Bar (Qwyse flat hairline style) */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#E4E7EC] bg-white px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 w-full max-w-full flutter-top-bar">
          {/* Left: Mobile Toggle & Page Context */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-[8px] bg-[#F2F5FA] border border-[#CFD3DB] flex items-center justify-center text-[#24262D] hover:bg-[#E0EEFA] transition-colors shrink-0"
              aria-label="Open drawer"
            >
              <Menu className="h-5 w-5 text-[#0F7680]" />
            </button>

            {/* Mobile Brand emblem for quick orientation (lg:hidden) */}
            <Link href="/" className="lg:hidden flex items-center gap-1.5 shrink-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F7680] text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-[#24262D]">
                Career<span className="text-[#0F7680]">Path</span>
              </span>
            </Link>

            <div className="hidden sm:flex items-center gap-2 text-xs truncate">
              <span className="font-medium text-zinc-400">CareerPath</span>
              <span className="text-zinc-300">/</span>
              <span className="font-bold text-zinc-800 truncate">
                {pathname === "/dashboard" && t("Dashboard Karier Mahasiswa", "Student Career Dashboard")}
                {pathname.startsWith("/assessments") && t("Asesmen Minat (Holland RIASEC)", "Holland RIASEC Assessment")}
                {pathname.startsWith("/assessment-results") && t("Hasil Asesmen Psikometrik", "Psychometric Assessment Results")}
                {pathname === "/input" && t("Simulasi & Skor Keselarasan", "Quick Career Fit Simulator")}
                {pathname === "/output" && t("Hasil Peta Karier & O*NET", "Career Map & O*NET Output")}
                {pathname.startsWith("/career-map") && t("Peta Okupasi (1.016+ O*NET & KBJI)", "Occupational Map (1,016+ O*NET)")}
                {pathname === "/development-plans" && t("Rencana Aksi Individu (IDP)", "Individual Development Plan (IDP)")}
                {pathname === "/portfolio" && t("Digital Skill Passport", "Digital Skill Passport")}
                {pathname === "/opportunities" && t("Peluang Karier & Rekrutmen Industri", "Career & Industry Opportunities")}
                {pathname === "/ai-mentor" && t("AI Career Mentor Studio", "AI Career Mentor Studio")}
                {pathname === "/mentoring" && t("Portal Bimbingan Mentor", "Mentor Studio & Guidance")}
                {pathname === "/institution" && t("Analitik Institusi Mitra", "Partner Institution Analytics")}
                {pathname === "/profile" && t("Profil & Pengaturan Akun", "Profile & Account Settings")}
                {pathname === "/admin" && t("Pusat Kendali & Tata Kelola Platform", "Governance & Admin Control Center")}
              </span>
            </div>
          </div>

          {/* Right: Language Switcher, Notification Bell & User Avatar */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Language Switcher Pill Toggle */}
            <div className="flex items-center p-0.5 rounded-[8px] bg-[#F2F5FA] border border-[#CFD3DB] shrink-0">
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`px-2 py-1 rounded-[6px] transition-all text-[11px] font-bold cursor-pointer ${
                  language === "id"
                    ? "bg-white text-[#0F7680]"
                    : "text-[#5E677B] hover:text-[#24262D]"
                }`}
                title="Bahasa Indonesia"
                aria-label="Ubah ke Bahasa Indonesia"
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-[6px] transition-all text-[11px] font-bold cursor-pointer ${
                  language === "en"
                    ? "bg-white text-[#0F7680]"
                    : "text-[#5E677B] hover:text-[#24262D]"
                }`}
                title="English"
                aria-label="Switch to English"
              >
                EN
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setUserMenuOpen(false);
                }}
                className="relative p-2 rounded-xl text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#F26D0F] ring-2 ring-white" />
                )}
              </button>

              {/* Notification Popover */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 rounded-2xl bg-white border border-[#E4E7EC] shadow-xl py-3 z-50 text-xs divide-y divide-[#E4E7EC]">
                  <div className="px-4 pb-2 flex items-center justify-between gap-2">
                    <span className="font-bold text-[#24262D] text-sm">{t("Notifikasi Karier", "Notifications")}</span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(undefined, true)}
                          className="text-[10px] font-bold text-[#5E677B] hover:text-[#0F7680] cursor-pointer"
                        >
                          {t("Tandai Dibaca", "Mark Read")}
                        </button>
                      )}
                      <span className="text-[10px] font-bold text-[#0F7680] bg-[#E0EEFA] px-2 py-0.5 rounded-full">
                        {unreadCount} {t("Baru", "New")}
                      </span>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F2F5FA]">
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
                          className={`w-full text-left px-4 py-2.5 hover:bg-[#F2F5FA] transition-colors cursor-pointer ${
                            !n.isRead ? "bg-[#E0EEFA]/50" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#24262D]">{n.title}</span>
                            {!n.isRead && <span className="h-1.5 w-1.5 rounded-full bg-[#F26D0F] shrink-0" />}
                          </div>
                          <div className="text-[11px] text-[#5E677B] mt-0.5 line-clamp-2">
                            {n.message}
                          </div>
                          <div className="text-[10px] text-[#5E677B] mt-1">
                            {new Date(n.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                            })}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-[11px] text-[#5E677B]">
                        {t("Belum ada notifikasi akun atau progres baru.", "No new account or progress notifications.")}
                      </div>
                    )}
                  </div>
                  <div className="px-4 pt-2.5 flex items-center justify-between text-[11px]">
                    <Link
                      href="/profile?tab=settings#notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="font-bold text-[#0F7680] hover:underline focus-visible:outline-2 focus-visible:outline-[#0F7680]"
                    >
                      {t("Preferensi Notifikasi", "Notification Preferences")}
                    </Link>
                    <Link
                      href="/profile?tab=history"
                      onClick={() => setNotificationsOpen(false)}
                      className="font-semibold text-[#5E677B] hover:text-[#24262D]"
                    >
                      {t("Riwayat Akun", "Account History")}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setUserMenuOpen(!userMenuOpen);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full sm:rounded-2xl border border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50 transition-all cursor-pointer shadow-xs"
                >
                  <CuteStudentAvatar className="w-8 h-8" showBadge={true} />
                  <div className="flex flex-col text-left leading-tight hidden sm:block">
                    <span className="font-bold text-zinc-950 text-xs">{currentUser.fullName}</span>
                    <span className="text-[10px] text-zinc-400">{currentUser.role}</span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400 hidden sm:block ml-0.5" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-72 rounded-3xl bg-white border border-zinc-200 shadow-2xl py-2 z-50 text-xs divide-y divide-zinc-100 animate-fadeIn"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <div className="p-3.5 flex items-center gap-3 min-w-0">
                      <CuteStudentAvatar className="w-12 h-12 shrink-0" showBadge={false} />
                      <div className="leading-tight min-w-0 flex-1">
                        <div className="font-bold text-sm text-[#24262D] truncate">{currentUser.fullName}</div>
                        <div className="text-[11px] text-[#5E677B] truncate">{currentUser.email}</div>
                        <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0F7680] mt-0.5">
                          <Award className="h-3 w-3 shrink-0" />
                          <span>{currentUser.role}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-2 space-y-0.5">
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 hover:bg-zinc-100 font-semibold"
                      >
                        <User className="h-4 w-4 text-zinc-500" />
                        <span>Profil Akun Saya</span>
                      </Link>
                      <Link
                        href="/portfolio"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 hover:bg-zinc-100 font-semibold"
                      >
                        <FileCheck className="h-4 w-4 text-zinc-500" />
                        <span>{t("Portofolio Terverifikasi", "Verified Portfolio")}</span>
                      </Link>
                      <Link
                        href="/development-plans"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 hover:bg-zinc-100 font-semibold"
                      >
                        <GraduationCap className="h-4 w-4 text-zinc-500" />
                        <span>Rencana Aksi IDP (3 Fase)</span>
                      </Link>
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 hover:bg-zinc-100 font-semibold"
                      >
                        <ShieldCheck className="h-4 w-4 text-zinc-500" />
                        <span>Pusat Tata Kelola Platform</span>
                      </Link>
                    </div>

                    <div className="p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F7680] hover:bg-[#E0EEFA] font-bold transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{t("Keluar / Ganti Akun", "Sign Out / Switch Account")}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-[8px] text-xs font-bold bg-[#0F7680] text-white hover:bg-[#0C6068] transition-colors"
                >
                  {t("Masuk Akun", "Sign In")}
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 w-full">{children}</main>
      </div>

      {/* 3. MENTOR CONSULTATION MODAL */}
      {mentorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-zinc-200 p-6 sm:p-7 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <CuteMentorAvatar className="w-12 h-12" />
                <div>
                  <h3 className="text-lg font-black text-zinc-950">
                    Bimbingan Mentor & Konselor Vokasi
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {t(
                      "Konsultasi penyelarasan profil dengan standar kompetensi industri nasional.",
                      "Consultation aligning student profile with national industry standards."
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMentorModalOpen(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-2xl border border-[#E4E7EC] bg-[#F2F5FA] p-4 space-y-2">
                <div className="font-bold text-[#24262D] flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#0F7680]" />
                  <span>Saran AI Mentor:</span>
                </div>
                <p className="text-[#333333] leading-relaxed">
                  {t(
                    "\"Profil talenta dengan dasar akademik kuat dan portofolio terverifikasi memberikan kesiapan tinggi pada posisi teknis. Fokuskan 6 bulan ke depan pada sertifikasi kompetensi dan bukti proyek yang terukur.\"",
                    "\"A strong academic profile combined with verified project portfolios yields high readiness for technical roles. Focus the next 6 months on competency certification and measurable project artifacts.\""
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-[#B0D8F9] bg-[#E0EEFA] p-4 space-y-1.5">
                <div className="font-bold text-[#0A2540] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0F7680]" />
                  <span>Konselor Human-in-the-Loop:</span>
                </div>
                <p className="text-[#2C313A] leading-relaxed text-[11px]">
                  Diskusi asinkron dan tinjauan bukti kompetensi tersedia melalui Portal Bimbingan bersama Guru BK, Dosen, atau Mentor Industri terotorisasi.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setMentorModalOpen(false)}
                className="px-4 py-2 rounded-[8px] text-[#5E677B] hover:bg-[#F2F5FA] text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
              <Link
                href="/mentoring"
                onClick={() => setMentorModalOpen(false)}
                className="px-4 py-2 rounded-[8px] bg-[#0F7680] hover:bg-[#0C6068] text-white text-xs font-bold"
              >
                Buka Portal Bimbingan
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* Flutter Native Mobile Drawer & Material 3 Bottom Navigation Bar */}
      <FlutterMobileDrawer
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        user={currentUser}
        onLogout={handleLogout}
      />
      <FlutterMobileBottomBar user={currentUser} />
      {logoutConfirmModal}
    </div>
  );
}
