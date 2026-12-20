"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Bell,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileCheck,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  ShieldCheck,
  Target,
  User,
  X,
} from "lucide-react";
import { guardProtectedHref } from "@/lib/auth/gate-href";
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
      const next =
        raw < 0.165
          ? 0
          : raw < 0.35
          ? 1
          : raw < 0.54
          ? 2
          : raw < 0.735
          ? 3
          : raw < 0.89
          ? 4
          : 5;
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

  function handleSectionJump(e: React.MouseEvent, targetFraction: number) {
    if (pathname !== "/") return;
    const el = document.getElementById("landing-stage");
    if (el && el.offsetHeight > 0) {
      e.preventDefault();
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081C54]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-xl space-y-4 overscroll-contain">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0640E5] shrink-0">
            <LogOut className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 id="logout-confirm-title" className="text-base font-semibold text-[#0B1220]">
              {t("Konfirmasi Keluar Akun", "Confirm Sign Out")}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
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
            className="h-9 px-4 rounded-[8px] border border-[#CBD5E1] text-xs font-medium text-[#0B1220] hover:bg-[#F4F6FB] cursor-pointer"
          >
            {t("Batal", "Cancel")}
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={confirmLogout}
            className="h-9 px-4 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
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

  const isDarkLanding = pathname === "/";

  if (isPublicPage) {
    return (
      <div
        className={`min-h-screen w-full max-w-full overflow-x-clip flex flex-col font-sans antialiased ${
          isDarkLanding ? "bg-[#09111F] text-white" : "bg-white text-[#0B1220]"
        }`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-[#0B1220] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          {t("Lewati ke konten utama", "Skip to main content")}
        </a>

        <header
          className={`${
            isDarkLanding
              ? "absolute lg:fixed top-0 inset-x-0 bg-transparent text-white"
              : "sticky top-0 bg-white/92 backdrop-blur-md border-b border-[#E2E8F0] text-[#0B1220] shadow-[0_2px_16px_rgba(8,28,84,0.06)]"
          } z-40 w-full max-w-full flutter-top-bar`}
        >
          <div
            className={`max-w-[1280px] mx-auto h-16 px-6 sm:px-10 flex items-center justify-between gap-4 ${
              isDarkLanding ? "drop-shadow-[0_1px_10px_rgba(8,28,84,0.55)]" : ""
            }`}
          >
            <Link
              href="/#home"
              onClick={(e) => handleSectionJump(e, 0)}
              className="flex items-center gap-2.5 shrink-0"
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-colors ${
                  isDarkLanding
                    ? "bg-white/15 border border-white/25 text-white backdrop-blur-md"
                    : "bg-[#0640E5] text-white"
                }`}
              >
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <span
                className={`text-sm sm:text-base font-semibold tracking-tight ${
                  isDarkLanding ? "text-white" : "text-[#0B1220]"
                }`}
              >
                CareerPath
              </span>
            </Link>

            <nav
              className={`hidden lg:flex items-center gap-5 text-xs font-medium ${
                isDarkLanding ? "text-white/75" : "text-[#334155]"
              }`}
              aria-label={t("Navigasi Utama", "Primary Navigation")}
            >
              {[
                { chapter: 0, href: "/#home", target: 0.0, label: t("Beranda", "Intro") },
                { chapter: 1, href: "/#ch-orbit", target: 0.21, label: t("Misi", "Mission") },
                { chapter: 2, href: "/#ch-pipeline", target: 0.41, label: t("Modul", "Modules") },
                { chapter: 3, href: "/#ch-dial", target: 0.62, label: t("Tahap L1-L4", "Maturity") },
                { chapter: 4, href: "/#ch-ecosystem", target: 0.79, label: t("Ekosistem", "Ecosystem") },
                { chapter: 5, href: "/#ch-closing", target: 0.94, label: t("Mulai", "Start") },
              ].map((sec) => {
                const isSecActive = isDarkLanding && activeChapter === sec.chapter;
                return (
                  <Link
                    key={sec.href}
                    href={sec.href}
                    onClick={(e) => handleSectionJump(e, sec.target)}
                    aria-current={isSecActive ? "location" : undefined}
                    className={`relative py-1.5 inline-flex items-center gap-1.5 transition-colors ${
                      isDarkLanding
                        ? isSecActive
                          ? "text-white font-semibold"
                          : "text-white/65 hover:text-white"
                        : "hover:text-[#0640E5]"
                    }`}
                  >
                    {isSecActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#FDE68A]"
                        aria-hidden="true"
                      />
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

              <span
                className={`h-3.5 w-px ${isDarkLanding ? "bg-white/20" : "bg-[#CBD5E1]"}`}
                aria-hidden="true"
              />

              <Link
                href={guardProtectedHref("/career-map", Boolean(currentUser))}
                className={`py-1.5 inline-flex items-center gap-1.5 transition-colors ${
                  isDarkLanding ? "text-white/75 hover:text-white" : "hover:text-[#0640E5]"
                }`}
              >
                {!currentUser && (
                  <Lock
                    className={`h-3 w-3 ${isDarkLanding ? "text-[#DBEAFE]" : "text-[#475569]"}`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span>{t("Peta Okupasi", "Occupations")}</span>
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <div
                className={`flex items-center p-0.5 rounded-full border shrink-0 ${
                  isDarkLanding
                    ? "bg-white/10 border-white/20 backdrop-blur-md"
                    : "bg-[#EAEEF6] border-[#E2E8F0]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLanguage("id")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                    language === "id"
                      ? isDarkLanding
                        ? "bg-white text-[#081C54]"
                        : "bg-white text-[#0B1220] shadow-2xs"
                      : isDarkLanding
                      ? "text-white/80 hover:text-white"
                      : "text-[#475569] hover:text-[#0B1220]"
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
                    language === "en"
                      ? isDarkLanding
                        ? "bg-white text-[#081C54]"
                        : "bg-white text-[#0B1220] shadow-2xs"
                      : isDarkLanding
                      ? "text-white/80 hover:text-white"
                      : "text-[#475569] hover:text-[#0B1220]"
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
                    className={`h-9 flex items-center gap-1.5 px-4 rounded-full text-xs font-semibold transition-colors ${
                      isDarkLanding
                        ? "bg-[#EFF6FF] hover:bg-white text-[#081C54]"
                        : "bg-[#0640E5] hover:bg-[#0535C2] text-white"
                    }`}
                  >
                    <span>Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`p-2 rounded-full cursor-pointer transition-colors ${
                      isDarkLanding
                        ? "text-white/80 hover:text-white hover:bg-white/15"
                        : "text-[#475569] hover:text-[#0B1220] hover:bg-[#EAEEF6]"
                    }`}
                    title={t("Keluar Akun", "Sign Out")}
                    aria-label={t("Keluar Akun", "Sign Out")}
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-3 pl-1">
                  <Link
                    href="/login"
                    className={`text-xs font-medium transition-colors ${
                      isDarkLanding ? "text-white/90 hover:text-white" : "text-[#334155] hover:text-[#0640E5]"
                    }`}
                  >
                    {t("Masuk", "Sign in")}
                  </Link>
                  <Link
                    href="/register"
                    className={`h-9 px-4 rounded-full text-xs font-semibold flex items-center transition-colors ${
                      isDarkLanding
                        ? "bg-[#0640E5]/85 hover:bg-[#0640E5] border border-white/25 backdrop-blur-md text-white"
                        : "bg-[#0640E5] hover:bg-[#0535C2] text-white"
                    }`}
                  >
                    {t("Daftar gratis", "Get started")}
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPublicMobileMenuOpen(true)}
                className={`lg:hidden w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shrink-0 ${
                  isDarkLanding
                    ? "bg-white/10 border-white/25 text-white hover:bg-white/20 backdrop-blur-md"
                    : "bg-[#F4F6FB] border-[#E2E8F0] text-[#0B1220] hover:bg-[#EAEEF6]"
                }`}
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 w-full max-w-full overflow-x-clip">
          {children}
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
        { name: t("Asesmen RIASEC", "RIASEC Assessments"), href: "/assessments", icon: Target },
        { name: t("Simulasi Cepat", "Quick Fit Simulator"), href: "/input", icon: Compass },
        { name: t("Peta Okupasi", "Occupation Map"), href: "/career-map", icon: Map },
        { name: t("Rencana Aksi (IDP)", "Action Plan (IDP)"), href: "/development-plans", icon: GraduationCap },
        { name: t("Skill Passport", "Skill Passport"), href: "/portfolio", icon: FileCheck },
        { name: t("Peluang Karier", "Opportunities"), href: "/opportunities", icon: Briefcase },
        { name: "AI Career Mentor", href: "/ai-mentor", icon: Bot },
      ],
    },
    {
      label: t("Bimbingan & Institusi", "Advising & Governance"),
      items: [
        { name: t("Portal Mentor", "Mentor Portal"), href: "/mentoring", icon: MessageSquare },
        { name: t("Analitik Institusi", "Institution Analytics"), href: "/institution", icon: Award },
        { name: t("Kendali Admin", "Admin Center"), href: "/admin", icon: ShieldCheck },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4F6FB] text-[#0B1220] font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-[#0B1220] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        {t("Lewati ke konten utama", "Skip to main content")}
      </a>

      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-[#E2E8F0] bg-white flex-col justify-between">
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <Link href="/" className="flex items-center gap-2.5 px-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0640E5] text-white">
              <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#0B1220]">CareerPath</span>
          </Link>

          <nav className="space-y-5 text-xs font-medium" aria-label={t("Navigasi Aplikasi", "Application Navigation")}>
            <div>
              <Link
                href="/dashboard"
                className={`flex items-center gap-3 px-3 py-2 rounded-[8px] ${
                  isActive("/dashboard")
                    ? "bg-[#EFF6FF] text-[#0640E5] font-semibold"
                    : "text-[#475569] hover:text-[#0B1220] hover:bg-[#F4F6FB]"
                }`}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            </div>

            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="px-3 pb-1 text-[11px] font-semibold text-[#475569]">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-[8px] ${
                        active
                          ? "bg-[#EFF6FF] text-[#0640E5] font-semibold"
                          : "text-[#475569] hover:text-[#0B1220] hover:bg-[#F4F6FB]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E2E8F0]">
          <div className="rounded-xl bg-[#F4F6FB] border border-[#E2E8F0] p-3.5 space-y-2.5">
            <div className="text-xs font-semibold text-[#0B1220]">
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
              className="w-full h-8 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-white text-xs font-semibold cursor-pointer"
            >
              {t("Info Bimbingan", "Advising Info")}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-clip lg:pl-64">
        <header className="sticky top-0 z-30 h-14 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 flex items-center justify-between gap-2 w-full max-w-full flutter-top-bar">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-[8px] bg-[#F4F6FB] border border-[#CBD5E1] flex items-center justify-center text-[#0B1220] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link href="/" className="lg:hidden text-sm font-semibold text-[#0B1220]">
              CareerPath
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#475569] truncate">
              <span>CareerPath</span>
              <span>/</span>
              <span className="font-semibold text-[#0B1220] truncate">
                {pathname === "/dashboard" && "Dashboard"}
                {pathname.startsWith("/assessments") && t("Asesmen RIASEC", "Assessments")}
                {pathname.startsWith("/assessment-results") && t("Hasil Asesmen", "Assessment Results")}
                {pathname === "/input" && t("Simulasi Cepat", "Quick Fit Simulator")}
                {pathname === "/output" && t("Hasil Peta Karier", "Career Output")}
                {pathname.startsWith("/career-map") && t("Peta Okupasi", "Career Map")}
                {pathname === "/development-plans" && t("Rencana Aksi IDP", "IDP Workspace")}
                {pathname === "/portfolio" && "Skill Passport"}
                {pathname.startsWith("/opportunities") && t("Peluang Karier", "Opportunities")}
                {pathname === "/ai-mentor" && "AI Career Mentor"}
                {pathname === "/mentoring" && t("Portal Mentor", "Mentoring")}
                {pathname === "/institution" && t("Analitik Institusi", "Institution Analytics")}
                {pathname === "/profile" && t("Profil & Akun", "Profile & Account")}
                {pathname === "/admin" && t("Admin Center", "Admin Center")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 rounded-[8px] bg-[#F4F6FB] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold cursor-pointer ${
                  language === "id" ? "bg-white text-[#0640E5]" : "text-[#475569]"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold cursor-pointer ${
                  language === "en" ? "bg-white text-[#0640E5]" : "text-[#475569]"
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
                className="relative p-2 rounded-[8px] text-[#475569] hover:text-[#0B1220] hover:bg-[#F4F6FB] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#0640E5] ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 rounded-xl bg-white border border-[#E2E8F0] shadow-xl py-3 z-50 text-xs divide-y divide-[#E2E8F0]">
                  <div className="px-4 pb-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0B1220]">{t("Notifikasi", "Notifications")}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(undefined, true)}
                        className="text-[11px] font-medium text-[#0640E5] hover:underline cursor-pointer"
                      >
                        {t("Tandai Dibaca", "Mark All Read")}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F4F6FB]">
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
                          className={`w-full text-left px-4 py-2.5 hover:bg-[#F4F6FB] cursor-pointer ${
                            !n.isRead ? "bg-[#EFF6FF]/60" : ""
                          }`}
                        >
                          <div className="font-semibold text-[#0B1220]">{n.title}</div>
                          <div className="text-[11px] text-[#475569] mt-0.5 line-clamp-2">{n.message}</div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-[11px] text-[#475569]">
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
                  className="flex items-center gap-2 p-1 sm:pr-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#0640E5] bg-white cursor-pointer"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF6FF] text-[#0640E5]">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-[#0B1220]">
                    {currentUser.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#475569] hidden sm:block" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-60 rounded-xl bg-white border border-[#E2E8F0] shadow-xl py-2 z-50 text-xs divide-y divide-[#E2E8F0]"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <div className="px-3.5 py-2.5">
                      <div className="font-semibold text-[#0B1220] truncate">{currentUser.fullName}</div>
                      <div className="text-[11px] text-[#475569] truncate">{currentUser.email}</div>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link href="/profile" className="block px-3 py-1.5 rounded-md hover:bg-[#F4F6FB] font-medium">
                        {t("Profil & Pengaturan", "Profile & Settings")}
                      </Link>
                      <Link href="/portfolio" className="block px-3 py-1.5 rounded-md hover:bg-[#F4F6FB] font-medium">
                        Skill Passport
                      </Link>
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-1.5 rounded-md text-[#0640E5] hover:bg-[#EFF6FF] font-semibold cursor-pointer"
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
                className="h-8 px-3.5 rounded-[8px] bg-[#0640E5] hover:bg-[#0535C2] text-white text-xs font-semibold flex items-center"
              >
                {t("Masuk", "Sign in")}
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 w-full">
          {children}
        </main>
      </div>

      {mentorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081C54]/45 animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-mentor-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-xl space-y-4 overscroll-contain">
            <div className="flex items-start justify-between">
              <h3 id="app-mentor-modal-title" className="text-base font-semibold text-[#0B1220]">
                {t("Portal Bimbingan Pembimbing", "Advisor & Mentor Portal")}
              </h3>
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                aria-label={t("Tutup dialog", "Close dialog")}
                className="p-1 rounded-md text-[#475569] hover:bg-[#F4F6FB]"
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
            <div className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] p-3 flex items-center gap-2 text-xs text-[#1E40AF]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t("Terhubung langsung ke IDP & Skill Passport", "Connected to IDP & Skill Passport")}</span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMentorModalOpen(false)}
                className="h-9 px-3.5 rounded-[8px] border border-[#CBD5E1] text-xs font-medium"
              >
                {t("Tutup", "Close")}
              </button>
              <Link
                href="/mentoring"
                onClick={() => setMentorModalOpen(false)}
                className="h-9 px-4 rounded-[8px] bg-[#0640E5] text-white text-xs font-semibold flex items-center"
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
      {logoutConfirmModal}
    </div>
  );
}
