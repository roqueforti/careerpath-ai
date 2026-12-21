"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Bot,
  ChevronRight,
  Compass,
  FileBadge2,
  GraduationCap,
  MessageSquare,
  Mic,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const CHATBOT_MODES = [
  {
    code: "CAREER_GUIDANCE",
    icon: Compass,
    titleId: "Bimbingan Karier",
    titleEn: "Career Guidance",
    descId: "Arah profesi & pilihan studi",
    descEn: "Career paths & study choices",
  },
  {
    code: "SKILL_GAP",
    icon: BarChart3,
    titleId: "Analisis Skill Gap",
    titleEn: "Skill Gap Analysis",
    descId: "Cek kesenjangan kompetensi",
    descEn: "Compare skills vs O*NET",
  },
  {
    code: "LEARNING_PLAN",
    icon: GraduationCap,
    titleId: "Rencana Belajar IDP",
    titleEn: "IDP Learning Plan",
    descId: "Rekomendasi langkah mingguan",
    descEn: "Weekly study milestones",
  },
  {
    code: "CV_PORTFOLIO_FEEDBACK",
    icon: FileBadge2,
    titleId: "Ulasan CV & Portofolio",
    titleEn: "CV & Portfolio Review",
    descId: "Evaluasi karya Skill Passport",
    descEn: "Critique projects & portfolio",
  },
  {
    code: "INTERVIEW_SIMULATION",
    icon: Mic,
    titleId: "Simulasi Wawancara",
    titleEn: "Interview Simulation",
    descId: "Latihan tanya-jawab STAR",
    descEn: "Structured STAR interview prep",
  },
] as const;

export function ChatbotMenuFab() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onPointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40">
      {open && (
        <div
          role="dialog"
          aria-label={t("Menu Chatbot Karier", "Career Chatbot Menu")}
          className="mb-3 w-[300px] sm:w-[328px] rounded-2xl border border-[#93C5FD]/30 bg-[#0B1426]/95 backdrop-blur-2xl shadow-2xl overflow-hidden animate-scaleUp"
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-[#0F1B33]/80">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0640E5] text-[#FDE68A] border border-[#93C5FD]/35">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  {t("Menu Chatbot · Kori AI", "Chatbot Menu · Kori AI")}
                </div>
                <div className="text-[10.5px] text-white/65">
                  {t("Pilih mode pendampingan", "Pick an assistant mode")}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("Tutup menu chatbot", "Close chatbot menu")}
              className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y divide-white/8">
            {CHATBOT_MODES.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.code}
                  href={`/ai-mentor?mode=${m.code}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/8 transition-colors"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0640E5]/25 border border-[#93C5FD]/25 text-[#93C5FD]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">
                      {t(m.titleId, m.titleEn)}
                    </div>
                    <div className="text-[11px] text-white/60 truncate">
                      {t(m.descId, m.descEn)}
                    </div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-white/40 shrink-0" aria-hidden="true" />
                </Link>
              );
            })}
          </div>

          <div className="p-3 border-t border-white/10 bg-[#0F1B33]/65 grid grid-cols-2 gap-2">
            <Link
              href="/mentoring"
              onClick={() => setOpen(false)}
              className="h-9 rounded-xl border border-white/18 bg-white/6 hover:bg-white/12 text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Users className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              <span>{t("Mentor Asli", "Human Mentor")}</span>
            </Link>
            <Link
              href="/ai-mentor"
              onClick={() => setOpen(false)}
              className="h-9 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Buka Chat", "Open Chat")}</span>
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("Buka Menu Chatbot", "Open Chatbot Menu")}
        className="h-11 px-4 rounded-2xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/45 text-white text-xs font-bold inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(6,64,229,0.42)] cursor-pointer transition-all"
      >
        <Bot className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
        <span>{t("Menu Chatbot", "Chatbot")}</span>
      </button>
    </div>
  );
}
