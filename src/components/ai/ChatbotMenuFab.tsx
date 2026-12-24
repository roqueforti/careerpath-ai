"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, X } from "lucide-react";
import {
  ChartBar as PhChartBar,
  ChatsCircle as PhChatsCircle,
  Compass as PhCompass,
  GraduationCap as PhGraduationCap,
  MicrophoneStage as PhMicrophoneStage,
  SealCheck as PhSealCheck,
  UsersThree as PhUsersThree,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KORI_FUN_FACTS, KoriPenguinSvg } from "@/components/KoriMascot";

const CHATBOT_MODES = [
  {
    code: "CAREER_GUIDANCE",
    icon: PhCompass,
    titleId: "Bimbingan Karier",
    titleEn: "Career Guidance",
    descId: "Arah profesi & pilihan studi",
    descEn: "Career paths & study choices",
  },
  {
    code: "SKILL_GAP",
    icon: PhChartBar,
    titleId: "Analisis Skill Gap",
    titleEn: "Skill Gap Analysis",
    descId: "Cek kesenjangan kompetensi",
    descEn: "Compare skills vs O*NET",
  },
  {
    code: "LEARNING_PLAN",
    icon: PhGraduationCap,
    titleId: "Rencana Belajar IDP",
    titleEn: "IDP Learning Plan",
    descId: "Rekomendasi langkah mingguan",
    descEn: "Weekly study milestones",
  },
  {
    code: "CV_PORTFOLIO_FEEDBACK",
    icon: PhSealCheck,
    titleId: "Ulasan CV & Portofolio",
    titleEn: "CV & Portfolio Review",
    descId: "Evaluasi karya Skill Passport",
    descEn: "Critique projects & portfolio",
  },
  {
    code: "INTERVIEW_SIMULATION",
    icon: PhMicrophoneStage,
    titleId: "Simulasi Wawancara",
    titleEn: "Interview Simulation",
    descId: "Latihan tanya-jawab STAR",
    descEn: "Structured STAR interview prep",
  },
] as const;

export function ChatbotMenuFab() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [factIdx, setFactIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentFact = KORI_FUN_FACTS[factIdx];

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
          className="mb-3 w-[300px] sm:w-[328px] rounded-2xl border border-[#E2E8F0] bg-white shadow-xl overflow-hidden animate-scaleUp"
        >
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between gap-2 bg-[#EFF6FF]">
            <div className="flex items-center gap-2.5">
              <KoriPenguinSvg size={40} step={7} seedKey="KoriChatHeader" />
              <div>
                <div className="text-xs font-bold text-[#172033]">
                  {t("Chat dengan Kori", "Chat with Kori")}
                </div>
                <div className="text-[10.5px] text-[#64748B]">
                  {t("Pemandu karier & belajar harianmu", "Your daily career navigator")}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("Tutup menu chat Kori", "Close Kori chat menu")}
              className="p-1 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F9]">
            {CHATBOT_MODES.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.code}
                  href={`/ai-mentor?mode=${m.code}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="kutub-icon-badge h-9 w-9 shrink-0">
                    <Icon weight="duotone" className="h-[19px] w-[19px]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#172033] truncate">
                      {t(m.titleId, m.titleEn)}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {t(m.descId, m.descEn)}
                    </div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                </Link>
              );
            })}
          </div>

          <div className="px-3.5 py-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">
                {t("Info Lucu Kori", "Kori Fun Fact")} · {t(currentFact.tagId, currentFact.tagEn)}
              </span>
              <button
                type="button"
                onClick={() => setFactIdx((prev) => (prev + 1) % KORI_FUN_FACTS.length)}
                className="text-[10.5px] font-semibold text-[#2563EB] hover:text-[#1E40AF] cursor-pointer"
              >
                {t("Ganti fakta →", "Next fact →")}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#475569] leading-relaxed">
              {t(currentFact.textId, currentFact.textEn)}
            </p>
          </div>

          <div className="p-3 border-t border-[#E2E8F0] bg-white grid grid-cols-2 gap-2">
            <Link
              href="/mentoring"
              onClick={() => setOpen(false)}
              className="h-9 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[11px] font-semibold text-[#172033] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <PhUsersThree weight="duotone" className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <span>{t("Mentor Asli", "Human Mentor")}</span>
            </Link>
            <Link
              href="/ai-mentor"
              onClick={() => setOpen(false)}
              className="h-9 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <PhChatsCircle weight="duotone" className="h-4 w-4" aria-hidden="true" />
              <span>{t("Chat dengan Kori", "Chat with Kori")}</span>
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("Chat dengan Kori", "Chat with Kori")}
        className="h-12 pl-2 pr-4 rounded-2xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center gap-2 shadow-[0_10px_24px_rgba(37,99,235,0.28)] cursor-pointer transition-all"
      >
        <KoriPenguinSvg size={32} step={1} seedKey="KoriChatFab" />
        <span>{t("Chat dengan Kori", "Chat with Kori")}</span>
      </button>
    </div>
  );
}
