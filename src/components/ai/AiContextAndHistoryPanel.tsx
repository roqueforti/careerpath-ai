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
    <div className="space-y-5 text-white">
      {/* 1. Guidance Mode Selector */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-white/12 pb-2.5">
          <span className="font-mono text-[10px] font-black uppercase tracking-widest text-white/55">
            {isEn ? "CAPABILITY MODE" : "MODE MENTORING"}
          </span>
          <button
            type="button"
            onClick={onNewConversation}
            className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] hover:bg-white px-3 py-1 text-[11px] font-semibold text-[#09111F] cursor-pointer transition-colors"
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
                className={`w-full text-left p-2.5 rounded-2xl border transition-colors flex items-start gap-2.5 cursor-pointer ${
                  active
                    ? "border-[#EFF6FF] bg-[#EFF6FF] text-[#09111F]"
                    : "border-white/12 bg-white/5 text-white hover:bg-white/10 hover:border-white/25"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${active ? "text-[#0640E5]" : "text-[#93C5FD]"}`} />
                <div>
                  <p className="text-xs font-bold leading-tight">{m.label}</p>
                  <p className={`text-[10px] mt-0.5 ${active ? "text-[#09111F]/70" : "text-white/55"}`}>
                    {m.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Privacy & Authorized Context Controls */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-white/12 pb-2">
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-white/55 flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-[#93C5FD]" />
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
              className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-2.5 py-2 font-semibold text-white/85 cursor-pointer hover:bg-white/10"
            >
              <input
                type="checkbox"
                checked={contextPrefs[item.key]}
                onChange={() => onTogglePref(item.key)}
                className="rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
              />
              <span className="truncate">{item.label}</span>
            </label>
          ))}
        </div>

        {contextSummary && (
          <div className="rounded-2xl bg-white/5 p-3 text-[11px] space-y-1 border border-white/12">
            <p className="text-white/80 truncate">
              <strong className="text-white">Target:</strong> {contextSummary.targetCareerTitle}
            </p>
            <p className="text-white/80">
              <strong className="text-emerald-300">PROVE Verified:</strong> {contextSummary.verifiedCompetencies.length} ·{" "}
              <strong className="text-[#FDE68A]">Gaps:</strong> {contextSummary.gapCompetencies.length}
            </p>
          </div>
        )}
      </div>

      {/* 3. Persistent Conversation History */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-white/12 pb-2">
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-white/55">
            {isEn ? `SAVED SESSIONS (${conversations.length})` : `RIWAYAT DISKUSI (${conversations.length})`}
          </span>
          <MessageSquare className="h-3.5 w-3.5 text-[#93C5FD]" />
        </div>

        {conversations.length === 0 ? (
          <p className="text-[11px] text-white/55 italic">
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
                      ? "border-[#93C5FD]/40 bg-[#0640E5]/28"
                      : "border-white/12 bg-white/5 hover:border-white/25"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectConversation(c)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className="font-bold text-white truncate">
                      {c.title.replace(/[*_`#]+/g, "").trim() || c.title}
                    </p>
                    <p className="text-[10px] font-mono text-white/55 truncate">
                      {c.contextTopic || "CAREER_GUIDANCE"} · {c.messageCount} msg
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteConversation(c.id)}
                    className="text-white/50 hover:text-red-300 p-1 cursor-pointer shrink-0"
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
      <div className="rounded-2xl bg-white/6 p-4 border border-white/12 text-xs text-white/75 space-y-1">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-white">
          <ShieldCheck className="h-4 w-4 text-emerald-300" />
          VERIFIED GROUNDING POLICY
        </div>
        <p className="text-[11px] leading-relaxed text-white/65">
          {isEn
            ? "Responses cite verified Kutub records only, separate facts from assumptions, and avoid unsupported guarantees."
            : "AI hanya merujuk data terverifikasi milikmu, membedakan fakta dari asumsi, dan tidak mengarang pencapaian maupun menjanjikan kelulusan."}
        </p>
      </div>
    </div>
  );
}
