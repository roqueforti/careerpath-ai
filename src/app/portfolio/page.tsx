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
} from "lucide-react";
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";
import { useLanguage } from "@/lib/i18n/LanguageContext";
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans pb-24 lg:pb-16 selection:bg-[#2563EB] selection:text-white">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
        {statusBanner && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#1E40AF] flex items-center justify-between">
            <span>{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner(null)} className="underline text-[#2563EB] cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* Top Hero & Skill Passport Summary */}
        <div className="rounded-3xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F8FAFC] p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] bg-white px-3 py-1 rounded-full border border-[#DBEAFE]">
                    04 PROVE · SKILL PASSPORT &amp; PORTFOLIO
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    {totalCompetencies} {isEn ? "Credentials" : "Kredensial"} · {portfolio?.items.length || 0} {isEn ? "Entries" : "Karya"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172554]">
                  {isEn ? "Digital Skill Passport & Portfolio" : "Skill Passport & Portofolio Karya"}
                </h1>

                <p className="text-xs sm:text-sm text-[#475569] max-w-xl leading-relaxed">
                  {isEn
                    ? "Document skills, certifications, and projects backed by secure uploads, earn mentor validation, and unlock verified career matches."
                    : "Kumpulkan bukti keterampilan, proyek terapan, dan sertifikat kompetensi yang siap ditinjau mentor untuk membuka peluang kerja maupun beasiswa."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setItemModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isEn ? "Add Entry & Evidence" : "Tambah Karya & Bukti"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#172033] transition-colors cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>{isEn ? "Preview Portfolio" : "Pratinjau Portofolio"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAiReviewPortfolio}
                  disabled={aiReviewLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#172033] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Bot className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>{aiReviewLoading ? "Menganalisis..." : "AI Review"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowInterviewModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#172033] transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>{isEn ? "Interview Sim" : "Simulasi Wawancara"}</span>
                </button>

                <Link
                  href="/opportunities"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline px-2 py-2"
                >
                  <Compass className="h-3.5 w-3.5" /> Peluang Karier <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Passport Card */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs p-6 h-full flex flex-col justify-between space-y-5 relative overflow-hidden">
                <div>
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3.5">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-[#2563EB]" />
                      <span className="font-mono text-xs font-bold tracking-wider text-[#172554]">
                        OFFICIAL SKILL PASSPORT
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingSettings(!editingSettings)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] hover:text-[#2563EB] cursor-pointer"
                    >
                      <SlidersHorizontal className="h-3 w-3" /> {isEn ? "Edit" : "Ubah"}
                    </button>
                  </div>

                  {editingSettings ? (
                    <form onSubmit={handleSaveSettings} className="mt-4 space-y-2.5 text-xs">
                      <input
                        type="text"
                        value={settingsTitle}
                        onChange={(e) => setSettingsTitle(e.target.value)}
                        className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                        placeholder="Judul Portofolio"
                      />
                      <textarea
                        rows={2}
                        value={settingsSummary}
                        onChange={(e) => setSettingsSummary(e.target.value)}
                        className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                        placeholder="Ringkasan Portofolio"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-[#475569] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settingsPublic}
                          onChange={(e) => setSettingsPublic(e.target.checked)}
                        />
                        {isEn ? "Public Preview Enabled" : "Aktifkan Mode Pratinjau Publik"}
                      </label>
                      <div className="flex gap-2">
                        <button type="submit" className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-1.5 font-semibold text-white cursor-pointer">
                          {isEn ? "Save" : "Simpan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSettings(false)}
                          className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          {isEn ? "Cancel" : "Batal"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B]">
                        <span>PASSPORT HOLDER</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {portfolio?.isPublic ? (
                            <Globe className="h-3 w-3 text-[#0D9488]" />
                          ) : (
                            <Lock className="h-3 w-3 text-[#D97706]" />
                          )}
                          {portfolio?.isPublic ? "PUBLIC" : "PRIVATE"}
                        </span>
                      </div>
                      <p className="text-lg sm:text-xl font-bold text-[#172033] tracking-tight">
                        {portfolio?.title || "Portofolio KUTUB"}
                      </p>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {portfolio?.summary ||
                          "Rekam jejak kompetensi terverifikasi untuk peluang magang, beasiswa, dan rekrutmen."}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5 border-t border-[#F1F5F9] pt-4 text-center">
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                    <span className="font-mono text-[9px] uppercase font-bold text-[#64748B] block">
                      TIER 1 (KLAIM)
                    </span>
                    <p className="text-xl font-extrabold text-[#172033] mt-0.5">
                      {passport?.claimedCompetencies.length || 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-2.5">
                    <span className="font-mono text-[9px] uppercase font-bold text-[#2563EB] block">
                      TIER 2 (BUKTI)
                    </span>
                    <p className="text-xl font-extrabold text-[#172554] mt-0.5">
                      {passport?.evidenceBackedCompetencies.length || 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#CCFBF1]/50 border border-[#99F6E4] p-2.5">
                    <span className="font-mono text-[9px] uppercase font-bold text-[#0F766E] block">
                      TIER 3 (MENTOR)
                    </span>
                    <p className="text-xl font-extrabold text-[#0D9488] mt-0.5">
                      {passport?.mentorValidatedCompetencies.length || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <KoriCompanionBanner
          badge="Kori · PROVE"
          step={5}
          message={
            isEn
              ? "Attach project artifacts or certificates here so mentors can verify them and raise your Skill Passport readiness."
              : "Unggah proyek maupun sertifikat di sini agar mentor dapat memvalidasinya dan menaikkan skor Skill Passport-mu."
          }
        />

        {aiReviewResult && (
          <div className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] p-6">
            <div className="flex items-center justify-between mb-3">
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
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#2563EB]">
                SKILL PASSPORT // VERIFIED COMPETENCY LEDGER
              </span>
              <h2 className="text-xl font-bold tracking-tight text-[#172033] mt-0.5">
                {isEn ? "Multi-Tier Competency Passport" : "Paspor Kompetensi 3-Tier & Riwayat"}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={claimCompId}
                onChange={(e) => setClaimCompId(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {/* Tier 1 */}
            <div className="rounded-2xl bg-[#F8FAFC] p-5 border border-[#E2E8F0] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#64748B]">TIER 01 // CLAIMED</span>
                <span className="rounded-full bg-[#E2E8F0] text-[#172033] px-2.5 py-0.5 text-xs font-bold">
                  {passport?.claimedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.claimedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white p-3 border border-[#E2E8F0] text-xs"
                  >
                    <p className="font-bold text-[#172033]">{c.name}</p>
                    <p className="text-[10px] text-[#64748B]">{c.category} · {c.code}</p>
                  </div>
                ))}
                {(!passport?.claimedCompetencies || passport.claimedCompetencies.length === 0) && (
                  <p className="text-xs text-[#94A3B8] italic py-2">
                    {isEn ? "No unverified claims." : "Belum ada klaim tanpa bukti."}
                  </p>
                )}
              </div>
            </div>

            {/* Tier 2 */}
            <div className="rounded-2xl bg-[#EFF6FF]/60 p-5 border border-[#DBEAFE] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#2563EB]">
                  TIER 02 // EVIDENCE-BACKED
                </span>
                <span className="rounded-full bg-[#2563EB] text-white px-2.5 py-0.5 text-xs font-bold">
                  {passport?.evidenceBackedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.evidenceBackedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white p-3 border border-[#DBEAFE] text-xs space-y-1"
                  >
                    <p className="font-bold text-[#172033]">{c.name}</p>
                    {c.evidenceUrl ? (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-[#2563EB] font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        {c.evidenceTitle} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <p className="text-[10px] text-[#2563EB] font-medium">{c.evidenceTitle}</p>
                    )}
                  </div>
                ))}
                {(!passport?.evidenceBackedCompetencies || passport.evidenceBackedCompetencies.length === 0) && (
                  <p className="text-xs text-[#64748B] italic py-2">
                    {isEn ? "Upload evidence to unlock Tier 2." : "Unggah berkas/tautan untuk naik ke Tier 2."}
                  </p>
                )}
              </div>
            </div>

            {/* Tier 3 */}
            <div className="rounded-2xl bg-[#CCFBF1]/35 p-5 border border-[#99F6E4] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0F766E]">
                  TIER 03 // MENTOR VALIDATED
                </span>
                <span className="rounded-full bg-[#0D9488] text-white px-2.5 py-0.5 text-xs font-bold">
                  {passport?.mentorValidatedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.mentorValidatedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white p-3 border border-[#99F6E4] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-[#172033]">{c.name}</p>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488] shrink-0" />
                    </div>
                    <p className="text-[10px] text-[#64748B]">
                      Mentor: <span className="text-[#172033] font-semibold">{c.mentorName || "Mentor Terverifikasi"}</span>
                    </p>
                    {c.evidenceUrl && (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-[#2563EB] hover:underline inline-flex items-center gap-1"
                      >
                        {c.evidenceTitle || "Dokumen Valid"} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                ))}
                {(!passport?.mentorValidatedCompetencies || passport.mentorValidatedCompetencies.length === 0) && (
                  <p className="text-xs text-[#64748B] italic py-2">
                    {isEn ? "Awaiting mentor review." : "Menunggu validasi dari mentor pembimbing."}
                  </p>
                )}
              </div>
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
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#2563EB]">
                CURATED EXHIBITION // PROOF GALLERY
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#172033] mt-0.5">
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white px-4 py-2.5 text-xs font-semibold self-start transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> {isEn ? "New Entry" : "Tambah Entri Baru"}
            </button>
          </div>

          {portfolio?.items && portfolio.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portfolio.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs hover:border-[#2563EB] transition-colors flex flex-col justify-between space-y-5"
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
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-12 text-center space-y-3">
              <FileCheck className="h-10 w-10 text-[#94A3B8] mx-auto" />
              <p className="text-sm font-bold text-[#172033]">
                {isEn ? "No portfolio exhibits yet" : "Belum ada karya atau artefak portofolio"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> {isEn ? "Create First Entry" : "Unggah Karya Pertamamu"}
              </button>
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
