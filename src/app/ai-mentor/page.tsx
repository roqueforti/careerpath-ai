"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Send,
  User,
  Bot,
  Terminal,
  Zap,
  Copy,
  Check,
  ArrowRight,
  Cpu,
  FileText,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AiContextAndHistoryPanel, {
  AiContextPrefs,
  AiMentorMode,
  ContextSummaryView,
  ConversationSummaryItem,
} from "@/components/ai/AiContextAndHistoryPanel";

interface Message {
  id: string;
  senderRole: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  createdAt?: string;
  metadata?: {
    provider?: string;
    model?: string;
    tokenUsage?: { totalTokens?: number };
    mode?: string;
  } | null;
}

function makeClientMessageId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function buildWelcomeMessage(isEn: boolean): Message {
  return {
    id: "initial-welcome",
    senderRole: "ASSISTANT",
    content: isEn
      ? `Hello! I am your CareerPath AI Career Mentor.\n\nSelect a capability mode on the left (Career Guidance, Skill Gap, Learning Plan, CV & Portfolio Review, or STAR Interview Simulation) and control which CareerPath records I can inspect.\n\nWhat career question would you like to explore today?`
      : `Halo! Saya CareerPath AI Career Mentor.\n\nPilih mode pendampingan di panel kiri (Bimbingan Karier, Analisis Skill Gap, Rekomendasi Belajar, Review CV & Portofolio, atau Simulasi Wawancara STAR) dan atur izin konteks data yang ingin dibaca.\n\nTopik karier apa yang ingin kita diskusikan sekarang?`,
  };
}

export default function AiMentorPage() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [activeMode, setActiveMode] = useState<AiMentorMode>("CAREER_GUIDANCE");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummaryItem[]>([]);
  const [contextSummary, setContextSummary] = useState<ContextSummaryView | null>(null);
  const [contextPrefs, setContextPrefs] = useState<AiContextPrefs>({
    includeProfile: true,
    includeAssessments: true,
    includeIdp: true,
    includePortfolio: true,
  });

  const [messages, setMessages] = useState<Message[]>(() => [buildWelcomeMessage(false)]);
  const [input, setInput] = useState("");
  const [cvText, setCvText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [providerTag, setProviderTag] = useState<string | null>(null);
  const [lastTokenInfo, setLastTokenInfo] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const res = await fetch("/api/ai/conversations");
        if (!cancelled && res.ok) {
          const json = await res.json();
          setConversations(json.conversations || []);
          setContextSummary(json.contextSummary ?? null);
        }
      } catch (err) {
        console.error("Failed to load AI conversations:", err);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function refreshConversationList() {
    const res = await fetch("/api/ai/conversations");
    if (res.ok) {
      const json = await res.json();
      setConversations(json.conversations || []);
      setContextSummary(json.contextSummary ?? null);
    }
  }

  async function handleSelectConversation(conv: ConversationSummaryItem) {
    setLoading(true);
    try {
      const res = await fetch(`/api/ai/conversations/${encodeURIComponent(conv.id)}`);
      if (res.ok) {
        const json = await res.json();
        setConversationId(conv.id);
        if (conv.contextTopic) {
          setActiveMode(conv.contextTopic as AiMentorMode);
        }
        const loaded: Message[] = (json.messages || []).map((m: Message) => ({
          ...m,
          createdAt: m.createdAt
            ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : undefined,
        }));
        setMessages(loaded.length > 0 ? loaded : [buildWelcomeMessage(isEn)]);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleNewConversation() {
    setConversationId(null);
    setProviderTag(null);
    setLastTokenInfo(null);
    setMessages([buildWelcomeMessage(isEn)]);
  }

  async function handleDeleteConversation(id: string) {
    const res = await fetch(`/api/ai/conversations/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (conversationId === id) {
        handleNewConversation();
      }
      await refreshConversationList();
    }
  }

  async function handleSendMessage(textToSend?: string) {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    const timeString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: Message = {
      id: makeClientMessageId("user"),
      senderRole: "USER",
      content: text,
      createdAt: timeString,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationId,
          mode: activeMode,
          contextPreferences: contextPrefs,
          cvText: activeMode === "CV_PORTFOLIO_FEEDBACK" && cvText.trim() ? cvText.trim() : undefined,
          targetRole: targetRole.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setConversationId(json.conversationId);
        setProviderTag(`${json.provider} (${json.model})`);
        if (json.tokenUsage?.totalTokens) {
          setLastTokenInfo(
            `${json.tokenUsage.totalTokens} tokens${json.tokenUsage.estimated ? " est." : ""}`
          );
        }
        setMessages((prev) => [
          ...prev,
          {
            id: makeClientMessageId("ai"),
            senderRole: "ASSISTANT",
            content: json.response,
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            metadata: {
              provider: json.provider,
              model: json.model,
              tokenUsage: json.tokenUsage,
              mode: json.mode,
            },
          },
        ]);
        await refreshConversationList();
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: makeClientMessageId("err"),
            senderRole: "ASSISTANT",
            content: json.error || "Terjadi kendala saat menghubungi AI Mentor. Silakan coba lagi.",
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: makeClientMessageId("err"),
          senderRole: "ASSISTANT",
          content: isEn
            ? "Connection interrupted while contacting AI Mentor."
            : "Koneksi terputus saat menghubungi layanan AI Mentor.",
          createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy(id: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const modePrompts: Record<AiMentorMode, Array<{ label: string; prompt: string }>> = {
    CAREER_GUIDANCE: [
      {
        label: isEn ? "Evaluate My Career Target Fit" : "Evaluasi Kecocokan Target Karier",
        prompt:
          "Berdasarkan hasil asesmen RIASEC dan latar belakang pendidikan saya, evaluasi kelebihan dan pertimbangan realistis dari target karier pilihan saya.",
      },
      {
        label: isEn ? "Compare Backup Career Options" : "Bandingkan Alternatif Karier",
        prompt: "Sarankan 2 jalur karier alternatif yang selaras dengan profil minat saya beserta alasannya.",
      },
    ],
    SKILL_GAP: [
      {
        label: isEn ? "Run Skill Gap Audit" : "Audit Skill Gap Lengkap",
        prompt:
          "Bandingkan kompetensi terbukti saya di PROVE dengan prasyarat target karier, dan urutkan 3 gap prioritas yang harus saya kejar.",
      },
    ],
    LEARNING_PLAN: [
      {
        label: isEn ? "Suggest 30-Day Learning Plan" : "Susun Rencana Belajar 30 Hari",
        prompt:
          "Rekomendasikan aktivitas pembelajaran konkret dan materi pelatihan yang sesuai untuk menutup gap kompetensi saya dan bisa dimasukkan ke IDP.",
      },
    ],
    CV_PORTFOLIO_FEEDBACK: [
      {
        label: isEn ? "Critique CV & PROVE Portfolio" : "Analisis CV & Portofolio PROVE",
        prompt:
          "Lakukan review mendalam terhadap teks CV dan entri portofolio PROVE saya. Jelaskan poin kuat, bagian yang kurang metrik dampak, dan saran perbaikan kalimat.",
      },
    ],
    INTERVIEW_SIMULATION: [
      {
        label: isEn ? "Start STAR Mock Interview" : "Mulai Simulasi Pertanyaan STAR",
        prompt:
          "Berikan 2 pertanyaan wawancara teknis/perilaku berbasis metode STAR yang relevan dengan target karier dan portofolio saya untuk saya jawab.",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-[#0B1220] selection:bg-[#0640E5] selection:text-white pb-14 font-sans">
      <div className="border-b border-[#E2E8F0] bg-white text-[#0B1220] overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-4 text-xs font-semibold text-[#475569] items-center">
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1E40AF] border border-[#A7F3D0]">
            <Cpu className="h-3.5 w-3.5 text-[#0640E5]" />
            AI Career Mentor · Context Engine
          </span>
          <span className="text-[#CBD5E1]">|</span>
          <span>Mode: <strong className="text-[#0B1220]">{activeMode}</strong></span>
          <span className="text-[#CBD5E1]">|</span>
          <span className="text-[#1E40AF] font-bold">
            {providerTag || "Siap (Provider Server)"}
          </span>
          {lastTokenInfo && (
            <>
              <span className="text-[#CBD5E1]">|</span>
              <span>Penggunaan: {lastTokenInfo}</span>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <AiContextAndHistoryPanel
              activeMode={activeMode}
              onSelectMode={setActiveMode}
              contextPrefs={contextPrefs}
              onTogglePref={(key) =>
                setContextPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
              }
              contextSummary={contextSummary}
              conversations={conversations}
              activeConversationId={conversationId}
              onSelectConversation={handleSelectConversation}
              onNewConversation={handleNewConversation}
              onDeleteConversation={handleDeleteConversation}
              isEn={isEn}
            />
          </div>

          <div className="lg:col-span-8 flex flex-col min-h-[760px] max-h-[85vh] rounded-2xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
            <div className="p-4 sm:px-6 border-b border-[#E2E8F0] bg-[#F4F6FB] flex items-center justify-between gap-3 shrink-0 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="font-mono text-xs font-black uppercase tracking-wider text-[#0B1220] flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[#0640E5]" />
                  {activeMode} · {conversationId ? "SESI LANJUTAN" : "SESI BARU"}
                </div>
              </div>

              <Link
                href="/mentoring"
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0B1220] hover:border-[#0640E5] hover:text-[#1E40AF] transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-[#0640E5]" />
                {isEn ? "Human Mentor Escalation" : "Konsultasi Mentor Manusia"}
              </Link>
            </div>

            <div className="px-5 py-3 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569] flex items-center gap-1">
                <Zap className="h-3 w-3 text-[#0640E5]" /> Contoh Pertanyaan:
              </span>
              {modePrompts[activeMode].map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSendMessage(qp.prompt)}
                  className="inline-flex items-center gap-1 rounded-[10px] border border-[#E2E8F0] bg-[#F4F6FB] px-3 py-1 text-xs font-bold text-[#0B1220] hover:bg-[#0B1220] hover:text-white transition-colors cursor-pointer"
                >
                  {qp.label} <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>

            {(activeMode === "CV_PORTFOLIO_FEEDBACK" || activeMode === "INTERVIEW_SIMULATION") && (
              <div className="px-5 py-3 border-b border-[#E2E8F0] bg-[#E0F2FE] space-y-2 shrink-0">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder={
                      isEn ? "Target role (optional)..." : "Peran target spesifik (opsional)..."
                    }
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0B1220] focus:border-[#0640E5]"
                  />
                  {activeMode === "CV_PORTFOLIO_FEEDBACK" && (
                    <div className="sm:col-span-2 flex items-center gap-2 text-xs text-[#475569]">
                      <FileText className="h-3.5 w-3.5 text-[#0640E5] shrink-0" />
                      <span>
                        {isEn
                          ? "Paste your CV/resume text below to analyze alongside your PROVE portfolio:"
                          : "Tempelkan teks CV/resume Anda di bawah untuk dianalisis bersama portofolio PROVE:"}
                      </span>
                    </div>
                  )}
                </div>
                {activeMode === "CV_PORTFOLIO_FEEDBACK" && (
                  <textarea
                    rows={3}
                    placeholder={
                      isEn
                        ? "Paste summary, experience, projects, and skills from your CV..."
                        : "Tempel ringkasan CV, pengalaman, proyek, dan keahlian Anda di sini..."
                    }
                    value={cvText}
                    onChange={(e) => setCvText(e.target.value)}
                    className="w-full rounded-[10px] border border-[#CBD5E1] bg-white p-2.5 text-xs text-[#0B1220] focus:border-[#0640E5]"
                  />
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F4F6FB]">
              {messages.map((m) => {
                const isUser = m.senderRole === "USER";
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs font-bold ${
                        isUser ? "bg-[#0640E5] text-white" : "bg-[#0B1220] text-white"
                      }`}
                    >
                      {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-[#EFF6FF]" />}
                    </div>

                    <div
                      className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-5 space-y-2 relative ${
                        isUser
                          ? "bg-[#0B1220] text-white rounded-tr-xs"
                          : "bg-white text-[#0B1220] border border-[#E2E8F0] rounded-tl-xs"
                      }`}
                    >
                      <div className={`flex items-center justify-between gap-4 font-mono text-[10px] pb-1 border-b ${isUser ? "border-white/15" : "border-[#E2E8F0]"}`}>
                        <span className={`font-black uppercase tracking-wider ${isUser ? "text-[#EFF6FF]" : "text-[#1E40AF]"}`}>
                          {isUser ? (isEn ? "YOU" : "ANDA") : "CAREERPATH AI MENTOR"}
                        </span>
                        <div className="flex items-center gap-2">
                          {m.metadata?.mode && (
                            <span className={`text-[10px] ${isUser ? "text-slate-200" : "text-[#475569]"}`}>{m.metadata.mode}</span>
                          )}
                          {m.createdAt && <span className={isUser ? "text-slate-200" : "text-[#475569]"}>{m.createdAt}</span>}
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => handleCopy(m.id, m.content)}
                              title="Salin jawaban"
                              aria-label="Salin jawaban AI"
                              className="text-[#475569] hover:text-[#0B1220] cursor-pointer"
                            >
                              {copiedId === m.id ? (
                                <Check className="h-3.5 w-3.5 text-[#1E40AF]" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium">
                        {m.content}
                      </div>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#0B1220] text-white flex items-center justify-center shrink-0">
                    <Bot className="h-4 w-4 text-[#EFF6FF] animate-spin" />
                  </div>
                  <div className="bg-white rounded-2xl p-5 border border-[#E2E8F0] space-y-1 max-w-sm">
                    <div className="flex items-center gap-2 font-mono text-[10px] text-[#1E40AF] font-bold uppercase">
                      <span className="h-2 w-2 rounded-full bg-[#0640E5]" />
                      {isEn ? "ANALYZING AUTHORIZED CONTEXT..." : "MEMPROSES KONTEKS TEROTORISASI..."}
                    </div>
                    <p className="text-xs text-[#475569]">
                      {isEn
                        ? "Synthesizing profile, assessments, IDP, and PROVE credentials..."
                        : "Menghubungkan profil, hasil asesmen, IDP, dan Skill Passport PROVE..."}
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 sm:p-5 border-t border-[#E2E8F0] bg-white shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F4F6FB] p-2 pl-4 focus-within:border-[#0640E5] focus-within:bg-white transition-colors"
              >
                <input
                  type="text"
                  aria-label={isEn ? "Ask AI Career Mentor" : "Tanyakan ke AI Career Mentor"}
                  placeholder={
                    isEn
                      ? "Ask about career decisions, skill gaps, learning plan, CV, or STAR interview..."
                      : "Tanyakan keputusan karier, skill gap, rencana belajar, CV, atau latihan wawancara STAR..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-[#0B1220] placeholder:text-[#475569] focus-visible:outline-none font-medium"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="h-10 px-5 rounded-[10px] bg-[#0640E5] hover:bg-[#0369A1] text-white text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>{isEn ? "SEND" : "KIRIM"}</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
