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
  Bot,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1E40AF] shrink-0">
            <LogOut className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 id="logout-confirm-title" className="text-base font-bold text-[#0F172A]">
              {t("Konfirmasi Keluar Akun", "Confirm Sign Out")}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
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
            className="min-h-[40px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
          >
            {t("Batal", "Cancel")}
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={confirmLogout}
            className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-xs font-bold text-white shadow-xs disabled:opacity-50 cursor-pointer"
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
    { name: t("AI Career Mentor", "AI Career Mentor"), href: "/ai-mentor", icon: Bot },
  ];

  const navAdmin = [
    { name: t("Portal Mentor", "Mentor Portal"), href: "/mentoring", icon: MessageSquare },
    { name: t("Analitik Institusi", "Institution Analytics"), href: "/institution", icon: GraduationCap },
    { name: t("Pusat Kendali Admin", "Admin Control Center"), href: "/admin", icon: ShieldCheck },
  ];

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (isPublicPage) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#F8FAFC] text-[#0F172A] font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[10px] focus:bg-[#0F172A] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
        >
          {t("Lewati ke konten utama", "Skip to main content")}
        </a>
        <header className="sticky top-0 z-40 w-full max-w-full ruangguru-topbar-bg border-b border-white/20 px-4 sm:px-6 lg:px-8 flutter-top-bar">
          <div className="max-w-[1280px] mx-auto h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-white text-[#1E40AF] shrink-0">
                <Compass className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  Career<span className="text-[#FEF3C7]">Path.</span>
                </span>
                <span className="hidden sm:block text-[9px] sm:text-[10px] font-semibold text-white/95 -mt-1 tracking-wider uppercase">
                  AI-Assisted Mentoring
                </span>
              </div>
            </Link>

            <nav
              className="hidden lg:flex items-center gap-6 text-sm font-semibold text-white"
              aria-label={t("Navigasi Utama", "Primary Navigation")}
            >
              <Link
                href="/#home"
                className={`py-2 hover:text-[#FEF3C7] transition-colors ${
                  pathname === "/" ? "text-white font-bold underline decoration-[#FEF3C7] decoration-2 underline-offset-4" : ""
                }`}
              >
                {t("Beranda", "Home")}
              </Link>
              <Link href="/#about" className="py-2 hover:text-[#FEF3C7] transition-colors">
                {t("Tentang", "About")}
              </Link>
              <Link href="/#career-journey" className="py-2 hover:text-[#FEF3C7] transition-colors">
                {t("Kematangan Karier", "Career Journey")}
              </Link>
              <Link href="/#features" className="py-2 hover:text-[#FEF3C7] transition-colors">
                {t("Fitur", "Features")}
              </Link>
              <Link href="/#ai-mentoring" className="py-2 hover:text-[#FEF3C7] transition-colors">
                {t("Mentoring", "Mentoring")}
              </Link>
              <Link
                href={guardProtectedHref("/career-map", Boolean(currentUser))}
                className="py-2 hover:text-[#FEF3C7] transition-colors inline-flex items-center gap-1"
              >
                {!currentUser && <Lock className="h-3.5 w-3.5 text-[#FEF3C7]" aria-hidden="true" />}
                <span>{t("Peta Karier", "Career Map")}</span>
              </Link>
              <Link
                href="/#ecosystem"
                className="py-2 font-bold text-white underline decoration-[#FEF3C7] decoration-2 underline-offset-4 hover:text-[#FEF3C7] transition-colors"
              >
                {t("Untuk Institusi", "Higher Ed")}
              </Link>
            </nav>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="flex items-center p-0.5 rounded-[8px] bg-white/15 border border-white/30 shrink-0">
                <button
                  type="button"
                  onClick={() => setLanguage("id")}
                  className={`px-2 py-1 rounded-[6px] transition-colors text-[11px] font-bold cursor-pointer ${
                    language === "id"
                      ? "bg-white text-[#1E40AF]"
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
                  className={`px-2 py-1 rounded-[6px] transition-colors text-[11px] font-bold cursor-pointer ${
                    language === "en"
                      ? "bg-white text-[#1E40AF]"
                      : "text-white hover:bg-white/15"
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
                    className="min-h-[38px] flex items-center gap-1.5 px-4 py-1.5 rounded-[10px] bg-white hover:bg-[#EFF6FF] text-[#1E40AF] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <CuteStudentAvatar className="w-4 h-4" showBadge={false} />
                    <span>{t("Dashboard", "Dashboard")}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 text-white hover:bg-white/15 rounded-[8px] transition-colors cursor-pointer"
                    title={t("Keluar Akun", "Sign Out")}
                    aria-label={t("Keluar Akun", "Sign Out")}
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2.5">
                  <Link
                    href="/login"
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-bold text-white hover:bg-white/15 transition-colors flex items-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#FEF3C7]" aria-hidden="true" />
                    <span>{t("Masuk", "Sign In")}</span>
                  </Link>
                  <Link
                    href="/register"
                    className="min-h-[38px] px-4 py-1.5 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-extrabold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{t("Daftar Gratis", "Get Started Free")}</span>
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPublicMobileMenuOpen(true)}
                className="lg:hidden w-10 h-10 rounded-[10px] bg-white/15 border border-white/30 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5 text-white" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>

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

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A] font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[10px] focus:bg-[#0F172A] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        {t("Lewati ke konten utama", "Skip to main content")}
      </a>
      {/* Persistent Desktop App Sidebar */}
      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-[#E2E8F0] bg-white flex-col justify-between">
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <div className="flex items-center justify-between px-2">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8] text-white transition-colors group-hover:bg-[#1E40AF]">
                <Compass className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-[#0F172A]">
                  Career<span className="text-[#1D4ED8]">Path.</span>
                </span>
                <span className="text-[10px] font-semibold text-[#475569] -mt-1 tracking-wider uppercase">
                  Career Platform
                </span>
              </div>
            </Link>
          </div>

          <nav className="space-y-6 text-xs font-semibold" aria-label={t("Navigasi Aplikasi", "Application Navigation")}>
            <div>
              <Link
                href="/dashboard"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] transition-colors ${
                  isActive("/dashboard")
                    ? "bg-[#EFF6FF] text-[#1E40AF] font-bold border border-[#BFDBFE]"
                    : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#475569]">
                TOOLS
              </div>
              {navTools.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2 rounded-[10px] transition-colors ${
                      active
                        ? "bg-[#EFF6FF] text-[#1E40AF] font-bold border border-[#BFDBFE]"
                        : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#475569]">
                TASKS &amp; DEVELOPMENT
              </div>
              {navTasks.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-[10px] transition-colors ${
                      active
                        ? "bg-[#EFF6FF] text-[#1E40AF] font-bold border border-[#BFDBFE]"
                        : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#475569]">
                GOVERNANCE
              </div>
              {navAdmin.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-[10px] transition-colors ${
                      active
                        ? "bg-[#EFF6FF] text-[#1E40AF] font-bold border border-[#BFDBFE]"
                        : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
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

        <div className="p-4 border-t border-[#E2E8F0]">
          <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 space-y-3">
            <div className="flex items-center gap-3">
              <CuteBotMascot className="w-10 h-10" />
              <div>
                <div className="font-bold text-[#0F172A] text-xs">
                  {t("Butuh Bimbingan Karier?", "Need Career Guidance?")}
                </div>
                <div className="text-[11px] text-[#475569] leading-snug mt-0.5">
                  {t("Konsultasikan target karier Anda dengan mentor ahli.", "Consult your career target with an expert mentor.")}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMentorModalOpen(true)}
              className="w-full py-2 px-3 rounded-[10px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <IconCoolAI className="w-3.5 h-3.5" />
              <span>{t("Hubungi Mentor", "Contact Mentor")}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden lg:pl-64">
        <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-white px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 w-full max-w-full flutter-top-bar">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-[10px] bg-[#F8FAFC] border border-[#CBD5E1] flex items-center justify-center text-[#0F172A] hover:bg-[#EFF6FF] transition-colors shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5 text-[#1E40AF]" aria-hidden="true" />
            </button>

            <Link href="/" className="lg:hidden flex items-center gap-1.5 shrink-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-[#0F172A]">
                Career<span className="text-[#1D4ED8]">Path</span>
              </span>
            </Link>

            <div className="hidden sm:flex items-center gap-2 text-xs truncate">
              <span className="font-medium text-[#475569]">CareerPath</span>
              <span className="text-[#94A3B8]">/</span>
              <span className="font-bold text-[#0F172A] truncate">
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

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="flex items-center p-0.5 rounded-[8px] bg-[#F8FAFC] border border-[#CBD5E1] shrink-0">
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`px-2 py-1 rounded-[6px] transition-colors text-[11px] font-bold cursor-pointer ${
                  language === "id"
                    ? "bg-white text-[#1E40AF]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
                title="Bahasa Indonesia"
                aria-label="Ubah ke Bahasa Indonesia"
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-[6px] transition-colors text-[11px] font-bold cursor-pointer ${
                  language === "en"
                    ? "bg-white text-[#1E40AF]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
                title="English"
                aria-label="Switch to English"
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
                className="relative p-2 rounded-xl text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C2410C] ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 rounded-2xl bg-white border border-[#E2E8F0] shadow-xl py-3 z-50 text-xs divide-y divide-[#E2E8F0]">
                  <div className="px-4 pb-2 flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0F172A] text-sm">{t("Notifikasi Karier", "Notifications")}</span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(undefined, true)}
                          className="text-[10px] font-bold text-[#475569] hover:text-[#1E40AF] cursor-pointer"
                        >
                          {t("Tandai Dibaca", "Mark Read")}
                        </button>
                      )}
                      <span className="text-[10px] font-bold text-[#1E40AF] bg-[#EFF6FF] px-2 py-0.5 rounded-full">
                        {unreadCount} {t("Baru", "New")}
                      </span>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F8FAFC]">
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
                          className={`w-full text-left px-4 py-2.5 hover:bg-[#F8FAFC] transition-colors cursor-pointer ${
                            !n.isRead ? "bg-[#EFF6FF]/60" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0F172A]">{n.title}</span>
                            {!n.isRead && <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C] shrink-0" />}
                          </div>
                          <div className="text-[11px] text-[#475569] mt-0.5 line-clamp-2">
                            {n.message}
                          </div>
                          <div className="text-[10px] text-[#475569] mt-1">
                            {new Date(n.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                            })}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-[11px] text-[#475569]">
                        {t("Belum ada notifikasi akun atau progres baru.", "No new account or progress notifications.")}
                      </div>
                    )}
                  </div>
                  <div className="px-4 pt-2.5 flex items-center justify-between text-[11px]">
                    <Link
                      href="/profile?tab=settings#notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="font-bold text-[#1E40AF] hover:underline"
                    >
                      {t("Preferensi Notifikasi", "Notification Preferences")}
                    </Link>
                    <Link
                      href="/profile?tab=history"
                      onClick={() => setNotificationsOpen(false)}
                      className="font-semibold text-[#475569] hover:text-[#0F172A]"
                    >
                      {t("Riwayat Akun", "Account History")}
                    </Link>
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
                  className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full sm:rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8] bg-white hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <CuteStudentAvatar className="w-8 h-8" showBadge={true} />
                  <div className="flex flex-col text-left leading-tight hidden sm:block">
                    <span className="font-bold text-[#0F172A] text-xs">{currentUser.fullName}</span>
                    <span className="text-[10px] text-[#475569]">{currentUser.role}</span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#475569] hidden sm:block ml-0.5" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-72 rounded-2xl bg-white border border-[#E2E8F0] shadow-xl py-2 z-50 text-xs divide-y divide-[#E2E8F0] animate-fadeIn"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <div className="p-3.5 flex items-center gap-3 min-w-0">
                      <CuteStudentAvatar className="w-12 h-12 shrink-0" showBadge={false} />
                      <div className="leading-tight min-w-0 flex-1">
                        <div className="font-bold text-sm text-[#0F172A] truncate">{currentUser.fullName}</div>
                        <div className="text-[11px] text-[#475569] truncate">{currentUser.email}</div>
                        <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1E40AF] mt-0.5">
                          <Award className="h-3 w-3 shrink-0" />
                          <span>{currentUser.role}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-2 space-y-0.5">
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F172A] hover:bg-[#F8FAFC] font-semibold"
                      >
                        <User className="h-4 w-4 text-[#475569]" />
                        <span>Profil Akun Saya</span>
                      </Link>
                      <Link
                        href="/portfolio"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F172A] hover:bg-[#F8FAFC] font-semibold"
                      >
                        <FileCheck className="h-4 w-4 text-[#475569]" />
                        <span>{t("Portofolio Terverifikasi", "Verified Portfolio")}</span>
                      </Link>
                      <Link
                        href="/development-plans"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F172A] hover:bg-[#F8FAFC] font-semibold"
                      >
                        <GraduationCap className="h-4 w-4 text-[#475569]" />
                        <span>Rencana Aksi IDP (3 Fase)</span>
                      </Link>
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#0F172A] hover:bg-[#F8FAFC] font-semibold"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#475569]" />
                        <span>Pusat Tata Kelola Platform</span>
                      </Link>
                    </div>

                    <div className="p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#1E40AF] hover:bg-[#EFF6FF] font-bold transition-colors cursor-pointer text-left"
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
                  className="px-3.5 py-2 rounded-[10px] text-xs font-bold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                >
                  {t("Masuk Akun", "Sign In")}
                </Link>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 w-full">{children}</main>
      </div>

      {mentorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-mentor-modal-title"
          onKeyDown={(e) => {
            if (e.key === "Escape") setMentorModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-7 shadow-xl space-y-5 overscroll-contain animate-scaleUp">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <CuteMentorAvatar className="w-12 h-12" />
                <div>
                  <h3 id="app-mentor-modal-title" className="text-lg font-extrabold text-[#0F172A]">
                    Bimbingan Mentor & Konselor Vokasi
                  </h3>
                  <p className="text-xs text-[#475569]">
                    {t(
                      "Konsultasi penyelarasan profil dengan standar kompetensi industri nasional.",
                      "Consultation aligning student profile with national industry standards."
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                aria-label={t("Tutup modal mentor", "Close mentor dialog")}
                className="p-1.5 rounded-xl text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                <div className="font-bold text-[#0F172A] flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Saran AI Mentor:</span>
                </div>
                <p className="text-[#475569] leading-relaxed">
                  {t(
                    "\"Profil talenta dengan dasar akademik kuat dan portofolio terverifikasi memberikan kesiapan tinggi pada posisi teknis. Fokuskan 6 bulan ke depan pada sertifikasi kompetensi dan bukti proyek yang terukur.\"",
                    "\"A strong academic profile combined with verified project portfolios yields high readiness for technical roles. Focus the next 6 months on competency certification and measurable project artifacts.\""
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 space-y-1.5">
                <div className="font-bold text-[#0F172A] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1E40AF]" />
                  <span>Konselor Human-in-the-Loop:</span>
                </div>
                <p className="text-[#0F172A] leading-relaxed text-[11px]">
                  Diskusi asinkron dan tinjauan bukti kompetensi tersedia melalui Portal Bimbingan bersama Guru BK, Dosen, atau Mentor Industri terotorisasi.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                className="px-4 py-2 rounded-[10px] border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
              <Link
                href="/mentoring"
                onClick={() => setMentorModalOpen(false)}
                className="px-4 py-2 rounded-[10px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-bold"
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
