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
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 selection:bg-red-600 selection:text-white pb-14 font-sans">
      {/* Telemetry Strip */}
      <div className="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-6 font-mono text-[11px] font-bold uppercase tracking-widest text-stone-600 dark:text-stone-400 items-center">
          <span className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-red-600 animate-pulse" />
            AI CAREER MENTOR // CONTEXT ENGINE
          </span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span>MODE: {activeMode}</span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span className="text-red-600 font-black">
            {providerTag || "READY (SERVER PROVIDER)"}
          </span>
          {lastTokenInfo && (
            <>
              <span className="text-stone-300 dark:text-stone-700">/</span>
              <span>USAGE: {lastTokenInfo}</span>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Mode, Privacy Controls, Context Snapshot & Saved History */}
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

          {/* Right Panel: Interactive Mentor Console */}
          <div className="lg:col-span-8 flex flex-col min-h-[760px] max-h-[85vh] rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-lg overflow-hidden">
            {/* Terminal Header */}
            <div className="p-4 sm:px-6 border-b border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950 flex items-center justify-between gap-3 shrink-0 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                </div>
                <div className="font-mono text-xs font-black uppercase tracking-wider text-stone-900 dark:text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-red-600" />
                  {activeMode} {"//"} {conversationId ? "CONTINUED SESSION" : "NEW SESSION"}
                </div>
              </div>

              <Link
                href="/mentoring"
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-bold text-stone-700 hover:border-red-600 hover:text-red-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
              >
                <Users className="h-3 w-3 text-red-600" />
                {isEn ? "Human Mentor Escalation" : "Konsultasi Mentor Manusia"}
              </Link>
            </div>

            {/* Quick Action Prompts Bar for Selected Mode */}
            <div className="px-5 py-3 border-b border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-wrap items-center gap-2 shrink-0">
              <span className="font-mono text-[10px] font-bold uppercase text-stone-400 flex items-center gap-1">
                <Zap className="h-3 w-3 text-red-600" /> Quick Prompts:
              </span>
              {modePrompts[activeMode].map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSendMessage(qp.prompt)}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-[11px] font-bold text-stone-700 hover:bg-stone-950 hover:text-white transition-colors dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 cursor-pointer"
                >
                  {qp.label} <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>

            {/* CV / Target Role Input Drawer when in CV Feedback or Interview Mode */}
            {(activeMode === "CV_PORTFOLIO_FEEDBACK" || activeMode === "INTERVIEW_SIMULATION") && (
              <div className="px-5 py-3 border-b border-stone-200 dark:border-stone-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-2 shrink-0">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder={
                      isEn ? "Target role (optional)..." : "Peran target spesifik (opsional)..."
                    }
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs dark:border-stone-700 dark:bg-stone-900"
                  />
                  {activeMode === "CV_PORTFOLIO_FEEDBACK" && (
                    <div className="sm:col-span-2 flex items-center gap-2 text-[11px] text-stone-600 dark:text-stone-300">
                      <FileText className="h-3.5 w-3.5 text-red-600 shrink-0" />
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
                    className="w-full rounded-xl border border-stone-200 bg-white p-2.5 text-xs dark:border-stone-700 dark:bg-stone-900"
                  />
                )}
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#fafafa] dark:bg-stone-950/40">
              {messages.map((m) => {
                const isUser = m.senderRole === "USER";
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-bold shadow-xs ${
                        isUser ? "bg-red-600 text-white" : "bg-stone-950 text-white"
                      }`}
                    >
                      {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-red-500" />}
                    </div>

                    <div
                      className={`max-w-[85%] sm:max-w-[78%] rounded-3xl p-5 shadow-2xs space-y-2 relative ${
                        isUser
                          ? "bg-stone-950 text-white rounded-tr-xs"
                          : "bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-200/90 dark:border-stone-800 rounded-tl-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 font-mono text-[10px] pb-1 border-b border-stone-200/20">
                        <span className={`font-black uppercase tracking-wider ${isUser ? "text-stone-400" : "text-red-600"}`}>
                          {isUser ? (isEn ? "YOU" : "ANDA") : "CAREERPATH AI MENTOR"}
                        </span>
                        <div className="flex items-center gap-2">
                          {m.metadata?.mode && (
                            <span className="text-[9px] text-stone-400">{m.metadata.mode}</span>
                          )}
                          {m.createdAt && <span className="text-stone-400">{m.createdAt}</span>}
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => handleCopy(m.id, m.content)}
                              title="Salin jawaban"
                              className="text-stone-400 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                            >
                              {copiedId === m.id ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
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
                  <div className="h-9 w-9 rounded-full bg-stone-950 text-white flex items-center justify-center shrink-0">
                    <Bot className="h-4 w-4 text-red-500 animate-spin" />
                  </div>
                  <div className="bg-white dark:bg-stone-900 rounded-3xl p-5 border border-stone-200/90 dark:border-stone-800 shadow-2xs space-y-1 max-w-sm">
                    <div className="flex items-center gap-2 font-mono text-[10px] text-red-600 font-bold uppercase">
                      <span className="h-2 w-2 rounded-full bg-red-600 animate-ping" />
                      {isEn ? "ANALYZING AUTHORIZED CONTEXT..." : "MEMPROSES KONTEKS TEROTORISASI..."}
                    </div>
                    <p className="text-xs text-stone-500">
                      {isEn
                        ? "Synthesizing profile, assessments, IDP, and PROVE credentials..."
                        : "Menghubungkan profil, hasil asesmen, IDP, dan Skill Passport PROVE..."}
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Bar */}
            <div className="p-4 sm:p-5 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2 rounded-full border border-stone-300 dark:border-stone-700 bg-stone-50/60 dark:bg-stone-950 p-2 pl-5 focus-within:border-stone-900 focus-within:bg-white transition-all shadow-inner"
              >
                <input
                  type="text"
                  placeholder={
                    isEn
                      ? "Ask about career decisions, skill gaps, learning plan, CV, or STAR interview..."
                      : "Tanyakan keputusan karier, skill gap, rencana belajar, CV, atau latihan wawancara STAR..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none font-medium"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="h-10 px-5 rounded-full bg-red-600 text-white font-mono text-xs font-black uppercase tracking-wider shadow-sm hover:bg-red-700 disabled:opacity-40 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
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
