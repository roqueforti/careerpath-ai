"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileCheck,
  Plus,
  Sparkles,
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
      <div className="mx-auto max-w-7xl px-4 py-24 text-center font-sans">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E4E7EC] border-t-[#0F7680] mx-auto mb-4" />
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          {isEn ? "Synchronizing Portfolio & Skill Passport..." : "Sinkronisasi Bukti Karya & Paspor Kompetensi..."}
        </p>
      </div>
    );
  }

  const totalCompetencies =
    (passport?.claimedCompetencies.length || 0) +
    (passport?.evidenceBackedCompetencies.length || 0) +
    (passport?.mentorValidatedCompetencies.length || 0);

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#09090b] text-[#24262D] dark:text-[#fafafa] font-sans pb-16 selection:bg-[#0F7680] selection:text-white">
      {/* 1. Telemetry Status Strip */}
      <div className="w-full bg-[#0A2540] text-white border-b border-[#163554] px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex items-center gap-6 whitespace-nowrap text-[11px] font-mono tracking-wider">
          <span className="inline-flex items-center gap-1.5 text-[#5EEAD4] font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20A4B0] animate-pulse" />
            MODUL PROVE // VERIFIED PORTFOLIO
          </span>
          <span>CREDENTIALS: {totalCompetencies}</span>
          <span>MENTOR VALIDATED: {passport?.mentorValidatedCompetencies.length || 0}</span>
          <span>EXHIBITS: {portfolio?.items.length || 0}</span>
          <span>
            ACCESS: {portfolio?.isPublic ? "PUBLIC PREVIEW READY" : "PRIVATE STORAGE ONLY"}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-10">
        {statusBanner && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs font-semibold text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 flex items-center justify-between">
            <span>{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner(null)} className="underline cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* 2. Editorial Split Masthead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F7680] bg-[#E0EEFA] dark:bg-[#0F7680]/20 dark:text-[#5EEAD4] px-2.5 py-1 rounded-full border border-[#B0D8F9] dark:border-[#0F7680]/40">
                  MODUL PROVE // DIGITAL PORTFOLIO & PASSPORT
                </span>
                <span className="text-xs font-semibold text-stone-500">
                  {isEn ? "Secure Evidence & Competency Credentials" : "Kredensial & Bukti Karya Terverifikasi"}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-stone-950 dark:text-white leading-[0.98]">
                PROVE YOUR <br />
                <span className="text-[#0F7680]">CRAFT.</span>
              </h1>

              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl leading-relaxed">
                {isEn
                  ? "Document projects, certificates, and experiences backed by secure file uploads, link verified competencies to your Skill Passport, and unlock opportunities in MATCH."
                  : "Dokumentasikan proyek, sertifikat, dan pengalaman dengan unggahan berkas aman tervalidasi MIME/ukuran, hubungkan ke Paspor Kompetensi, dan buka peluang di MATCH."}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F7680] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0A5A62] transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isEn ? "Add Entry & Evidence" : "Tambah Karya & Bukti"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white px-5 py-2.5 text-xs font-bold text-stone-900 hover:border-stone-950 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[#0F7680]" />
                <span>{isEn ? "Preview Portfolio" : "Pratinjau Portofolio"}</span>
              </button>

              <button
                type="button"
                onClick={handleAiReviewPortfolio}
                disabled={aiReviewLoading}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white px-4 py-2.5 text-xs font-bold text-stone-900 hover:border-stone-950 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0F7680]" />
                <span>{aiReviewLoading ? "Menganalisis..." : "AI Review"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowInterviewModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white px-4 py-2.5 text-xs font-bold text-stone-900 hover:border-stone-950 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5 text-stone-500" />
                <span>{isEn ? "Interview Sim" : "Simulasi Wawancara"}</span>
              </button>

              <Link
                href="/opportunities"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7680] hover:underline px-2 py-2"
              >
                <Compass className="h-3.5 w-3.5" /> MATCH Opportunities <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Official Passbook Card */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-[24px] border border-[#163554] bg-[#0A2540] text-white p-6 sm:p-7 h-full flex flex-col justify-between space-y-6 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                <Award className="h-48 w-48 text-white" />
              </div>

              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#20A4B0] animate-pulse" />
                    <span className="font-mono text-xs font-bold tracking-widest text-stone-300">
                      OFFICIAL SKILL PASSPORT
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingSettings(!editingSettings)}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-stone-300 hover:text-white cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3 w-3" /> {isEn ? "Edit" : "Ubah"}
                  </button>
                </div>

                {editingSettings ? (
                  <form onSubmit={handleSaveSettings} className="mt-4 space-y-2.5 text-xs relative z-10">
                    <input
                      type="text"
                      value={settingsTitle}
                      onChange={(e) => setSettingsTitle(e.target.value)}
                      className="w-full rounded-xl bg-stone-900 border border-stone-700 px-3 py-2 text-white"
                      placeholder="Judul Portofolio"
                    />
                    <textarea
                      rows={2}
                      value={settingsSummary}
                      onChange={(e) => setSettingsSummary(e.target.value)}
                      className="w-full rounded-xl bg-stone-900 border border-stone-700 px-3 py-2 text-white"
                      placeholder="Ringkasan Portofolio"
                    />
                    <label className="flex items-center gap-2 text-[11px] text-stone-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsPublic}
                        onChange={(e) => setSettingsPublic(e.target.checked)}
                      />
                      {isEn ? "Public Preview Enabled" : "Aktifkan Mode Pratinjau Publik"}
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" className="rounded-full bg-[#0F7680] px-4 py-1.5 font-bold text-white cursor-pointer">
                        {isEn ? "Save" : "Simpan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSettings(false)}
                        className="rounded-full border border-stone-700 px-3 py-1.5 text-stone-300 cursor-pointer"
                      >
                        {isEn ? "Cancel" : "Batal"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
                      <span>PASSPORT HOLDER</span>
                      <span className="inline-flex items-center gap-1">
                        {portfolio?.isPublic ? (
                          <Globe className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Lock className="h-3 w-3 text-amber-400" />
                        )}
                        {portfolio?.isPublic ? "PUBLIC" : "PRIVATE"}
                      </span>
                    </div>
                    <p className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {portfolio?.title || "CareerPath Portfolio"}
                    </p>
                    <p className="text-xs text-stone-400 leading-relaxed pt-1">
                      {portfolio?.summary ||
                        "Rekam jejak kompetensi terverifikasi untuk peluang magang, beasiswa, dan rekrutmen."}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-stone-800 pt-5">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-stone-400">
                    TIER 1 (KLAIM)
                  </span>
                  <p className="text-2xl font-black text-white mt-0.5">
                    {passport?.claimedCompetencies.length || 0}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-stone-400">
                    TIER 2 (BUKTI)
                  </span>
                  <p className="text-2xl font-black text-white mt-0.5">
                    {passport?.evidenceBackedCompetencies.length || 0}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#5EEAD4]">
                    TIER 3 (MENTOR)
                  </span>
                  <p className="text-2xl font-black text-[#5EEAD4] mt-0.5">
                    {passport?.mentorValidatedCompetencies.length || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Review Banner */}
        {aiReviewResult && (
          <div className="rounded-[24px] border border-[#B0D8F9] bg-[#E0EEFA] p-6 sm:p-7 dark:border-[#0F7680]/40 dark:bg-[#0F7680]/20">
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-2 text-xs font-bold text-[#0A2540] dark:text-[#5EEAD4]">
                <Sparkles className="h-4 w-4 text-[#0F7680]" />
                {isEn ? "AI Mentor Portfolio Review" : "Hasil Evaluasi AI Mentor Terhadap Portofolio"}
              </span>
              <button
                type="button"
                onClick={() => setAiReviewResult(null)}
                className="text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="text-xs text-[#2C313A] dark:text-stone-200 leading-relaxed whitespace-pre-line">
              {aiReviewResult}
            </div>
          </div>
        )}

        {/* 3. Three-Tier Skill Passport + Development History */}
        <div className="rounded-[32px] border border-stone-200/90 bg-white p-7 sm:p-9 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-5 dark:border-stone-800">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#0F7680]">
                SKILL PASSPORT // VERIFIED COMPETENCY LEDGER
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white mt-1">
                {isEn ? "Multi-Tier Competency Passport" : "Paspor Kompetensi & Riwayat Pengembangan"}
              </h2>
            </div>

            {/* Quick Claim Tier 1 Competency */}
            <div className="flex items-center gap-2">
              <select
                value={claimCompId}
                onChange={(e) => setClaimCompId(e.target.value)}
                className="rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs dark:border-stone-700 dark:bg-stone-800"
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
                className="rounded-full bg-[#0A2540] px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40 cursor-pointer dark:bg-white dark:text-[#0A2540]"
              >
                {isEn ? "Add" : "Tambah"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Tier 1 */}
            <div className="rounded-2xl bg-stone-50/80 dark:bg-stone-950/60 p-5 border border-stone-200/80 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-stone-500">TIER 01 // CLAIMED</span>
                <span className="rounded-full bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-200 px-2 py-0.5 text-xs font-black">
                  {passport?.claimedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.claimedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white dark:bg-stone-900 p-2.5 border border-stone-200/80 dark:border-stone-800 text-xs"
                  >
                    <p className="font-bold text-stone-950 dark:text-white">{c.name}</p>
                    <p className="text-[10px] text-stone-400">{c.category} · {c.code}</p>
                  </div>
                ))}
                {(!passport?.claimedCompetencies || passport.claimedCompetencies.length === 0) && (
                  <p className="text-xs text-stone-400 italic py-2">
                    {isEn ? "No unverified claims." : "Belum ada klaim tanpa bukti."}
                  </p>
                )}
              </div>
            </div>

            {/* Tier 2 */}
            <div className="rounded-2xl bg-stone-50/80 dark:bg-stone-950/60 p-5 border border-stone-200/80 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-stone-800 dark:text-stone-200">
                  TIER 02 // EVIDENCE-BACKED
                </span>
                <span className="rounded-full bg-[#0A2540] text-white dark:bg-white dark:text-[#0A2540] px-2 py-0.5 text-xs font-black">
                  {passport?.evidenceBackedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.evidenceBackedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white dark:bg-stone-900 p-2.5 border border-stone-200/80 dark:border-stone-800 text-xs space-y-1"
                  >
                    <p className="font-bold text-stone-950 dark:text-white">{c.name}</p>
                    {c.evidenceUrl ? (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-[#0F7680] font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        {c.evidenceTitle} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <p className="text-[10px] text-[#0F7680] font-medium">{c.evidenceTitle}</p>
                    )}
                  </div>
                ))}
                {(!passport?.evidenceBackedCompetencies || passport.evidenceBackedCompetencies.length === 0) && (
                  <p className="text-xs text-stone-400 italic py-2">
                    {isEn ? "Upload evidence to unlock Tier 2." : "Unggah berkas/tautan untuk naik ke Tier 2."}
                  </p>
                )}
              </div>
            </div>

            {/* Tier 3 */}
            <div className="rounded-2xl bg-[#DEF3F5]/60 dark:bg-[#0F7680]/20 p-5 border border-[#B8E3E7] dark:border-[#0F7680]/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0F7680] dark:text-[#5EEAD4]">
                  TIER 03 // MENTOR VALIDATED
                </span>
                <span className="rounded-full bg-[#0F7680] text-white px-2 py-0.5 text-xs font-black">
                  {passport?.mentorValidatedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.mentorValidatedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white dark:bg-stone-900 p-2.5 border border-stone-200/80 dark:border-stone-800 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-stone-950 dark:text-white">{c.name}</p>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-[10px] text-stone-400">
                      Mentor: <span className="text-stone-800 dark:text-stone-200 font-semibold">{c.mentorName || "Mentor Terverifikasi"}</span>
                    </p>
                    {c.evidenceUrl && (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-[#0F7680] hover:underline inline-flex items-center gap-1"
                      >
                        {c.evidenceTitle || "Dokumen Valid"} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                ))}
                {(!passport?.mentorValidatedCompetencies || passport.mentorValidatedCompetencies.length === 0) && (
                  <p className="text-xs text-stone-400 italic py-2">
                    {isEn ? "Awaiting mentor review." : "Menunggu validasi dari mentor pembimbing."}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Integrated Development History inside Skill Passport */}
          {passport?.developmentHistory && passport.developmentHistory.length > 0 && (
            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                {isEn ? "CONNECTED DEVELOP HISTORY (IDP ACTIVITIES)" : "RIWAYAT PENGEMBANGAN TERKAIT (MODUL DEVELOP)"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {passport.developmentHistory.slice(0, 6).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 text-xs dark:border-stone-800 dark:bg-stone-950/60 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          act.status === "COMPLETED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {act.status}
                      </span>
                      <span className="font-mono text-[10px] text-stone-400">{act.targetDate}</span>
                    </div>
                    <p className="font-bold text-stone-900 dark:text-white line-clamp-1">{act.title}</p>
                    <p className="text-[10px] text-stone-500 line-clamp-1">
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/90 pb-5 dark:border-stone-800">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#0F7680]">
                CURATED EXHIBITION // PROOF GALLERY
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white mt-1">
                {isEn
                  ? `Portfolio Exhibits & Verified Evidence (${portfolio?.items.length || 0})`
                  : `Galeri Karya & Artefak Portofolio (${portfolio?.items.length || 0})`}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#0A2540] hover:bg-[#133554] text-white px-4 py-2 text-xs font-bold self-start transition-all cursor-pointer dark:bg-white dark:text-[#0A2540]"
            >
              <Plus className="h-3.5 w-3.5" /> {isEn ? "New Entry" : "Tambah Entri Baru"}
            </button>
          </div>

          {portfolio?.items && portfolio.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portfolio.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-[32px] border border-stone-200/90 bg-white p-7 sm:p-8 shadow-xs hover:border-stone-900 transition-all dark:border-stone-800 dark:bg-stone-900 flex flex-col justify-between space-y-5 group"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-black text-stone-400 group-hover:text-[#0F7680] transition-colors">
                        EXHIBIT // {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[10px] font-bold text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
                          {item.category}
                        </span>
                        <span className="rounded-full border border-stone-200 px-2 py-0.5 text-[10px] font-mono text-stone-500 dark:border-stone-700">
                          {item.isPublic ? "PUBLIC" : "PRIVATE"}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-xl font-black tracking-tight text-stone-950 dark:text-white leading-tight">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {item.role && <span className="font-semibold text-[#0F7680]">{item.role}</span>}
                      {(item.startDate || item.endDate) && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-stone-400">
                          <Calendar className="h-3 w-3" />
                          {item.startDate || "?"} - {item.endDate || "Now"}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {item.description}
                    </p>

                    {item.competencies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.competencies.map((c) => (
                          <span
                            key={c.id}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200"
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
                            className="font-mono text-[10px] font-semibold text-stone-600 bg-stone-100 dark:bg-stone-800 dark:text-stone-300 px-2 py-0.5 rounded-full"
                          >
                            #{tool}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Attached Evidence Files List */}
                    <div className="rounded-2xl border border-stone-100 bg-stone-50/80 p-3.5 text-xs dark:border-stone-800 dark:bg-stone-950/50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase text-stone-400">
                          {isEn ? `SUPPORTING EVIDENCE (${item.evidence.length})` : `DOKUMEN BUKTI (${item.evidence.length})`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachTargetItem({ id: item.id, title: item.title })}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F7680] hover:underline cursor-pointer"
                        >
                          <UploadCloud className="h-3 w-3" /> {isEn ? "Upload Evidence" : "Unggah Bukti"}
                        </button>
                      </div>

                      {item.evidence.length === 0 ? (
                        <p className="text-[11px] text-stone-400 italic">
                          {isEn
                            ? "No file or URL evidence uploaded yet."
                            : "Belum ada file sertifikat atau dokumen bukti terlampir."}
                        </p>
                      ) : (
                        item.evidence.map((ev) => (
                          <div key={ev.id} className="rounded-xl bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <a
                                href={ev.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-stone-900 dark:text-stone-100 hover:text-[#0F7680] inline-flex items-center gap-1 truncate"
                              >
                                {ev.hasStoredFile && <Lock className="h-3 w-3 text-emerald-600 shrink-0" />}
                                <span className="truncate">{ev.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-mono text-[9px] text-stone-400">{ev.evidenceCategory}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                                    ev.validationStatus === "VALIDATED"
                                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                      : ev.validationStatus === "REJECTED"
                                        ? "border-red-300 bg-red-50 text-red-800"
                                        : "border-stone-300 bg-stone-100 text-stone-700"
                                  }`}
                                >
                                  {ev.validationStatus}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvidence(ev.id)}
                                  className="text-stone-400 hover:text-red-600 p-0.5 cursor-pointer"
                                  title={isEn ? "Delete evidence" : "Hapus bukti"}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                            {ev.competencyName && (
                              <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                Competency: {ev.competencyName}
                              </p>
                            )}
                            {ev.reviewFeedback && (
                              <p className="text-[11px] text-stone-500 italic leading-relaxed">
                                Mentor: &ldquo;{ev.reviewFeedback}&rdquo;
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2">
                    {item.projectUrl ? (
                      <a
                        href={item.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7680] hover:text-[#0A5A62]"
                      >
                        {isEn ? "Open Project URL" : "Buka Tautan Karya"} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-stone-400 font-mono">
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
                        className="rounded-full border border-stone-200 px-3 py-1 text-[11px] font-bold text-stone-700 hover:border-stone-950 dark:border-stone-700 dark:text-stone-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" /> {isEn ? "Edit" : "Ubah"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="rounded-full border border-stone-200 p-1.5 text-stone-400 hover:border-red-600 hover:text-red-600 dark:border-stone-700 cursor-pointer"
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
            <div className="rounded-[32px] border border-dashed border-stone-200 dark:border-stone-800 p-12 text-center space-y-3">
              <FileCheck className="h-10 w-10 text-stone-300 mx-auto" />
              <p className="text-sm font-bold text-stone-900 dark:text-stone-200">
                {isEn ? "No portfolio exhibits yet" : "Belum ada karya atau artefak portofolio"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#0F7680] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0A5A62] cursor-pointer"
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

      {/* AI Interview Simulator Modal */}
      {showInterviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="relative w-full max-w-lg rounded-[28px] border border-stone-200 bg-white p-7 shadow-2xl dark:border-stone-800 dark:bg-stone-900 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0F7680]" />
                <h3 className="text-base font-black text-stone-950 dark:text-white">
                  {isEn ? "AI Interview Practice" : "Simulasi Pertanyaan Wawancara AI"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInterviewModal(false)}
                className="text-stone-400 hover:text-stone-950 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200 text-xs dark:bg-stone-800 dark:border-stone-700">
              <p className="font-bold text-stone-900 dark:text-white mb-1">Pertanyaan Simulasi:</p>
              <p className="text-stone-600 dark:text-stone-300 italic">
                &ldquo;Ceritakan salah satu tantangan teknis terbesar yang Anda hadapi saat mengerjakan proyek portofolio Anda, dan bagaimana Anda mengatasinya?&rdquo;
              </p>
            </div>

            <textarea
              rows={4}
              placeholder="Tuliskan jawaban Anda secara lugas dan terstruktur..."
              value={interviewAnswer}
              onChange={(e) => setInterviewAnswer(e.target.value)}
              className="w-full rounded-2xl border border-[#E4E7EC] bg-stone-50/80 p-3 text-xs text-stone-900 focus:border-[#0F7680] focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-white"
            />

            {interviewFeedback && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200 leading-relaxed whitespace-pre-line">
                <p className="font-bold mb-1">Evaluasi AI Mentor:</p>
                {interviewFeedback}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowInterviewModal(false)}
                className="rounded-full border border-stone-200 px-5 py-2 text-xs font-semibold text-stone-600 hover:text-stone-950 dark:border-stone-700 dark:text-stone-300 cursor-pointer"
              >
                {isEn ? "Close" : "Tutup"}
              </button>
              <button
                type="button"
                onClick={handleInterviewSubmit}
                disabled={interviewLoading || !interviewAnswer.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F7680] px-6 py-2 text-xs font-bold text-white hover:bg-[#0A5A62] cursor-pointer disabled:opacity-50"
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
