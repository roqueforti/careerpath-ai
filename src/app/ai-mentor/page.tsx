"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Send,
  User,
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
import { KoriCompanionBanner, KoriPenguinSvg } from "@/components/KoriMascot";
import { ChatMarkdownText } from "@/components/ai/ChatMarkdownText";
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
      ? `Hi! I am Kori, your Kutub navigator.\n\nPick a guidance mode on the left (Career Guidance, Skill Gap, Learning Plan, CV & Portfolio Review, or STAR Interview Simulation) and choose which Kutub records I can inspect.\n\nWhat career step should we tackle together today?`
      : `Hai! Aku Kori, pemandu kariermu di Kutub.\n\nPilih mode pendampingan di panel kiri (Bimbingan Karier, Analisis Skill Gap, Rencana Belajar, Review CV & Portofolio, atau Simulasi Wawancara STAR) dan atur izin konteks data yang boleh kubaca.\n\nLangkah karier apa yang ingin kita bahas bareng hari ini?`,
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
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldScrollChatRef = useRef(false);

  useEffect(() => {
    const modeParam = new URLSearchParams(window.location.search).get("mode");
    const validModes: AiMentorMode[] = [
      "CAREER_GUIDANCE",
      "SKILL_GAP",
      "LEARNING_PLAN",
      "CV_PORTFOLIO_FEEDBACK",
      "INTERVIEW_SIMULATION",
    ];
    if (modeParam && validModes.includes(modeParam as AiMentorMode)) {
      queueMicrotask(() => setActiveMode(modeParam as AiMentorMode));
    }
  }, []);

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
    if (!shouldScrollChatRef.current) return;
    if (window.innerWidth >= 1024) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    } else {
      const container = messagesContainerRef.current;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "smooth",
        });
      }
    }
    if (!loading) {
      shouldScrollChatRef.current = false;
    }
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
        shouldScrollChatRef.current = true;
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

    shouldScrollChatRef.current = true;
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
    <div className="min-h-screen bg-[#09111F] text-white selection:bg-[#0640E5] selection:text-white pb-14 font-sans">
      <div className="border-b border-white/10 bg-[#0B1426]/90 backdrop-blur-xl text-white overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-4 text-xs font-semibold text-white/75 items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/28 px-3 py-0.5 text-[11px] font-bold text-[#DBEAFE] border border-[#93C5FD]/30">
            <Cpu className="h-3.5 w-3.5 text-[#93C5FD]" />
            {isEn ? "Chat with Kori · Context Engine" : "Chat dengan Kori · Context Engine"}
          </span>
          <span className="text-white/25">|</span>
          <span>Mode: <strong className="text-white">{activeMode}</strong></span>
          <span className="text-white/25">|</span>
          <span className="text-[#93C5FD] font-bold">
            {providerTag || "Siap (Provider Server)"}
          </span>
          {lastTokenInfo && (
            <>
              <span className="text-white/25">|</span>
              <span>Penggunaan: <strong className="text-white">{lastTokenInfo}</strong></span>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="mb-6">
          <KoriCompanionBanner
            badge="Kori · Personal Career Navigator"
            step={loading ? 7 : 4}
            message={
              isEn
                ? "I am right here with you! Pick a topic on the left or ask me anything based on your real Kutub progress."
                : "Aku selalu siap menemani progresmu! Pilih topik di panel kiri atau tanya langsung berdasarkan data Kutub-mu."
            }
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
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

          <div className="lg:col-span-8 flex flex-col min-h-[72vh] lg:min-h-full rounded-3xl border border-white/14 bg-[#0D182C]/92 shadow-2xl">
            <div className="p-4 sm:px-6 rounded-t-[23px] border-b border-white/12 bg-[#111F3A] flex items-center justify-between gap-3 shrink-0 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="font-mono text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[#93C5FD]" />
                  {activeMode} · {conversationId ? "SESI LANJUTAN" : "SESI BARU"}
                </div>
              </div>

              <Link
                href="/mentoring"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-[#93C5FD]" />
                {isEn ? "Human Mentor Escalation" : "Konsultasi Mentor Manusia"}
              </Link>
            </div>

            <div className="px-5 py-3 border-b border-white/12 bg-[#0F1B33] flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/55 flex items-center gap-1">
                <Zap className="h-3 w-3 text-[#93C5FD]" /> Contoh Pertanyaan:
              </span>
              {modePrompts[activeMode].map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSendMessage(qp.prompt)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/16 bg-white/8 px-3 py-1 text-xs font-bold text-white/90 hover:bg-[#EFF6FF] hover:text-[#09111F] transition-colors cursor-pointer"
                >
                  {qp.label} <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>

            {(activeMode === "CV_PORTFOLIO_FEEDBACK" || activeMode === "INTERVIEW_SIMULATION") && (
              <div className="px-5 py-3 border-b border-white/12 bg-[#0640E5]/20 space-y-2 shrink-0">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    id="ai-mentor-target-role"
                    name="targetRole"
                    aria-label={isEn ? "Target role" : "Peran target spesifik"}
                    type="text"
                    placeholder={
                      isEn ? "Target role (optional)..." : "Peran target spesifik (opsional)..."
                    }
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                  />
                  {activeMode === "CV_PORTFOLIO_FEEDBACK" && (
                    <div className="sm:col-span-2 flex items-center gap-2 text-xs text-white/75">
                      <FileText className="h-3.5 w-3.5 text-[#93C5FD] shrink-0" />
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
                    id="ai-mentor-cv-text"
                    name="cvText"
                    aria-label={isEn ? "CV or resume text" : "Teks CV atau resume"}
                    rows={3}
                    placeholder={
                      isEn
                        ? "Paste summary, experience, projects, and skills from your CV..."
                        : "Tempel ringkasan CV, pengalaman, proyek, dan keahlian Anda di sini..."
                    }
                    value={cvText}
                    onChange={(e) => setCvText(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 p-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                  />
                )}
              </div>
            )}

            <div
              ref={messagesContainerRef}
              className="flex-1 p-5 sm:p-6 space-y-5 bg-[#09111F]/75 max-lg:max-h-[58vh] max-lg:overflow-y-auto overscroll-contain"
            >
              {messages.map((m) => {
                const isUser = m.senderRole === "USER";
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                  >
                    {isUser ? (
                      <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs font-bold bg-[#EFF6FF] text-[#09111F]">
                        <User className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className="shrink-0">
                        <KoriPenguinSvg
                          size={38}
                          step={m.id === "initial-welcome" ? 1 : 6}
                          seedKey={m.id}
                        />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-5 space-y-2 relative ${
                        isUser
                          ? "bg-gradient-to-br from-[#5B83F6]/30 via-[#1B4CE2]/26 to-[#0B1736]/80 border border-white/25 text-white rounded-tr-xs"
                          : "bg-white/8 text-white border border-white/14 rounded-tl-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 font-mono text-[10px] pb-1 border-b border-white/12">
                        <span className={`font-black uppercase tracking-wider ${isUser ? "text-[#DBEAFE]" : "text-[#FDE68A]"}`}>
                          {isUser ? (isEn ? "YOU" : "KAMU") : "KORI · NAVIGATOR"}
                        </span>
                        <div className="flex items-center gap-2">
                          {m.metadata?.mode && (
                            <span className="text-[10px] text-white/60">{m.metadata.mode}</span>
                          )}
                          {m.createdAt && <span className="text-white/60">{m.createdAt}</span>}
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => handleCopy(m.id, m.content)}
                              title="Salin jawaban"
                              aria-label="Salin jawaban AI"
                              className="text-white/55 hover:text-white cursor-pointer"
                            >
                              {copiedId === m.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-300" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      <ChatMarkdownText
                        content={m.content}
                        className="text-xs sm:text-sm font-medium text-white/90"
                      />
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="shrink-0">
                    <KoriPenguinSvg size={40} step={7} seedKey="KoriThinking" />
                  </div>
                  <div className="bg-white/8 rounded-2xl p-5 border border-white/14 space-y-1 max-w-sm">
                    <div className="flex items-center gap-2 font-mono text-[10px] text-[#FDE68A] font-bold uppercase">
                      <span className="h-2 w-2 rounded-full bg-[#5B83F6]" />
                      {isEn ? "KORI IS THINKING..." : "KORI SEDANG MENYIAPKAN SARAN..."}
                    </div>
                    <p className="text-xs text-white/70">
                      {isEn
                        ? "Reading your profile, assessments, IDP, and PROVE credentials..."
                        : "Membaca profil, hasil asesmen, IDP, dan Skill Passport PROVE milikmu..."}
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="sticky bottom-0 z-20 rounded-b-[23px] p-4 sm:p-5 border-t border-white/12 bg-[#0D182C] shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2 rounded-2xl border border-white/18 bg-[#09111F]/80 p-2 pl-4 focus-within:border-[#5B83F6] transition-colors"
              >
                <input
                  id="ai-mentor-chat-input"
                  name="message"
                  type="text"
                  aria-label={isEn ? "Chat with Kori" : "Tanyakan ke Kori"}
                  placeholder={
                    isEn
                      ? "Ask Kori anything — career choices, skill gaps, study plan, CV, or interviews..."
                      : "Tanya Kori apa saja — arah karier, skill gap, belajar, CV, atau simulasi wawancara..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus-visible:outline-none font-medium"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="h-10 px-5 rounded-xl bg-[#0640E5] hover:bg-[#1D4ED8] border border-[#93C5FD]/35 text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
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
