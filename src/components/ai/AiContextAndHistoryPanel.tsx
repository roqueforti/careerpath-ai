"use client";

import React from "react";
import {
  Plus,
  MessageSquare,
  Trash2,
  ShieldCheck,
  Compass,
  Layers,
  BookOpen,
  FileText,
  Mic,
  Lock,
} from "lucide-react";

export type AiMentorMode =
  | "CAREER_GUIDANCE"
  | "SKILL_GAP"
  | "LEARNING_PLAN"
  | "CV_PORTFOLIO_FEEDBACK"
  | "INTERVIEW_SIMULATION";

export interface AiContextPrefs {
  includeProfile: boolean;
  includeAssessments: boolean;
  includeIdp: boolean;
  includePortfolio: boolean;
}

export interface ConversationSummaryItem {
  id: string;
  title: string;
  contextTopic: string | null;
  messageCount: number;
  updatedAt: string;
}

export interface ContextSummaryView {
  userName: string;
  educationSummary: string;
  targetCareerTitle: string;
  verifiedCompetencies: string[];
  gapCompetencies: string[];
  activeIdpSummary: string;
  portfolioSummary: string;
}

interface AiSidebarProps {
  activeMode: AiMentorMode;
  onSelectMode: (mode: AiMentorMode) => void;
  contextPrefs: AiContextPrefs;
  onTogglePref: (key: keyof AiContextPrefs) => void;
  contextSummary: ContextSummaryView | null;
  conversations: ConversationSummaryItem[];
  activeConversationId: string | null;
  onSelectConversation: (conv: ConversationSummaryItem) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  isEn: boolean;
}

export default function AiContextAndHistoryPanel({
  activeMode,
  onSelectMode,
  contextPrefs,
  onTogglePref,
  contextSummary,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isEn,
}: AiSidebarProps) {
  const modes: Array<{
    id: AiMentorMode;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: "CAREER_GUIDANCE",
      label: isEn ? "Career Guidance" : "Bimbingan Karier",
      desc: isEn ? "Explore paths & RIASEC alignment" : "Eksplorasi arah & kecocokan RIASEC",
      icon: Compass,
    },
    {
      id: "SKILL_GAP",
      label: isEn ? "Skill Gap Analysis" : "Analisis Skill Gap",
      desc: isEn ? "Compare PROVE vs role targets" : "Audit celah kompetensi vs target",
      icon: Layers,
    },
    {
      id: "LEARNING_PLAN",
      label: isEn ? "Learning Recommendations" : "Rekomendasi Belajar",
      desc: isEn ? "Tailored IDP tasks & courses" : "Saran materi & aktivitas IDP",
      icon: BookOpen,
    },
    {
      id: "CV_PORTFOLIO_FEEDBACK",
      label: isEn ? "CV & Portfolio Review" : "Feedback CV & Portofolio",
      desc: isEn ? "Critique CV text & PROVE items" : "Evaluasi isi CV & artefak PROVE",
      icon: FileText,
    },
    {
      id: "INTERVIEW_SIMULATION",
      label: isEn ? "Interview Simulation" : "Simulasi Wawancara STAR",
      desc: isEn ? "Role-specific STAR practice" : "Latihan tanya-jawab metode STAR",
      icon: Mic,
    },
  ];

  return (
    <div className="space-y-5 text-[#172033]">
      {/* 1. Guidance Mode Selector */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
            {isEn ? "CAPABILITY MODE" : "MODE PENDAMPINGAN"}
          </span>
          <button
            type="button"
            onClick={onNewConversation}
            className="inline-flex items-center gap-1 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer transition-colors"
          >
            <Plus className="h-3 w-3" /> {isEn ? "New Chat" : "Sesi Baru"}
          </button>
        </div>

        <div className="space-y-1.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer ${
                  active
                    ? "border-[#2563EB]/30 bg-[#EFF6FF] text-[#1E40AF]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] hover:bg-white hover:border-[#CBD5E1]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${active ? "text-[#2563EB]" : "text-[#64748B]"}`} />
                <div>
                  <p className="text-xs font-bold leading-tight">{m.label}</p>
                  <p className={`text-[11px] mt-0.5 ${active ? "text-[#2563EB]/85" : "text-[#64748B]"}`}>
                    {m.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Privacy & Authorized Context Controls */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-[#2563EB]" />
            {isEn ? "CONTEXT & PRIVACY SCOPE" : "KONTROL KONTEKS & PRIVASI"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {[
            { key: "includeProfile" as const, label: isEn ? "Profile & Goals" : "Profil & Target" },
            { key: "includeAssessments" as const, label: isEn ? "ASSESS Scores" : "Hasil Asesmen" },
            { key: "includeIdp" as const, label: isEn ? "DEVELOP IDP" : "IDP Aktif" },
            { key: "includePortfolio" as const, label: isEn ? "PROVE Portfolio" : "Portofolio & Skill" },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 font-semibold text-[#334155] cursor-pointer hover:bg-[#EFF6FF]/60 hover:border-[#2563EB]/30"
            >
              <input
                type="checkbox"
                checked={contextPrefs[item.key]}
                onChange={() => onTogglePref(item.key)}
                className="rounded border-[#CBD5E1] text-[#2563EB] accent-[#2563EB]"
              />
              <span className="truncate">{item.label}</span>
            </label>
          ))}
        </div>

        {contextSummary && (
          <div className="rounded-xl bg-[#F8FAFC] p-3 text-[11px] space-y-1 border border-[#E2E8F0]">
            <p className="text-[#475569] truncate">
              <strong className="text-[#172033]">Target:</strong> {contextSummary.targetCareerTitle}
            </p>
            <p className="text-[#475569]">
              <strong className="text-[#0D9488]">PROVE Verified:</strong> {contextSummary.verifiedCompetencies.length} ·{" "}
              <strong className="text-[#D97706]">Gaps:</strong> {contextSummary.gapCompetencies.length}
            </p>
          </div>
        )}
      </div>

      {/* 3. Persistent Conversation History */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            {isEn ? `SAVED SESSIONS (${conversations.length})` : `RIWAYAT DISKUSI (${conversations.length})`}
          </span>
          <MessageSquare className="h-3.5 w-3.5 text-[#2563EB]" />
        </div>

        {conversations.length === 0 ? (
          <p className="text-[11px] text-[#64748B] italic">
            {isEn ? "No saved conversations yet." : "Belum ada sesi percakapan tersimpan."}
          </p>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {conversations.map((c) => {
              const isSelected = activeConversationId === c.id;
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                    isSelected
                      ? "border-[#2563EB]/30 bg-[#EFF6FF]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#CBD5E1]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectConversation(c)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className={`font-semibold truncate ${isSelected ? "text-[#1E40AF]" : "text-[#172033]"}`}>
                      {c.title}
                    </p>
                    <p className="text-[10px] font-mono text-[#64748B] truncate">
                      {c.contextTopic || "CAREER_GUIDANCE"} · {c.messageCount} msg
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteConversation(c.id)}
                    className="text-[#94A3B8] hover:text-[#DC2626] p-1 cursor-pointer shrink-0 transition-colors"
                    title={isEn ? "Delete conversation" : "Hapus percakapan"}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. AI Quality & Integrity Promise */}
      <div className="rounded-2xl bg-[#EFF6FF] p-4 border border-[#2563EB]/20 text-xs text-[#475569] space-y-1">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#1E40AF]">
          <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
          VERIFIED GROUNDING POLICY
        </div>
        <p className="text-[11px] leading-relaxed text-[#475569]">
          {isEn
            ? "Responses cite verified Kutub records only, separate facts from assumptions, and avoid unsupported guarantees."
            : "AI hanya merujuk data terverifikasi milikmu, membedakan fakta dari asumsi, dan tidak mengarang pencapaian maupun menjanjikan kelulusan."}
        </p>
      </div>
    </div>
  );
}
