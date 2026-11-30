"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FileEdit,
  Sparkles,
  Compass,
  User,
  LayoutDashboard,
  Target,
  Award,
  Briefcase,
  Bell,
  Menu,
  X,
  HelpCircle,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Star,
  Users,
  UserCheck,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export interface FlutterMobileUser {
  id?: string;
  fullName?: string;
  role?: string;
  avatarUrl?: string;
}

export function FlutterMobileTopBar({
  user,
  activeScreen = "beranda",
  title,
  onOpenDrawer,
}: {
  user?: FlutterMobileUser | null;
  activeScreen?: "beranda" | "asesmen" | "hasil" | "admin" | "other";
  title?: string;
  onOpenDrawer: () => void;
}) {
  const pathname = usePathname();

  // Screen Title derivation
  const getScreenTitle = () => {
    if (title) return title;
    if (pathname === "/" || pathname === "/dashboard") return "Beranda";
    if (pathname === "/assessments" || pathname === "/input") return "Input Asesmen";
    if (pathname === "/output" || pathname.startsWith("/assessment-results")) return "Hasil & Rekomendasi";
    if (pathname === "/admin") return "Dashboard Admin";
    if (pathname.startsWith("/career-map")) return "Peta Karier";
    if (pathname === "/development-plans") return "Rencana Karier";
    if (pathname === "/portfolio") return "Skill Passport";
    if (pathname === "/opportunities") return "Peluang Karier";
    if (pathname === "/ai-mentor") return "AI Career Mentor";
    if (pathname === "/profile") return "Profil Saya";
    return "CareerPath AI";
  };

  const isAdmin = user?.role === "PLATFORM_ADMIN" || activeScreen === "admin";

  return (
    <header className="lg:hidden sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#e8ebf8] shadow-2xs flutter-top-bar">
      <div className="flex items-center justify-between px-3.5 py-2.5">
        
        {/* Left: Drawer Toggle Button & Brand Identity */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700 active:scale-95 transition-transform flutter-press"
            aria-label="Buka Menu"
          >
            <Menu className="w-5 h-5 text-[#5452e6]" />
          </button>

          <Link href="/" className="flex items-center gap-2">
            <BrandLogo />
            <div className="hidden sm:flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                {isAdmin ? "Admin Portal" : "Student Space"}
              </span>
              <span className="text-xs font-black text-slate-800 leading-tight">
                {getScreenTitle()}
              </span>
            </div>
          </Link>
        </div>

        {/* Right: Quick Action Controls (AI Mentor FAB, Notification Bell, User Avatar) */}
        <div className="flex items-center gap-2">
          
          {/* Quick AI Mentor Pill */}
          <Link
            href="/ai-mentor"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/10 to-indigo-500/15 border border-purple-200/70 text-[#5452e6] text-xs font-bold active:scale-95 transition-all shadow-2xs flutter-press"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5452e6] animate-pulse" />
            <span className="hidden xs:inline text-[11px]">AI Mentor</span>
          </Link>

          {/* Notification Bell */}
          <Link
            href="/#notifikasi"
            className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 relative active:scale-95 transition-transform"
            aria-label="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </Link>

          {/* User Profile Avatar / Level Chip */}
          <Link
            href={user ? "/profile" : "/login"}
            className="flex items-center gap-1.5 p-1 rounded-full border border-purple-200 bg-purple-50/50 active:scale-95 transition-transform"
          >
            <img
              src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
              alt={user?.fullName || "Akun"}
              className="w-7 h-7 rounded-full object-cover ring-1 ring-white"
            />
          </Link>

        </div>
      </div>
    </header>
  );
}

export function FlutterMobileBottomBar({
  user,
}: {
  user?: FlutterMobileUser | null;
}) {
  const pathname = usePathname();
  const isAdmin = user?.role === "PLATFORM_ADMIN";

  // Active tab detectors
  const isHome = pathname === "/" || pathname === "/dashboard";
  const isAssessment = pathname === "/assessments" || pathname === "/input" || pathname.startsWith("/assessments/");
  const isResults = pathname === "/output" || pathname.startsWith("/assessment-results");
  const isCareerMap = pathname.startsWith("/career-map") || pathname === "/development-plans";
  const isProfileOrAdmin = isAdmin
    ? pathname === "/admin" || pathname.startsWith("/admin")
    : pathname === "/profile" || pathname === "/portfolio";

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-lg border-t border-[#e2e8f0] shadow-[0_-4px_24px_rgba(84,82,230,0.08)] flutter-bottom-bar"
      aria-label="Navigasi Utama Mobile"
    >
      <div className="grid grid-cols-5 items-center justify-around px-1 py-1 max-w-lg mx-auto">
        
        {/* Tab 1: Beranda */}
        <Link
          href="/"
          className="flex flex-col items-center justify-center py-1 group flutter-press"
        >
          <div
            className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              isHome
                ? "bg-[#5452e6] text-white shadow-md shadow-indigo-500/25"
                : "text-slate-400 group-hover:text-slate-600"
            }`}
          >
            <Home className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight font-medium transition-colors ${
              isHome ? "font-bold text-[#5452e6]" : "text-slate-500"
            }`}
          >
            Beranda
          </span>
        </Link>

        {/* Tab 2: Asesmen */}
        <Link
          href="/assessments"
          className="flex flex-col items-center justify-center py-1 group flutter-press"
        >
          <div
            className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              isAssessment
                ? "bg-[#5452e6] text-white shadow-md shadow-indigo-500/25"
                : "text-slate-400 group-hover:text-slate-600"
            }`}
          >
            <FileEdit className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight font-medium transition-colors ${
              isAssessment ? "font-bold text-[#5452e6]" : "text-slate-500"
            }`}
          >
            Asesmen
          </span>
        </Link>

        {/* Tab 3: Hasil & Rekomendasi (Center Accent) */}
        <Link
          href="/output"
          className="flex flex-col items-center justify-center py-1 group flutter-press"
        >
          <div
            className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              isResults
                ? "bg-gradient-to-tr from-[#5452e6] to-[#7c3aed] text-white shadow-md shadow-indigo-500/30 scale-105"
                : "text-slate-400 group-hover:text-slate-600"
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight font-medium transition-colors ${
              isResults ? "font-bold text-[#5452e6]" : "text-slate-500"
            }`}
          >
            Hasil
          </span>
        </Link>

        {/* Tab 4: Peta Karier */}
        <Link
          href="/career-map"
          className="flex flex-col items-center justify-center py-1 group flutter-press"
        >
          <div
            className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              isCareerMap
                ? "bg-[#5452e6] text-white shadow-md shadow-indigo-500/25"
                : "text-slate-400 group-hover:text-slate-600"
            }`}
          >
            <Compass className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight font-medium transition-colors ${
              isCareerMap ? "font-bold text-[#5452e6]" : "text-slate-500"
            }`}
          >
            Peta Karier
          </span>
        </Link>

        {/* Tab 5: Profil / Admin */}
        <Link
          href={isAdmin ? "/admin" : user ? "/profile" : "/login"}
          className="flex flex-col items-center justify-center py-1 group flutter-press"
        >
          <div
            className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
              isProfileOrAdmin
                ? "bg-[#5452e6] text-white shadow-md shadow-indigo-500/25"
                : "text-slate-400 group-hover:text-slate-600"
            }`}
          >
            {isAdmin ? (
              <LayoutDashboard className="w-4 h-4" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight font-medium transition-colors ${
              isProfileOrAdmin ? "font-bold text-[#5452e6]" : "text-slate-500"
            }`}
          >
            {isAdmin ? "Admin" : "Profil"}
          </span>
        </Link>

      </div>
    </nav>
  );
}

export function FlutterMobileDrawer({
  isOpen,
  onClose,
  user,
}: {
  isOpen: boolean;
  onClose: () => void;
  user?: FlutterMobileUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    onClose();
  }, [pathname]);

  if (!isOpen) return null;

  const isAdmin = user?.role === "PLATFORM_ADMIN";

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Drawer Surface */}
      <div className="relative w-80 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col justify-between rounded-r-3xl border-r border-[#e8ebf8] z-50 overflow-hidden animate-in slide-in-from-left duration-200">
        
        {/* Drawer Header Card */}
        <div className="bg-gradient-to-br from-[#5452e6] via-[#4f46e5] to-[#4338ca] p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Tutup Menu"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3.5 mb-3">
            <img
              src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120"}
              alt={user?.fullName || "Aditya Pratama"}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-white/50 shadow-md"
            />
            <div className="flex flex-col">
              <span className="text-sm font-black text-white leading-tight">
                {user?.fullName || "Aditya Pratama"}
              </span>
              <span className="text-xs text-purple-200 font-medium">
                {user?.role === "PLATFORM_ADMIN" ? "Administrator" : "Siswa Level 1"}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-amber-300">
            <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
            <span>Kesiapan Karier: 92% (Tinggi)</span>
          </div>
        </div>

        {/* Scrollable Navigation List Tiles */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 no-scrollbar">
          
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-1">
            Navigasi Utama
          </div>

          <Link
            href="/"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Home className="w-4 h-4" />
              <span>Beranda Siswa</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/assessments"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/assessments" || pathname === "/input" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <FileEdit className="w-4 h-4" />
              <span>Input Asesmen RIASEC</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/output"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/output" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4" />
              <span>Hasil &amp; Rekomendasi</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/career-map"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname.startsWith("/career-map") ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4" />
              <span>Peta Karier (KBJI / O*NET)</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/development-plans"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/development-plans" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Target className="w-4 h-4" />
              <span>Rencana Karier (IDP)</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/portfolio"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/portfolio" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Award className="w-4 h-4" />
              <span>Skill Passport &amp; Portfolio</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/opportunities"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/opportunities" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Briefcase className="w-4 h-4" />
              <span>Peluang Karier &amp; Beasiswa</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href="/ai-mentor"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              pathname === "/ai-mentor" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>AI Career Mentor</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          {/* Admin Portal Section */}
          <div className="pt-3 pb-1">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-1">
              Portal Pengelola
            </div>

            <Link
              href="/admin"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                pathname === "/admin" ? "bg-[#5452e6] text-white shadow-xs" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard Admin</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </Link>

            <Link
              href="/mentoring"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-slate-400" />
                <span>Portal Mentor</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </Link>

            <Link
              href="/institution"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-slate-400" />
                <span>Portal Institusi</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </Link>
          </div>

        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 space-y-2">
          <Link
            href="/#bantuan"
            className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Bantuan &amp; Panduan</span>
          </Link>

          {user ? (
            <div className="flex items-center justify-between pt-1">
              <Link
                href="/profile"
                className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-900"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Pengaturan</span>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await fetch("/api/auth/logout", { method: "POST" });
                    router.push("/login");
                  } catch (e) {
                    router.push("/login");
                  }
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="w-full py-2.5 px-4 rounded-xl bg-[#5452e6] text-white text-xs font-bold text-center block shadow-xs"
            >
              Masuk / Daftar Akun
            </Link>
          )}
        </div>

      </div>
    </div>
  );
}
