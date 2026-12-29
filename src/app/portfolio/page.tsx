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
    <div className="min-h-screen bg-[#09111F] text-white font-sans pb-16 selection:bg-[#0640E5] selection:text-white">
      <div className="w-full bg-[#0B1426]/90 backdrop-blur-xl text-white border-b border-white/10 px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-white/75">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/28 px-3 py-0.5 text-[11px] font-bold text-[#DBEAFE] border border-[#93C5FD]/30">
            MODUL 04 · PROVE
          </span>
          <span>{isEn ? "Credentials:" : "Kredensial:"} <strong className="text-white">{totalCompetencies}</strong></span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span>{isEn ? "Mentor Validated:" : "Validasi Mentor:"} <strong className="text-emerald-300">{passport?.mentorValidatedCompetencies.length || 0}</strong></span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span>{isEn ? "Entries:" : "Karya:"} <strong className="text-white">{portfolio?.items.length || 0}</strong></span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span>
            {isEn ? "Access:" : "Akses:"} <strong className="text-[#93C5FD]">{portfolio?.isPublic ? (isEn ? "Public Preview On" : "Pratinjau Publik Aktif") : (isEn ? "Private Storage" : "Penyimpanan Privat")}</strong>
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-10">
        <KoriCompanionBanner
          badge="Kori · PROVE"
          step={5}
          message={
            isEn
              ? "Attach project artifacts or certificates here so mentors can verify them and raise your Skill Passport readiness."
              : "Unggah proyek maupun sertifikat di sini agar mentor dapat memvalidasinya dan menaikkan skor Skill Passport-mu."
          }
        />
        {statusBanner && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#93C5FD]/30 bg-[#0640E5]/25 px-5 py-3 text-xs font-semibold text-[#DBEAFE] flex items-center justify-between">
            <span>{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner(null)} className="underline text-white cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#DBEAFE] bg-[#0640E5]/28 px-3 py-1 rounded-full border border-[#93C5FD]/30">
                  MODUL PROVE · DIGITAL PORTFOLIO &amp; PASSPORT
                </span>
                <span className="text-xs font-semibold text-white/65">
                  {isEn ? "Secure Evidence & Competency Credentials" : "Kredensial & Bukti Karya Terverifikasi"}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[0.98]">
                PROVE YOUR <br />
                <span className="text-[#93C5FD]">CRAFT.</span>
              </h1>

              <p className="text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed">
                {isEn
                  ? "Document projects, certificates, and experiences backed by secure file uploads, link verified competencies to your Skill Passport, and unlock opportunities in MATCH."
                  : "Dokumentasikan proyek, sertifikat, dan pengalaman dengan unggahan berkas aman tervalidasi MIME/ukuran, hubungkan ke Paspor Kompetensi, dan buka peluang di MATCH."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isEn ? "Add Entry & Evidence" : "Tambah Karya & Bukti"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span>{isEn ? "Preview Portfolio" : "Pratinjau Portofolio"}</span>
              </button>

              <button
                type="button"
                onClick={handleAiReviewPortfolio}
                disabled={aiReviewLoading}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <Bot className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span>{aiReviewLoading ? "Menganalisis..." : "AI Review"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowInterviewModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5 text-white/80" />
                <span>{isEn ? "Interview Sim" : "Simulasi Wawancara"}</span>
              </button>

              <Link
                href="/opportunities"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93C5FD] hover:text-white hover:underline px-2 py-2"
              >
                <Compass className="h-3.5 w-3.5" /> MATCH Opportunities <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl shadow-2xl text-white p-6 sm:p-7 h-full flex flex-col justify-between space-y-6 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                <Award className="h-48 w-48 text-white" />
              </div>

              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="font-mono text-xs font-bold tracking-widest text-[#DBEAFE]">
                      OFFICIAL SKILL PASSPORT
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingSettings(!editingSettings)}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-white/70 hover:text-white cursor-pointer"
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
                      className="w-full rounded-[10px] bg-[#09111F]/75 border border-white/18 px-3 py-2 text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                      placeholder="Judul Portofolio"
                    />
                    <textarea
                      rows={2}
                      value={settingsSummary}
                      onChange={(e) => setSettingsSummary(e.target.value)}
                      className="w-full rounded-[10px] bg-[#09111F]/75 border border-white/18 px-3 py-2 text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                      placeholder="Ringkasan Portofolio"
                    />
                    <label className="flex items-center gap-2 text-[11px] text-white/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsPublic}
                        onChange={(e) => setSettingsPublic(e.target.checked)}
                      />
                      {isEn ? "Public Preview Enabled" : "Aktifkan Mode Pratinjau Publik"}
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" className="rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-1.5 font-semibold text-[#09111F] cursor-pointer">
                        {isEn ? "Save" : "Simpan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSettings(false)}
                        className="rounded-full border border-white/20 bg-white/8 px-3 py-1.5 text-white hover:bg-white/15 cursor-pointer"
                      >
                        {isEn ? "Cancel" : "Batal"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/75">
                      <span>{portfolio?.ownerName || (isEn ? "PASSPORT HOLDER" : "PEMILIK PASPOR")}</span>
                      <span className="inline-flex items-center gap-1">
                        {portfolio?.isPublic ? (
                          <Globe className="h-3 w-3 text-emerald-300" />
                        ) : (
                          <Lock className="h-3 w-3 text-[#FDE68A]" />
                        )}
                        {portfolio?.isPublic ? (isEn ? "PUBLIC" : "PUBLIK") : (isEn ? "PRIVATE" : "PRIVAT")}
                      </span>
                    </div>
                    <p className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {portfolio?.title || "Portofolio Kutub"}
                    </p>
                    <p className="text-xs text-white/75 leading-relaxed pt-1">
                      {portfolio?.summary ||
                        "Rekam jejak kompetensi terverifikasi untuk peluang magang, beasiswa, dan rekrutmen."}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-white/65">
                    {isEn ? "TIER 1 (CLAIMED)" : "TIER 1 (KLAIM)"}
                  </span>
                  <p className="text-2xl font-black text-white mt-0.5">
                    {passport?.claimedCompetencies.length || 0}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-white/65">
                    {isEn ? "TIER 2 (EVIDENCE)" : "TIER 2 (BUKTI)"}
                  </span>
                  <p className="text-2xl font-black text-white mt-0.5">
                    {passport?.evidenceBackedCompetencies.length || 0}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                    TIER 3 (MENTOR)
                  </span>
                  <p className="text-2xl font-black text-emerald-300 mt-0.5">
                    {passport?.mentorValidatedCompetencies.length || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {aiReviewResult && (
          <div className="rounded-3xl border border-[#93C5FD]/30 bg-[#0640E5]/20 backdrop-blur-xl p-6 sm:p-7">
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-2 text-xs font-bold text-[#DBEAFE]">
                <Bot className="h-4 w-4 text-[#93C5FD]" />
                {isEn ? "AI Mentor Portfolio Review" : "Hasil Evaluasi AI Mentor Terhadap Portofolio"}
              </span>
              <button
                type="button"
                aria-label={isEn ? "Close review banner" : "Tutup banner evaluasi"}
                onClick={() => setAiReviewResult(null)}
                className="text-white/65 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="text-xs text-white/90 leading-relaxed whitespace-pre-line">
              {aiReviewResult}
            </div>
          </div>
        )}

        {/* 3. Three-Tier Skill Passport + Development History */}
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-9 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/12 pb-5">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#93C5FD]">
                SKILL PASSPORT // VERIFIED COMPETENCY LEDGER
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
                {isEn ? "Multi-Tier Competency Passport" : "Paspor Kompetensi & Riwayat Pengembangan"}
              </h2>
            </div>

            {/* Quick Claim Tier 1 Competency */}
            <div className="flex items-center gap-2">
              <select
                id="claim-competency-select"
                name="claimCompId"
                aria-label={isEn ? "Select competency to claim" : "Pilih kompetensi untuk diklaim"}
                value={claimCompId}
                onChange={(e) => setClaimCompId(e.target.value)}
                className="rounded-full border border-white/18 bg-[#09111F]/75 px-3.5 py-1.5 text-xs text-white focus:border-[#5B83F6] focus:outline-none"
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
                className="rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-1.5 text-xs font-semibold text-[#09111F] disabled:opacity-40 cursor-pointer"
              >
                {isEn ? "Add" : "Tambah"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Tier 1 */}
            <div className="rounded-2xl bg-white/5 p-5 border border-white/12 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-white/65">TIER 01 // CLAIMED</span>
                <span className="rounded-full bg-white/12 text-white px-2.5 py-0.5 text-xs font-black">
                  {passport?.claimedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.claimedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-[#09111F]/70 p-2.5 border border-white/12 text-xs"
                  >
                    <p className="font-bold text-white">{c.name}</p>
                    <p className="text-[10px] text-white/55">{c.category} · {c.code}</p>
                  </div>
                ))}
                {(!passport?.claimedCompetencies || passport.claimedCompetencies.length === 0) && (
                  <p className="text-xs text-white/50 italic py-2">
                    {isEn ? "No unverified claims." : "Belum ada klaim tanpa bukti."}
                  </p>
                )}
              </div>
            </div>

            {/* Tier 2 */}
            <div className="rounded-2xl bg-white/6 p-5 border border-white/14 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-white/85">
                  TIER 02 // EVIDENCE-BACKED
                </span>
                <span className="rounded-full bg-[#EFF6FF] text-[#09111F] px-2.5 py-0.5 text-xs font-black">
                  {passport?.evidenceBackedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.evidenceBackedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-[#09111F]/70 p-2.5 border border-white/12 text-xs space-y-1"
                  >
                    <p className="font-bold text-white">{c.name}</p>
                    {c.evidenceUrl ? (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-[#93C5FD] font-semibold hover:text-white hover:underline inline-flex items-center gap-1"
                      >
                        {c.evidenceTitle} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <p className="text-[10px] text-[#93C5FD] font-medium">{c.evidenceTitle}</p>
                    )}
                  </div>
                ))}
                {(!passport?.evidenceBackedCompetencies || passport.evidenceBackedCompetencies.length === 0) && (
                  <p className="text-xs text-white/50 italic py-2">
                    {isEn ? "Upload evidence to unlock Tier 2." : "Unggah berkas/tautan untuk naik ke Tier 2."}
                  </p>
                )}
              </div>
            </div>

            {/* Tier 3 */}
            <div className="rounded-2xl bg-[#0640E5]/20 p-5 border border-[#93C5FD]/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-300">
                  TIER 03 // MENTOR VALIDATED
                </span>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 px-2.5 py-0.5 text-xs font-black">
                  {passport?.mentorValidatedCompetencies.length || 0}
                </span>
              </div>
              <div className="space-y-1.5">
                {passport?.mentorValidatedCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-[#09111F]/70 p-2.5 border border-white/12 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-white">{c.name}</p>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                    </div>
                    <p className="text-[10px] text-white/60">
                      Mentor: <span className="text-white/90 font-semibold">{c.mentorName || "Mentor Terverifikasi"}</span>
                    </p>
                    {c.evidenceUrl && (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-[#93C5FD] hover:text-white hover:underline inline-flex items-center gap-1"
                      >
                        {c.evidenceTitle || "Dokumen Valid"} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                ))}
                {(!passport?.mentorValidatedCompetencies || passport.mentorValidatedCompetencies.length === 0) && (
                  <p className="text-xs text-white/50 italic py-2">
                    {isEn ? "Awaiting mentor review." : "Menunggu validasi dari mentor pembimbing."}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Integrated Development History inside Skill Passport */}
          {passport?.developmentHistory && passport.developmentHistory.length > 0 && (
            <div className="pt-4 border-t border-white/12 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white/55">
                {isEn ? "CONNECTED DEVELOP HISTORY (IDP ACTIVITIES)" : "RIWAYAT PENGEMBANGAN TERKAIT (MODUL DEVELOP)"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {passport.developmentHistory.slice(0, 6).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-white/12 bg-white/5 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          act.status === "COMPLETED"
                            ? "bg-emerald-500/15 border border-emerald-400/30 text-emerald-200"
                            : "bg-white/10 text-white/80"
                        }`}
                      >
                        {act.status}
                      </span>
                      <span className="font-mono text-[10px] text-white/55">{act.targetDate}</span>
                    </div>
                    <p className="font-bold text-white line-clamp-1">{act.title}</p>
                    <p className="text-[10px] text-white/60 line-clamp-1">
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/12 pb-5">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#93C5FD]">
                CURATED EXHIBITION // PROOF GALLERY
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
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
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] px-4 py-2 text-xs font-semibold self-start transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> {isEn ? "New Entry" : "Tambah Entri Baru"}
            </button>
          </div>

          {portfolio?.items && portfolio.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portfolio.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl hover:border-white/30 transition-colors flex flex-col justify-between space-y-5 group"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-black text-white/55 group-hover:text-[#93C5FD] transition-colors">
                        EXHIBIT // {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[10px] font-bold text-white/90">
                          {item.category}
                        </span>
                        <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-mono text-white/60">
                          {item.isPublic ? "PUBLIC" : "PRIVATE"}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-xl font-black tracking-tight text-white leading-tight">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {item.role && <span className="font-semibold text-[#93C5FD]">{item.role}</span>}
                      {(item.startDate || item.endDate) && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-white/60">
                          <Calendar className="h-3 w-3" />
                          {item.startDate || "?"} - {item.endDate || "Now"}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-white/70 leading-relaxed">
                      {item.description}
                    </p>

                    {item.competencies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.competencies.map((c) => (
                          <span
                            key={c.id}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200"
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
                            className="font-mono text-[10px] font-semibold text-white/75 bg-white/8 border border-white/12 px-2 py-0.5 rounded-full"
                          >
                            #{tool}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Attached Evidence Files List */}
                    <div className="rounded-2xl border border-white/12 bg-white/5 p-3.5 text-xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase text-white/60">
                          {isEn ? `SUPPORTING EVIDENCE (${item.evidence.length})` : `DOKUMEN BUKTI (${item.evidence.length})`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachTargetItem({ id: item.id, title: item.title })}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#93C5FD] hover:text-white hover:underline cursor-pointer"
                        >
                          <UploadCloud className="h-3 w-3" /> {isEn ? "Upload Evidence" : "Unggah Bukti"}
                        </button>
                      </div>

                      {item.evidence.length === 0 ? (
                        <p className="text-[11px] text-white/50 italic">
                          {isEn
                            ? "No file or URL evidence uploaded yet."
                            : "Belum ada file sertifikat atau dokumen bukti terlampir."}
                        </p>
                      ) : (
                        item.evidence.map((ev) => (
                          <div key={ev.id} className="rounded-xl bg-[#09111F]/70 border border-white/12 p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <a
                                href={ev.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-white hover:text-[#93C5FD] inline-flex items-center gap-1 truncate"
                              >
                                {ev.hasStoredFile && <Lock className="h-3 w-3 text-emerald-300 shrink-0" />}
                                <span className="truncate">{ev.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-mono text-[9px] text-white/55">{ev.evidenceCategory}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                                    ev.validationStatus === "VALIDATED"
                                      ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                                      : ev.validationStatus === "REJECTED"
                                        ? "border-red-400/35 bg-red-500/15 text-red-200"
                                        : "border-white/20 bg-white/10 text-white/75"
                                  }`}
                                >
                                  {ev.validationStatus}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvidence(ev.id)}
                                  className="text-white/55 hover:text-red-300 p-0.5 cursor-pointer"
                                  title={isEn ? "Delete evidence" : "Hapus bukti"}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                            {ev.competencyName && (
                              <p className="text-[10px] font-semibold text-emerald-300">
                                Competency: {ev.competencyName}
                              </p>
                            )}
                            {ev.reviewFeedback && (
                              <p className="text-[11px] text-white/60 italic leading-relaxed">
                                Mentor: &ldquo;{ev.reviewFeedback}&rdquo;
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-4 border-t border-white/12 flex items-center justify-between gap-2">
                    {item.projectUrl ? (
                      <a
                        href={item.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93C5FD] hover:text-white"
                      >
                        {isEn ? "Open Project URL" : "Buka Tautan Karya"} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-white/50 font-mono">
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
                        className="rounded-full border border-white/18 bg-white/8 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/15 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" /> {isEn ? "Edit" : "Ubah"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="rounded-full border border-white/18 bg-white/8 p-1.5 text-white/65 hover:border-red-400/50 hover:text-red-300 cursor-pointer"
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
            <div className="rounded-3xl border border-dashed border-white/20 bg-[#0F1B33]/60 p-12 text-center space-y-3">
              <FileCheck className="h-10 w-10 text-white/30 mx-auto" />
              <p className="text-sm font-bold text-white">
                {isEn ? "No portfolio exhibits yet" : "Belum ada karya atau artefak portofolio"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F] cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040914]/80 backdrop-blur-sm font-sans"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "AI Interview Practice" : "Simulasi Pertanyaan Wawancara AI"}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-white/18 bg-[#0F1B33]/95 backdrop-blur-2xl p-7 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/12 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#93C5FD]" />
                <h3 className="text-base font-black text-white">
                  {isEn ? "AI Interview Practice" : "Simulasi Pertanyaan Wawancara AI"}
                </h3>
              </div>
              <button
                type="button"
                aria-label={isEn ? "Close modal" : "Tutup modal"}
                onClick={() => setShowInterviewModal(false)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-white/6 p-4 border border-white/12 text-xs">
              <p className="font-bold text-white mb-1">Pertanyaan Simulasi:</p>
              <p className="text-white/75 italic">
                &ldquo;Ceritakan salah satu tantangan teknis terbesar yang Anda hadapi saat mengerjakan proyek portofolio Anda, dan bagaimana Anda mengatasinya?&rdquo;
              </p>
            </div>

            <textarea
              rows={4}
              placeholder="Tuliskan jawaban Anda secara lugas dan terstruktur..."
              value={interviewAnswer}
              onChange={(e) => setInterviewAnswer(e.target.value)}
              className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 p-3 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
            />

            {interviewFeedback && (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-xs text-emerald-200 leading-relaxed whitespace-pre-line">
                <p className="font-bold text-emerald-300 mb-1">Evaluasi AI Mentor:</p>
                {interviewFeedback}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowInterviewModal(false)}
                className="rounded-full border border-white/20 bg-white/8 px-5 py-2 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                {isEn ? "Close" : "Tutup"}
              </button>
              <button
                type="button"
                onClick={handleInterviewSubmit}
                disabled={interviewLoading || !interviewAnswer.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-2 text-xs font-semibold text-[#09111F] cursor-pointer disabled:opacity-50"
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
