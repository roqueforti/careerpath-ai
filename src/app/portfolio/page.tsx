"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileCheck,
  Plus,
  Bot,
  ExternalLink,
  Award,
  CheckCircle2,
  MessageSquare,
  Send,
  X,
  Pencil,
  Trash2,
  UploadCloud,
  Eye,
  Lock,
  Globe,
  Calendar,
  ArrowRight,
  Compass,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import { KoriLoadingView } from "@/components/KoriMascot";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { IllustrationPassportSeal } from "@/components/ui/KutubIllustrations";
import {
  AttachEvidenceModal,
  CompetencyOption,
  EditablePortfolioItem,
  PortfolioItemModal,
} from "@/components/prove/ProveModals";
import PortfolioPreviewModal from "@/components/prove/PortfolioPreviewModal";

interface EvidenceItem {
  id: string;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  evidenceCategory: string;
  hasStoredFile: boolean;
  validationStatus: string;
  reviewFeedback?: string | null;
  competencyName?: string | null;
}

interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: "PROJECT" | "CERTIFICATE" | "EXPERIENCE" | "ORGANIZATION" | "WRITING";
  role?: string | null;
  projectUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  toolsUsed: string[];
  isPublic: boolean;
  createdAt: string;
  competencies: Array<{ id: string; name: string; code: string; tier: string }>;
  evidence: EvidenceItem[];
}

interface PortfolioData {
  portfolioId: string;
  ownerName: string;
  ownerEducationLevel: string;
  ownerSchoolName?: string | null;
  ownerStudyProgram?: string | null;
  ownerTargetCareerTitle?: string | null;
  title: string;
  summary: string;
  isPublic: boolean;
  items: PortfolioItem[];
}

interface SkillPassport {
  claimedCompetencies: Array<{ id: string; name: string; code: string; category: string }>;
  evidenceBackedCompetencies: Array<{
    id: string;
    name: string;
    code: string;
    category: string;
    evidenceTitle: string;
    evidenceUrl?: string;
    hasStoredFile?: boolean;
  }>;
  mentorValidatedCompetencies: Array<{
    id: string;
    name: string;
    code: string;
    category: string;
    validatedAt: string;
    mentorName?: string;
    evidenceTitle?: string;
    evidenceUrl?: string;
  }>;
  developmentHistory: Array<{
    id: string;
    title: string;
    planTitle: string;
    status: string;
    targetDate: string;
    competencyName?: string | null;
  }>;
}

export default function PortfolioPage() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [passport, setPassport] = useState<SkillPassport | null>(null);
  const [competencies, setCompetencies] = useState<CompetencyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Modals
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EditablePortfolioItem | null>(null);
  const [attachTargetItem, setAttachTargetItem] = useState<{ id: string; title: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Portfolio settings edit toggle
  const [editingSettings, setEditingSettings] = useState(false);
  const [passportTab, setPassportTab] = useState<"SKILLS" | "CERTIFICATES" | "PROJECTS">("SKILLS");
  const [settingsTitle, setSettingsTitle] = useState("");
  const [settingsSummary, setSettingsSummary] = useState("");
  const [settingsPublic, setSettingsPublic] = useState(true);

  // Claim skill quick selector
  const [claimCompId, setClaimCompId] = useState("");

  // AI Interview & Review
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewAnswer, setInterviewAnswer] = useState("");
  const [interviewFeedback, setInterviewFeedback] = useState<string | null>(null);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [aiReviewResult, setAiReviewResult] = useState<string | null>(null);
  const [aiReviewLoading, setAiReviewLoading] = useState(false);

  function showToast(msg: string) {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  async function refreshPortfolioData() {
    const [portRes, passRes] = await Promise.all([
      fetch("/api/portfolio"),
      fetch("/api/portfolio/skill-passport"),
    ]);

    if (portRes.ok) {
      const portJson = await portRes.json();
      setPortfolio(portJson.portfolio ?? null);
      setCompetencies(portJson.competenciesCatalog || []);
      if (portJson.portfolio) {
        setSettingsTitle(portJson.portfolio.title || "");
        setSettingsSummary(portJson.portfolio.summary || "");
        setSettingsPublic(Boolean(portJson.portfolio.isPublic));
      }
    }
    if (passRes.ok) {
      const passJson = await passRes.json();
      setPassport(passJson.passport ?? null);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const [portRes, passRes] = await Promise.all([
          fetch("/api/portfolio"),
          fetch("/api/portfolio/skill-passport"),
        ]);
        if (cancelled) return;

        if (portRes.ok) {
          const portJson = await portRes.json();
          setPortfolio(portJson.portfolio ?? null);
          setCompetencies(portJson.competenciesCatalog || []);
          if (portJson.portfolio) {
            setSettingsTitle(portJson.portfolio.title || "");
            setSettingsSummary(portJson.portfolio.summary || "");
            setSettingsPublic(Boolean(portJson.portfolio.isPublic));
          }
        }
        if (passRes.ok) {
          const passJson = await passRes.json();
          setPassport(passJson.passport ?? null);
        }
      } catch (err) {
        console.error("Failed to load portfolio:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/portfolio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: settingsTitle,
        summary: settingsSummary,
        isPublic: settingsPublic,
      }),
    });
    if (res.ok) {
      setEditingSettings(false);
      await refreshPortfolioData();
      showToast(isEn ? "Portfolio profile settings saved." : "Pengaturan portofolio disimpan.");
    }
  }

  async function handleDeleteItem(itemId: string) {
    const res = await fetch(`/api/portfolio/items/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      await refreshPortfolioData();
      showToast(isEn ? "Portfolio item removed." : "Entri portofolio dan dokumen terkait dihapus.");
    }
  }

  async function handleDeleteEvidence(evidenceId: string) {
    const res = await fetch(`/api/portfolio/evidence?id=${encodeURIComponent(evidenceId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshPortfolioData();
      showToast(isEn ? "Evidence removed." : "Dokumen bukti dihapus.");
    }
  }

  async function handleClaimCompetency() {
    if (!claimCompId) return;
    const res = await fetch("/api/portfolio/skill-passport", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ competencyId: claimCompId }),
    });
    if (res.ok) {
      setClaimCompId("");
      await refreshPortfolioData();
      showToast(isEn ? "Competency added to Skill Passport Tier 1." : "Kompetensi ditambahkan ke Paspor Tier 1.");
    }
  }

  async function handleAiReviewPortfolio() {
    setAiReviewLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Berikan review profesional dan objektif terhadap deskripsi proyek portofolio saya: '${
            portfolio?.items[0]?.title || "Proyek Portofolio"
          }' - ${portfolio?.items[0]?.description || "Dokumentasi proyek keterampilan saya"}.`,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setAiReviewResult(json.response);
      }
    } catch (err) {
      console.error("Error AI Review:", err);
    } finally {
      setAiReviewLoading(false);
    }
  }

  async function handleInterviewSubmit() {
    if (!interviewAnswer.trim()) return;
    setInterviewLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Evaluasi jawaban wawancara teks saya untuk profesi target. Jawaban: "${interviewAnswer}"`,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setInterviewFeedback(json.response);
      }
    } catch (err) {
      console.error("Error interview simulation:", err);
    } finally {
      setInterviewLoading(false);
    }
  }

  if (loading) {
    return (
      <KoriLoadingView
        title={isEn ? "Kori is syncing your Skill Passport…" : "Kori sedang menyinkronkan Skill Passport…"}
        subtitle={isEn ? "Loading projects and advisor-verified artifacts." : "Memuat proyek dan bukti karya tervalidasi."}
      />
    );
  }

  const totalCompetencies =
    (passport?.claimedCompetencies.length || 0) +
    (passport?.evidenceBackedCompetencies.length || 0) +
    (passport?.mentorValidatedCompetencies.length || 0);

  return (
    <div className="min-h-screen text-[#172033] font-sans pb-24 lg:pb-16 selection:bg-[#2563EB] selection:text-white">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-5">
        {statusBanner && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#1E40AF] flex items-center justify-between">
            <span>{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner(null)} className="underline text-[#2563EB] cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* Clean Header + Primary Toolbar */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172554]">
              {isEn ? "Skill Passport & Portfolio" : "Skill Passport & Portofolio"}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-snug">
              {isEn
                ? `Structured proficiency ledger, certificates, and project artifacts (${totalCompetencies} credentials · ${portfolio?.items.length || 0} exhibits).`
                : `Kelola kompetensi terverifikasi, sertifikat, dan bukti proyek nyata (${totalCompetencies} kredensial · ${portfolio?.items.length || 0} karya).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isEn ? "Add Evidence" : "Tambah Karya & Bukti"}</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F7] bg-white hover:bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#172554] transition-colors cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{isEn ? "Preview" : "Pratinjau"}</span>
            </button>

            <button
              type="button"
              onClick={handleAiReviewPortfolio}
              disabled={aiReviewLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F7] bg-white hover:bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#172554] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Bot className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{aiReviewLoading ? "Menganalisis..." : "AI Review"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowInterviewModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F7] bg-white hover:bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#172554] transition-colors cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>{isEn ? "Interview Sim" : "Simulasi"}</span>
            </button>
          </div>
        </section>

        {/* Primary 12-Col Skill Passport Workspace Above the Fold */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT (8 cols): Skill Overview Tabs + Quick Claim + Artifacts Preview */}
          <section className="lg:col-span-8 kutub-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF3FC] pb-3.5">
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-1">
                {[
                  { id: "SKILLS" as const, label: isEn ? `Core Skills (${totalCompetencies})` : `Skill Utama (${totalCompetencies})` },
                  { id: "CERTIFICATES" as const, label: isEn ? "Certificates" : "Sertifikat" },
                  { id: "PROJECTS" as const, label: isEn ? "Projects" : "Proyek" },
                ].map((tItem) => (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setPassportTab(tItem.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      passportTab === tItem.id
                        ? "bg-[#2563EB] text-white shadow-2xs"
                        : "text-[#64748B] hover:text-[#172554]"
                    }`}
                  >
                    {tItem.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={claimCompId}
                  onChange={(e) => setClaimCompId(e.target.value)}
                  className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-3 py-1.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none max-w-[200px]"
                >
                  <option value="">{isEn ? "+ Claim Skill…" : "+ Klaim Kompetensi…"}</option>
                  {competencies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleClaimCompetency}
                  disabled={!claimCompId}
                  className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
                >
                  {isEn ? "Add" : "Klaim"}
                </button>
              </div>
            </div>

            {passportTab === "SKILLS" ? (
              (() => {
                const combinedSkills = [
                  ...(passport?.mentorValidatedCompetencies || []).map((c) => ({
                    id: c.id,
                    name: c.name,
                    level: isEn ? "Advanced · Mentor Verified" : "Advanced · Tervalidasi Mentor",
                    tone: "bg-[#CCFBF1] text-[#0D9488]",
                    tierLabel: "TIER 3",
                  })),
                  ...(passport?.evidenceBackedCompetencies || []).map((c) => ({
                    id: c.id,
                    name: c.name,
                    level: isEn ? "Intermediate · Evidence Backed" : "Intermediate · Ada Bukti Karya",
                    tone: "bg-[#DBEAFE] text-[#2563EB]",
                    tierLabel: "TIER 2",
                  })),
                  ...(passport?.claimedCompetencies || []).map((c) => ({
                    id: c.id,
                    name: c.name,
                    level: isEn ? "Foundational · Claimed" : "Dasar · Klaim Awal",
                    tone: "bg-[#F1F5F9] text-[#475569]",
                    tierLabel: "TIER 1",
                  })),
                ];

                if (combinedSkills.length === 0) {
                  return (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <h2 className="text-sm font-bold text-[#172554]">
                            {isEn ? "Select Core Competencies from National Standards" : "Pilih Kompetensi Utama untuk Skill Passport"}
                          </h2>
                          <p className="text-xs text-[#64748B]">
                            {isEn ? "Pick a standard competency below or attach project proof to build Tier 2 & 3 status." : "Pilih kompetensi standar di bawah atau unggah bukti proyek untuk menaikkan status ke Tier 2 & 3."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(null);
                            setItemModalOpen(true);
                          }}
                          className="shrink-0 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          {isEn ? "+ Upload Proof" : "+ Unggah Bukti"}
                        </button>
                      </div>

                      {competencies.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {competencies.slice(0, 6).map((comp) => (
                            <div
                              key={comp.id}
                              className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:border-[#2563EB]/60 p-3.5 flex items-center justify-between gap-3 transition-colors"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="text-xs sm:text-sm font-bold text-[#172554] leading-snug line-clamp-1">
                                  {comp.name}
                                </div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="rounded-md bg-white border border-[#DCE7F7] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#475569]">
                                    {comp.category}
                                  </span>
                                  <span className="text-[11px] font-medium text-[#64748B]">
                                    {isEn ? "Ready to claim" : "Belum diklaim"}
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await fetch("/api/portfolio/skill-passport", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ competencyId: comp.id }),
                                  });
                                  if (res.ok) {
                                    await refreshPortfolioData();
                                    showToast(isEn ? `${comp.name} added to Skill Passport.` : `${comp.name} ditambahkan ke Paspor.`);
                                  }
                                }}
                                className="shrink-0 rounded-xl bg-white border border-[#DCE7F7] hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer transition-colors"
                              >
                                + Klaim
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {combinedSkills.map((skill) => (
                      <a
                        key={skill.id}
                        href="#ledger"
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:border-[#2563EB]/60 px-3.5 py-3 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${skill.tone}`}>
                            <Award className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#172554] truncate">{skill.name}</div>
                            <div className="text-[11px] text-[#64748B] truncate">{skill.level}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-[#DCE7F7] text-[#172554] shrink-0">
                          {skill.tierLabel}
                        </span>
                      </a>
                    ))}
                  </div>
                );
              })()
            ) : (
              (() => {
                const filtered = (portfolio?.items || []).filter((item) =>
                  passportTab === "CERTIFICATES"
                    ? item.category === "CERTIFICATE"
                    : item.category !== "CERTIFICATE"
                );
                if (filtered.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F8FF] p-5 flex items-center justify-between gap-3 text-xs text-[#64748B]">
                      <span>
                        {passportTab === "CERTIFICATES"
                          ? isEn ? "No certificates uploaded yet." : "Belum ada sertifikat yang diunggah."
                          : isEn ? "No projects uploaded yet." : "Belum ada proyek yang diunggah."}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setItemModalOpen(true);
                        }}
                        className="shrink-0 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3.5 py-1.5 font-semibold text-white cursor-pointer"
                      >
                        + Tambah
                      </button>
                    </div>
                  );
                }
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filtered.map((item) => (
                      <a
                        key={item.id}
                        href="#portfolio-items"
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:border-[#2563EB]/60 px-3.5 py-3 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="h-8 w-8 rounded-lg bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                            <FileCheck className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#172554] truncate">{item.title}</div>
                            <div className="text-[11px] text-[#64748B] truncate">
                              {item.category} · {item.evidence.length} {isEn ? "evidence" : "bukti"}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#64748B] shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                );
              })()
            )}
          </section>

          {/* RIGHT (4 cols): Official Skill Passport Identity + Verification Seal */}
          <aside className="lg:col-span-4 kutub-notebook border-l-4 border-l-[#2563EB] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EDF3FC] pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#2563EB]" />
                <span className="font-mono text-xs font-bold tracking-wider text-[#172554]">
                  OFFICIAL PASSPORT
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditingSettings(!editingSettings)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                <SlidersHorizontal className="h-3 w-3" /> {isEn ? "Edit" : "Ubah"}
              </button>
            </div>

            {editingSettings ? (
              <form onSubmit={handleSaveSettings} className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] p-3.5 space-y-2.5 text-xs">
                <input
                  type="text"
                  value={settingsTitle}
                  onChange={(e) => setSettingsTitle(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#DCE7F7] px-3 py-2 text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Judul Portofolio"
                />
                <textarea
                  rows={2}
                  value={settingsSummary}
                  onChange={(e) => setSettingsSummary(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#DCE7F7] px-3 py-2 text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Ringkasan Portofolio"
                />
                <label className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsPublic}
                    onChange={(e) => setSettingsPublic(e.target.checked)}
                  />
                  {isEn ? "Public Preview Enabled" : "Mode Pratinjau Publik"}
                </label>
                <div className="flex gap-2">
                  <button type="submit" className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3.5 py-1.5 font-semibold text-white cursor-pointer">
                    {isEn ? "Save" : "Simpan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSettings(false)}
                    className="rounded-xl border border-[#DCE7F7] bg-white px-3 py-1.5 text-[#475569] cursor-pointer"
                  >
                    {isEn ? "Cancel" : "Batal"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center gap-3.5">
                <div className="w-24 h-20 rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-1.5 shrink-0 flex items-center justify-center">
                  <IllustrationPassportSeal className="w-full h-full" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1 text-[11px] font-mono text-[#64748B]">
                    {portfolio?.isPublic ? <Globe className="h-3 w-3 text-[#0D9488]" /> : <Lock className="h-3 w-3 text-[#D97706]" />}
                    <span>{portfolio?.isPublic ? "PUBLIC" : "PRIVATE"}</span>
                  </div>
                  <p className="text-sm font-bold text-[#172554] truncate">
                    {portfolio?.title || "Portofolio KUTUB"}
                  </p>
                  <p className="text-xs text-[#64748B] line-clamp-2">
                    {portfolio?.summary || "Rekam jejak kompetensi terverifikasi."}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-2.5">
                <span className="font-mono text-[10px] uppercase font-bold text-[#64748B] block">KLAIM</span>
                <p className="text-lg font-extrabold text-[#172554] tabular-nums">
                  {passport?.claimedCompetencies.length || 0}
                </p>
              </div>
              <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-2.5">
                <span className="font-mono text-[10px] uppercase font-bold text-[#2563EB] block">BUKTI</span>
                <p className="text-lg font-extrabold text-[#172554] tabular-nums">
                  {passport?.evidenceBackedCompetencies.length || 0}
                </p>
              </div>
              <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-2.5">
                <span className="font-mono text-[10px] uppercase font-bold text-[#0F766E] block">VALID</span>
                <p className="text-lg font-extrabold text-[#0D9488] tabular-nums">
                  {passport?.mentorValidatedCompetencies.length || 0}
                </p>
              </div>
            </div>

            <Link
              href="/opportunities"
              className="flex items-center justify-between rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:border-[#2563EB] px-3.5 py-2.5 text-xs font-semibold text-[#172554] transition-colors"
            >
              <span>{isEn ? "Match with Career Opportunities" : "Cocokkan ke Peluang Karier"}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
            </Link>
          </aside>
        </div>

        {aiReviewResult && (
          <div className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-2 text-xs font-bold text-[#1E40AF]">
                <Bot className="h-4 w-4 text-[#2563EB]" />
                {isEn ? "AI Mentor Portfolio Review" : "Hasil Evaluasi Kori Terhadap Portofolio"}
              </span>
              <button
                type="button"
                aria-label={isEn ? "Close review banner" : "Tutup banner evaluasi"}
                onClick={() => setAiReviewResult(null)}
                className="text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="text-xs text-[#172033] leading-relaxed whitespace-pre-line">
              {aiReviewResult}
            </div>
          </div>
        )}

        {/* 3. Three-Tier Skill Passport + Development History */}
        <div id="ledger" className="kutub-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EDF3FC] pb-3.5">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2563EB]">
                VERIFIED COMPETENCY LEDGER · PROGRESI 3 TIER
              </span>
              <h2 className="text-lg font-bold tracking-tight text-[#172554]">
                {isEn ? "Multi-Tier Competency Passport" : "Paspor Kompetensi 3-Tier & Riwayat"}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={claimCompId}
                onChange={(e) => setClaimCompId(e.target.value)}
                className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-3.5 py-2 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">{isEn ? "+ Claim Competency" : "+ Klaim Kompetensi"}</option>
                {competencies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleClaimCompetency}
                disabled={!claimCompId}
                className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                {isEn ? "Add" : "Tambah"}
              </button>
            </div>
          </div>

          {/* Progression Legend Banner: Tier 1 -> Tier 2 -> Tier 3 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 flex items-center gap-2.5">
              <span className="h-6 w-6 rounded-full bg-[#CBD5E1] text-[#172554] font-bold flex items-center justify-center shrink-0">1</span>
              <span className="text-[#475569]"><strong className="text-[#172554]">Klaim Mandiri</strong> → Pilih keahlian awal</span>
            </div>
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 flex items-center gap-2.5">
              <span className="h-6 w-6 rounded-full bg-[#2563EB] text-white font-bold flex items-center justify-center shrink-0">2</span>
              <span className="text-[#1E40AF]"><strong className="text-[#172554]">Didukung Bukti</strong> → Unggah proyek/sertifikat</span>
            </div>
            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2.5 flex items-center gap-2.5">
              <span className="h-6 w-6 rounded-full bg-[#0D9488] text-white font-bold flex items-center justify-center shrink-0">3</span>
              <span className="text-[#0F766E]"><strong className="text-[#172554]">Validasi Mentor</strong> → Ditetapkan mentor resmi</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {/* Tier 1 */}
            <div className="rounded-2xl bg-[#F8FAFC] p-5 border border-[#E2E8F0] space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                  <span className="font-mono text-xs font-bold text-[#475569]">TIER 01 // CLAIMED</span>
                  <span className="rounded-full bg-[#E2E8F0] text-[#172554] px-2.5 py-0.5 text-xs font-bold tabular-nums">
                    {passport?.claimedCompetencies.length || 0}
                  </span>
                </div>
                <div className="space-y-2">
                  {passport?.claimedCompetencies.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-white p-3 border border-[#E2E8F0] text-xs space-y-1"
                    >
                      <p className="font-bold text-[#172554]">{c.name}</p>
                      <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                        <span>{c.category} · {c.code}</span>
                        <span className="text-[#2563EB] font-semibold">Perlu bukti →</span>
                      </div>
                    </div>
                  ))}
                  {(!passport?.claimedCompetencies || passport.claimedCompetencies.length === 0) && (
                    <p className="text-xs text-[#64748B] py-2 leading-relaxed">
                      {isEn ? "Claim any competency above to start tracking progression." : "Klaim kompetensi di atas untuk memulai catatan paspor."}
                    </p>
                  )}
                </div>
              </div>
              <span className="text-[11px] text-[#64748B] pt-2 border-t border-[#E2E8F0]">
                {isEn ? "Next step: Attach work artifact" : "Langkah lanjut: Lampirkan karya atau sertifikat"}
              </span>
            </div>

            {/* Tier 2 — Evidence-Backed Prominent Visual State */}
            <div className="rounded-2xl bg-gradient-to-b from-[#EFF6FF] to-white p-5 border-2 border-[#2563EB]/40 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#DBEAFE] pb-2.5">
                  <span className="font-mono text-xs font-bold text-[#2563EB]">
                    TIER 02 // EVIDENCE-BACKED
                  </span>
                  <span className="rounded-full bg-[#2563EB] text-white px-2.5 py-0.5 text-xs font-bold tabular-nums">
                    {passport?.evidenceBackedCompetencies.length || 0}
                  </span>
                </div>
                <div className="space-y-2">
                  {passport?.evidenceBackedCompetencies.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-white p-3.5 border border-[#BFDBFE] shadow-2xs text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[#172554]">{c.name}</p>
                        <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 text-[10px] font-bold text-[#2563EB] shrink-0">
                          BUKTI AKTIF
                        </span>
                      </div>
                      {c.evidenceUrl ? (
                        <a
                          href={c.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[#2563EB] font-semibold hover:underline inline-flex items-center gap-1"
                        >
                          {c.evidenceTitle} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <p className="text-[11px] text-[#2563EB] font-medium">{c.evidenceTitle}</p>
                      )}
                    </div>
                  ))}
                  {(!passport?.evidenceBackedCompetencies || passport.evidenceBackedCompetencies.length === 0) && (
                    <p className="text-xs text-[#1E40AF]/80 py-2 leading-relaxed">
                      {isEn ? "Attach a file or URL to elevate claimed skills to Evidence-Backed." : "Unggah berkas proyek atau sertifikat untuk naik ke Tier 2."}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                className="text-left text-[11px] font-bold text-[#2563EB] hover:underline pt-2 border-t border-[#DBEAFE] cursor-pointer"
              >
                + {isEn ? "Attach evidence now" : "Unggah bukti sekarang →"}
              </button>
            </div>

            {/* Tier 3 — Mentor-Validated */}
            <div className="rounded-2xl bg-gradient-to-b from-[#F0FDFA] to-white p-5 border-2 border-[#0D9488]/40 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#99F6E4] pb-2.5">
                  <span className="font-mono text-xs font-bold text-[#0F766E]">
                    TIER 03 // MENTOR VALIDATED
                  </span>
                  <span className="rounded-full bg-[#0D9488] text-white px-2.5 py-0.5 text-xs font-bold tabular-nums">
                    {passport?.mentorValidatedCompetencies.length || 0}
                  </span>
                </div>
                <div className="space-y-2">
                  {passport?.mentorValidatedCompetencies.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-white p-3.5 border border-[#99F6E4] text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[#172554]">{c.name}</p>
                        <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0" />
                      </div>
                      <p className="text-[11px] text-[#64748B]">
                        Mentor: <span className="text-[#172554] font-semibold">{c.mentorName || "Mentor Terverifikasi"}</span>
                      </p>
                      {c.evidenceUrl && (
                        <a
                          href={c.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[#2563EB] hover:underline inline-flex items-center gap-1"
                        >
                          {c.evidenceTitle || "Dokumen Valid"} <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                  {(!passport?.mentorValidatedCompetencies || passport.mentorValidatedCompetencies.length === 0) && (
                    <p className="text-xs text-[#0F766E]/80 py-2 leading-relaxed">
                      {isEn ? "Completed evidence awaits authorized mentor validation." : "Bukti Tier 2 siap ditinjau oleh Guru BK, Dosen, atau Mentor."}
                    </p>
                  )}
                </div>
              </div>
              <Link href="/mentoring" className="text-[11px] font-bold text-[#0F766E] hover:underline pt-2 border-t border-[#99F6E4]">
                {isEn ? "Request mentor review →" : "Ajukan validasi mentor →"}
              </Link>
            </div>
          </div>

          {passport?.developmentHistory && passport.developmentHistory.length > 0 && (
            <div className="pt-4 border-t border-[#F1F5F9] space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B]">
                {isEn ? "CONNECTED DEVELOP HISTORY (IDP ACTIVITIES)" : "RIWAYAT PENGEMBANGAN TERKAIT (MODUL DEVELOP)"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {passport.developmentHistory.slice(0, 6).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          act.status === "COMPLETED"
                            ? "bg-[#CCFBF1] text-[#0F766E]"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {act.status}
                      </span>
                      <span className="font-mono text-[10px] text-[#64748B]">{act.targetDate}</span>
                    </div>
                    <p className="font-bold text-[#172033] line-clamp-1">{act.title}</p>
                    <p className="text-[10px] text-[#64748B] line-clamp-1">
                      {act.competencyName || act.planTitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4. Portfolio Items & Evidence Gallery */}
        <div id="portfolio-items" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCE7F7] pb-3.5">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2563EB]">
                CURATED EXHIBITION · PROJECTS &amp; CERTIFICATIONS
              </span>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#172554] mt-0.5">
                {isEn
                  ? `Portfolio Exhibits & Verified Evidence (${portfolio?.items.length || 0})`
                  : `Galeri Karya & Sertifikasi (${portfolio?.items.length || 0})`}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white px-4 py-2 text-xs font-semibold self-start transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> {isEn ? "New Entry" : "Tambah Entri Baru"}
            </button>
          </div>

          {portfolio?.items && portfolio.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {portfolio.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="kutub-card p-5 hover:border-[#2563EB] transition-colors flex flex-col justify-between h-full space-y-4"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">
                        EXHIBIT // {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                          {item.category}
                        </span>
                        <span className="rounded-full border border-[#E2E8F0] px-2 py-0.5 text-[10px] font-mono text-[#64748B]">
                          {item.isPublic ? "PUBLIC" : "PRIVATE"}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold tracking-tight text-[#172033] leading-snug">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {item.role && <span className="font-semibold text-[#2563EB]">{item.role}</span>}
                      {(item.startDate || item.endDate) && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#64748B]">
                          <Calendar className="h-3 w-3" />
                          {item.startDate || "?"} - {item.endDate || "Now"}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#475569] leading-relaxed">
                      {item.description}
                    </p>

                    {item.competencies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.competencies.map((c) => (
                          <span
                            key={c.id}
                            className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[10px] font-bold text-[#0F766E]"
                          >
                            ✓ {c.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.toolsUsed.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {item.toolsUsed.map((tool) => (
                          <span
                            key={tool}
                            className="font-mono text-[10px] font-semibold text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-full"
                          >
                            #{tool}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
                          {isEn ? `SUPPORTING EVIDENCE (${item.evidence.length})` : `DOKUMEN BUKTI (${item.evidence.length})`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachTargetItem({ id: item.id, title: item.title })}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          <UploadCloud className="h-3 w-3" /> {isEn ? "Upload Evidence" : "Unggah Bukti"}
                        </button>
                      </div>

                      {item.evidence.length === 0 ? (
                        <p className="text-[11px] text-[#94A3B8] italic">
                          {isEn
                            ? "No file or URL evidence uploaded yet."
                            : "Belum ada file sertifikat atau dokumen bukti terlampir."}
                        </p>
                      ) : (
                        item.evidence.map((ev) => (
                          <div key={ev.id} className="rounded-xl bg-white border border-[#E2E8F0] p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <a
                                href={ev.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-[#172033] hover:text-[#2563EB] inline-flex items-center gap-1 truncate"
                              >
                                {ev.hasStoredFile && <Lock className="h-3 w-3 text-[#0D9488] shrink-0" />}
                                <span className="truncate">{ev.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-mono text-[9px] text-[#64748B]">{ev.evidenceCategory}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                    ev.validationStatus === "VALIDATED"
                                      ? "bg-[#CCFBF1] text-[#0F766E]"
                                      : ev.validationStatus === "REJECTED"
                                        ? "bg-[#FEE2E2] text-[#DC2626]"
                                        : "bg-[#FEF3C7] text-[#D97706]"
                                  }`}
                                >
                                  {ev.validationStatus}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvidence(ev.id)}
                                  className="text-[#64748B] hover:text-[#DC2626] p-0.5 cursor-pointer"
                                  title={isEn ? "Delete evidence" : "Hapus bukti"}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                            {ev.competencyName && (
                              <p className="text-[10px] font-semibold text-[#0D9488]">
                                Competency: {ev.competencyName}
                              </p>
                            )}
                            {ev.reviewFeedback && (
                              <p className="text-[11px] text-[#64748B] italic leading-relaxed">
                                Mentor: &ldquo;{ev.reviewFeedback}&rdquo;
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                    {item.projectUrl ? (
                      <a
                        href={item.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
                      >
                        {isEn ? "Open Project URL" : "Buka Tautan Karya"} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-[#94A3B8] font-mono">
                        {isEn ? "Stored in PROVE" : "Tersimpan di PROVE"}
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setItemModalOpen(true);
                        }}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-bold text-[#172033] hover:bg-[#EFF6FF] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" /> {isEn ? "Edit" : "Ubah"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="rounded-xl border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                        title={isEn ? "Delete entry" : "Hapus entri"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="kutub-card p-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                    <FileCheck className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-[#172554]">
                      {isEn ? "Add Project Artifact" : "Unggah Karya Proyek"}
                    </h3>
                    <p className="text-xs text-[#64748B] leading-snug">
                      {isEn
                        ? "Document apps, design mockups, or research with source URLs or attachments."
                        : "Dokumentasikan proyek aplikasi, riset, atau prototipe lengkap dengan lampiran bukti."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setItemModalOpen(true);
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" /> {isEn ? "Add Project" : "Tambah Proyek"}
                </button>
              </div>

              <div className="kutub-card p-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] text-[#0D9488] flex items-center justify-center shrink-0">
                    <Award className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-[#172554]">
                      {isEn ? "Add Certification" : "Tambahkan Sertifikat"}
                    </h3>
                    <p className="text-xs text-[#64748B] leading-snug">
                      {isEn
                        ? "Attach training certificates or competition awards to reach Tier 2 Evidence."
                        : "Unggah sertifikat pelatihan atau prestasi untuk menaikkan status ke Tier 2 Bukti."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setItemModalOpen(true);
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#172554] cursor-pointer transition-colors"
                >
                  <Plus className="h-3.5 w-3.5 text-[#2563EB]" /> {isEn ? "Add Cert" : "Tambah Sertifikat"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Portfolio Item Modal */}
      {itemModalOpen && (
        <PortfolioItemModal
          key={editingItem?.id || "new"}
          editItem={editingItem}
          competencies={competencies}
          isEn={isEn}
          onClose={() => {
            setItemModalOpen(false);
            setEditingItem(null);
          }}
          onSaved={async () => {
            await refreshPortfolioData();
            showToast(
              editingItem
                ? isEn ? "Portfolio entry updated." : "Entri portofolio diperbarui."
                : isEn ? "Portfolio entry & evidence saved!" : "Entri portofolio dan bukti tersimpan!"
            );
          }}
        />
      )}

      {/* Attach Additional Evidence Modal */}
      {attachTargetItem && (
        <AttachEvidenceModal
          key={attachTargetItem.id}
          portfolioItem={attachTargetItem}
          competencies={competencies}
          isEn={isEn}
          onClose={() => setAttachTargetItem(null)}
          onUploaded={async () => {
            await refreshPortfolioData();
            showToast(isEn ? "Supporting evidence uploaded securely!" : "Bukti dokumen berhasil diunggah ke penyimpanan aman!");
          }}
        />
      )}

      {/* Portfolio Preview Modal */}
      <PortfolioPreviewModal
        open={previewOpen}
        portfolio={portfolio}
        passport={passport}
        isEn={isEn}
        onClose={() => setPreviewOpen(false)}
      />

      {showInterviewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172554]/35 backdrop-blur-xs font-sans"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "AI Interview Practice" : "Simulasi Pertanyaan Wawancara AI"}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-2xl text-[#172033] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#2563EB]" />
                <h3 className="text-base font-bold text-[#172033]">
                  {isEn ? "AI Interview Practice" : "Simulasi Pertanyaan Wawancara AI"}
                </h3>
              </div>
              <button
                type="button"
                aria-label={isEn ? "Close modal" : "Tutup modal"}
                onClick={() => setShowInterviewModal(false)}
                className="text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] p-4 border border-[#E2E8F0] text-xs">
              <p className="font-bold text-[#172033] mb-1">Pertanyaan Simulasi:</p>
              <p className="text-[#475569] italic">
                &ldquo;Ceritakan salah satu tantangan teknis terbesar yang Anda hadapi saat mengerjakan proyek portofolio Anda, dan bagaimana Anda mengatasinya?&rdquo;
              </p>
            </div>

            <textarea
              rows={4}
              placeholder="Tuliskan jawaban Anda secara lugas dan terstruktur..."
              value={interviewAnswer}
              onChange={(e) => setInterviewAnswer(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />

            {interviewFeedback && (
              <div className="rounded-xl border border-[#99F6E4] bg-[#CCFBF1]/45 p-4 text-xs text-[#0F766E] leading-relaxed whitespace-pre-line">
                <p className="font-bold text-[#0F766E] mb-1">Evaluasi Kori:</p>
                {interviewFeedback}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowInterviewModal(false)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                {isEn ? "Close" : "Tutup"}
              </button>
              <button
                type="button"
                onClick={handleInterviewSubmit}
                disabled={interviewLoading || !interviewAnswer.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-6 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {interviewLoading ? "Mengevaluasi..." : "Kirim Jawaban"}
                <Send className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
