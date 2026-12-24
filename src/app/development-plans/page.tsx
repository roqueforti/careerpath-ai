"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Target,
  Plus,
  Bot,
  Calendar,
  CheckCircle2,
  ArrowRight,
  FileText,
  Layers,
  Zap,
  Check,
  BookOpen,
  History,
  UploadCloud,
  Trash2,
  Award,
  MessageSquare,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";
import SkillGapRecommendationsPanel, {
  DevelopmentRecommendation,
  GapAnalysisPayload,
  LearningResourceItem,
} from "@/components/develop/SkillGapRecommendationsPanel";
import {
  AddActivityModal,
  CompetencyOption,
  CreatePlanModal,
  OccupationOption,
  SubmitEvidenceModal,
} from "@/components/develop/IdpModals";
import {
  DiscussionThreadItem,
  IdpMonitoringAndFeedback,
  MentorFeedbackItem,
  MilestoneItem,
  MilestonesSection,
  ProgressLogItem,
} from "@/components/develop/IdpMonitoringAndFeedback";

interface IdpGoal {
  id: string;
  title: string;
  targetCompetency?: string;
  metric: string;
  status: "ACTIVE" | "ACHIEVED";
}

interface ActivityEvidenceItem {
  id: string;
  title: string;
  fileUrl: string;
  validationStatus: string;
  reviewFeedback?: string | null;
  portfolioItemId?: string | null;
  createdAt: string;
}

interface IdpActivity {
  id: string;
  planId: string;
  competencyId?: string | null;
  competencyName?: string | null;
  title: string;
  description: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  targetDate: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  successIndicators: string;
  linkedEvidence: ActivityEvidenceItem[];
}

interface DevelopmentPlanDetail {
  id: string;
  userId: string;
  targetCareerId: string;
  targetCareerTitle: string;
  title: string;
  rationale: string;
  status: "DRAFT" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
  progressPercentage: number;
  targetEndDate: string;
  createdAt: string;
  goals: IdpGoal[];
  activities: IdpActivity[];
  milestones: MilestoneItem[];
  progressLogs: ProgressLogItem[];
  mentorFeedback: MentorFeedbackItem[];
  discussions: DiscussionThreadItem[];
}

interface PlanHistoryItem {
  id: string;
  title: string;
  targetCareerTitle: string;
  status: string;
  progressPercentage: number;
  targetEndDate: string;
  createdAt: string;
}

export default function DevelopmentPlansPage() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [activeTab, setActiveTab] = useState<"EXECUTION" | "GAP_LEARNING" | "MONITORING">("EXECUTION");
  const [idp, setIdp] = useState<DevelopmentPlanDetail | null>(null);
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);
  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysisPayload | null>(null);
  const [learningResources, setLearningResources] = useState<LearningResourceItem[]>([]);
  const [competenciesCatalog, setCompetenciesCatalog] = useState<CompetencyOption[]>([]);
  const [occupationsCatalog, setOccupationsCatalog] = useState<OccupationOption[]>([]);
  const [targetCareerFromMap, setTargetCareerFromMap] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [aiDraftLoading, setAiDraftLoading] = useState(false);
  const [updatingActId, setUpdatingActId] = useState<string | null>(null);
  const [addingRecCompId, setAddingRecCompId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [showCreatePlanModal, setShowCreatePlanModal] = useState(false);
  const [evidenceTargetActivity, setEvidenceTargetActivity] = useState<IdpActivity | null>(null);

  function showTransient(msg: string) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  async function refreshWorkspace() {
    const [idpRes, occRes] = await Promise.all([fetch("/api/idp"), fetch("/api/careers")]);
    if (idpRes.ok) {
      const json = await idpRes.json();
      setIdp(json.idp ?? null);
      setPlanHistory(json.planHistory || []);
      setGapAnalysis(json.gapAnalysis ?? null);
      setLearningResources(json.learningResources || []);
      setCompetenciesCatalog(json.competenciesCatalog || []);
      setTargetCareerFromMap(json.mapContext?.targetCareer ?? null);
    }
    if (occRes.ok) {
      const occJson = await occRes.json();
      setOccupationsCatalog(occJson.occupations || []);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const [idpRes, occRes] = await Promise.all([fetch("/api/idp"), fetch("/api/careers")]);
        if (cancelled) return;

        if (idpRes.ok) {
          const json = await idpRes.json();
          setIdp(json.idp ?? null);
          setPlanHistory(json.planHistory || []);
          setGapAnalysis(json.gapAnalysis ?? null);
          setLearningResources(json.learningResources || []);
          setCompetenciesCatalog(json.competenciesCatalog || []);
          setTargetCareerFromMap(json.mapContext?.targetCareer ?? null);
        }
        if (occRes.ok) {
          const occJson = await occRes.json();
          setOccupationsCatalog(occJson.occupations || []);
        }
      } catch (err) {
        console.error("Failed to load IDP workspace:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleUpdateStatus(activityId: string, newStatus: IdpActivity["status"]) {
    setUpdatingActId(activityId);
    try {
      const res = await fetch(`/api/idp/activities/${activityId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await refreshWorkspace();
      }
    } catch (err) {
      console.error("Update activity error:", err);
    } finally {
      setUpdatingActId(null);
    }
  }

  async function handleDeleteActivity(activityId: string) {
    setUpdatingActId(activityId);
    try {
      const res = await fetch(`/api/idp/activities/${activityId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await refreshWorkspace();
        showTransient(isEn ? "Activity deleted." : "Aktivitas dihapus dari IDP.");
      }
    } finally {
      setUpdatingActId(null);
    }
  }

  async function handleToggleGoalStatus(goalId: string) {
    if (!idp) return;
    const updatedGoals = idp.goals.map((g) =>
      g.id === goalId
        ? { ...g, status: (g.status === "ACHIEVED" ? "ACTIVE" : "ACHIEVED") as "ACTIVE" | "ACHIEVED" }
        : g
    );

    const res = await fetch("/api/idp", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId: idp.id,
        goals: updatedGoals,
      }),
    });
    if (res.ok) {
      await refreshWorkspace();
    }
  }

  async function handleQuickAddRecommendation(rec: DevelopmentRecommendation) {
    if (!idp) {
      setShowCreatePlanModal(true);
      return;
    }

    setAddingRecCompId(rec.competencyId);
    try {
      const firstResource = rec.resources[0];
      const res = await fetch("/api/idp/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: idp.id,
          title: rec.suggestedActivityTitle,
          description: `${rec.gapReason}${
            firstResource ? ` Rekomendasi materi: ${firstResource.title} (${firstResource.provider}).` : ""
          }`,
          priority: rec.importance === "CRITICAL" ? "HIGH" : "MEDIUM",
          targetDate: idp.targetEndDate || "2026-12-31",
          competencyId: rec.competencyId,
          successIndicators: rec.suggestedSuccessIndicator,
        }),
      });
      if (res.ok) {
        await refreshWorkspace();
        setActiveTab("EXECUTION");
        showTransient(
          isEn
            ? `Added '${rec.suggestedActivityTitle}' to your active IDP.`
            : `Aktivitas '${rec.suggestedActivityTitle}' ditambahkan ke IDP aktif.`
        );
      }
    } finally {
      setAddingRecCompId(null);
    }
  }

  async function handleGenerateAiDraft() {
    const resolvedTargetId =
      idp?.targetCareerId || targetCareerFromMap?.id || occupationsCatalog[0]?.id;
    if (!resolvedTargetId) {
      showTransient(
        isEn
          ? "Select a target career in MAP before generating an IDP."
          : "Pilih target karier di modul MAP terlebih dahulu."
      );
      return;
    }

    setAiDraftLoading(true);
    try {
      const targetName =
        idp?.targetCareerTitle || targetCareerFromMap?.title || "Target Karier Pilihan";

      const gapActivities: Array<{
        title: string;
        description: string;
        priority: "HIGH" | "MEDIUM" | "LOW";
        targetDate: string;
        competencyId: string | null;
        successIndicators: string;
      }> =
        gapAnalysis && gapAnalysis.gapRecommendations.length > 0
          ? gapAnalysis.gapRecommendations.slice(0, 4).map((g) => ({
              title: g.suggestedActivityTitle,
              description: g.gapReason,
              priority: (g.importance === "CRITICAL" ? "HIGH" : "MEDIUM") as "HIGH" | "MEDIUM",
              targetDate: "2026-12-31",
              competencyId: g.competencyId,
              successIndicators: g.suggestedSuccessIndicator,
            }))
          : [
              {
                title: `Kuasai Kompetensi Inti untuk ${targetName}`,
                description: "Selesaikan modul pembelajaran terkurasi dan dokumentasikan rangkuman praktik.",
                priority: "HIGH",
                targetDate: "2026-12-31",
                competencyId: null,
                successIndicators: "Sertifikat modul dan catatan pembelajaran terunggah",
              },
              {
                title: "Bangun Proyek Portofolio Terverifikasi",
                description: "Implementasikan studi kasus nyata sesuai standar okupasi dan unggah ke modul PROVE.",
                priority: "HIGH",
                targetDate: "2026-12-31",
                competencyId: null,
                successIndicators: "Tautan repositori/karya tervalidasi mentor di PROVE",
              },
            ];

      let draftTitle = `Roadmap Pengembangan: ${targetName}`;
      let draftRationale = `Rencana akselerasi terstruktur untuk menutup ${gapActivities.length} kesenjangan kompetensi menuju profesi ${targetName}.`;
      let draftEndDate = "2026-12-31";
      let finalActivities = gapActivities;

      const aiRes = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Bantu susun draft IDP terstruktur dalam JSON untuk target karier ${targetName} dengan fokus menutup skill gap saya.`,
        }),
      });

      if (aiRes.ok) {
        const json = await aiRes.json();
        try {
          const parsed = JSON.parse(json.response);
          if (parsed?.title) draftTitle = String(parsed.title);
          if (parsed?.rationale) draftRationale = String(parsed.rationale);
          if (parsed?.target_end_date) draftEndDate = String(parsed.target_end_date);
          if (Array.isArray(parsed?.activities) && parsed.activities.length > 0) {
            finalActivities = parsed.activities.map((a: Record<string, unknown>, i: number) => ({
              title: String(a.title || `Aktivitas Pengembangan ${i + 1}`),
              description: String(a.description || "Pelaksanaan modul dan praktik portofolio."),
              priority: (a.priority === "LOW" || a.priority === "MEDIUM" ? a.priority : "HIGH") as
                | "HIGH"
                | "MEDIUM"
                | "LOW",
              targetDate: draftEndDate,
              competencyId: gapActivities[i]?.competencyId ?? null,
              successIndicators: String(a.success_indicators || "Bukti karya terunggah di PROVE"),
            }));
          }
        } catch {
          // Use deterministic skill-gap grounded blueprint when AI response is conversational text
        }
      }

      const createRes = await fetch("/api/idp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetCareerId: resolvedTargetId,
          title: draftTitle,
          rationale: draftRationale,
          targetEndDate: draftEndDate,
          goals: [
            {
              id: "g-ai-1",
              title: `Tutup kesenjangan kompetensi untuk ${targetName}`,
              metric: `${finalActivities.length} aktivitas terverifikasi di PROVE`,
              status: "ACTIVE",
            },
          ],
          activities: finalActivities,
          milestones: finalActivities.slice(0, 3).map((a) => ({
            title: `Selesaikan & Bukti PROVE: ${a.title}`,
            dueDate: a.targetDate,
          })),
        }),
      });

      if (createRes.ok) {
        await refreshWorkspace();
        setActiveTab("EXECUTION");
        showTransient(
          isEn
            ? "New IDP roadmap created from your career target & skill gap!"
            : "Blueprint IDP baru berhasil disusun sesuai target karier & skill gap Anda!"
        );
      }
    } catch (err) {
      console.error("AI Draft error:", err);
    } finally {
      setAiDraftLoading(false);
    }
  }

  if (loading) {
    return (
      <KoriLoadingView
        title={isEn ? "Kori is opening your DEVELOP workspace…" : "Kori sedang memuat ruang kerja DEVELOP…"}
        subtitle={isEn ? "Syncing skill gaps and IDP milestones." : "Menyinkronkan celah kompetensi dan progres IDP."}
      />
    );
  }

  const completedCount = idp?.activities.filter((a) => a.status === "COMPLETED").length || 0;
  const inProgressCount = idp?.activities.filter((a) => a.status === "IN_PROGRESS").length || 0;
  const totalCount = idp?.activities.length || 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] selection:bg-[#2563EB] selection:text-white pb-24 lg:pb-16 font-sans">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
        {toastMsg && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#1E40AF] flex items-center justify-between">
            <span>{toastMsg}</span>
            <button type="button" onClick={() => setToastMsg(null)} className="text-[#2563EB] hover:underline cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* Header & Roadmap Summary */}
        <section className="rounded-3xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F8FAFC] p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-white border border-[#DBEAFE] text-[#2563EB] px-3 py-1 rounded-full">
                    03 DEVELOP · RENCANA AKSI IOP / IDP
                  </span>
                  {idp && (
                    <span className="text-[11px] font-bold text-[#0F766E] bg-[#CCFBF1] px-2.5 py-1 rounded-full">
                      STATUS: {idp.status}
                    </span>
                  )}
                </div>

                <div>
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172554]">
                    {isEn ? "Individual Action Roadmap (IDP)" : "Rencana Aksi IOP / IDP"}
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm text-[#475569] max-w-xl leading-relaxed">
                    {isEn
                      ? "Translate your career goal and skill gap insights into measurable short, medium, and long-term milestones connected directly to Skill Passport."
                      : "Susun target belajar Jangka Pendek, Menengah, dan Panjang yang terukur, lengkapi materi kurasi, dan buktikan pencapaianmu di Skill Passport."}
                  </p>
                </div>

                {idp ? (
                  <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] border-b border-[#F1F5F9] pb-2">
                      <span className="flex items-center gap-1.5 font-bold text-[#172033]">
                        <Target className="h-4 w-4 text-[#2563EB]" /> TARGET: {idp.targetCareerTitle}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#D97706]">
                        <Calendar className="h-3.5 w-3.5" /> {isEn ? "DEADLINE" : "TENGGAT"}: {idp.targetEndDate}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#172033]">{idp.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{idp.rationale}</p>

                    {idp.goals.length > 0 && (
                      <div className="pt-2 border-t border-[#F1F5F9] space-y-1.5">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#64748B] block">
                          {isEn ? "DEVELOPMENT GOALS (CLICK TO TOGGLE)" : "SASARAN PENGEMBANGAN"}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {idp.goals.map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => handleToggleGoalStatus(g.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                g.status === "ACHIEVED"
                                  ? "border-[#99F6E4] bg-[#CCFBF1] text-[#0F766E]"
                                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] hover:border-[#2563EB]"
                              }`}
                              title={g.metric}
                            >
                              {g.status === "ACHIEVED" ? <Check className="h-3 w-3" /> : <Target className="h-3 w-3 text-[#2563EB]" />}
                              {g.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#FEF3C7]/45 border border-[#FDE68A] text-xs space-y-1">
                    <p className="font-bold text-[#B45309]">
                      {targetCareerFromMap
                        ? isEn
                          ? `Ready to plan for your MAP target: ${targetCareerFromMap.title}`
                          : `Target MAP aktif terdeteksi: ${targetCareerFromMap.title}`
                        : isEn
                          ? "No active IDP yet. Choose a target career in MAP or create a custom IDP."
                          : "Belum ada IDP aktif. Anda dapat memilih target di Peta Eksplorasi atau langsung menyusun IDP baru."}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleGenerateAiDraft}
                  disabled={aiDraftLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Bot className="h-4 w-4" />
                  {aiDraftLoading
                    ? isEn ? "Generating..." : "Menyusun..."
                    : isEn ? "AI-Assisted IDP Draft" : "Bantu Draft dengan AI"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreatePlanModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] cursor-pointer transition-colors"
                >
                  <Plus className="h-4 w-4 text-[#2563EB]" />
                  {idp ? (isEn ? "New IDP" : "Buat IDP Baru") : isEn ? "Create IDP" : "Buat IDP Manual"}
                </button>

                {idp && (
                  <button
                    type="button"
                    onClick={() => setShowAddActivityModal(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#1E40AF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {isEn ? "Add Activity" : "Tambah Aktivitas"}
                  </button>
                )}

                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline px-2 py-2"
                >
                  <Award className="h-3.5 w-3.5" /> Skill Passport <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-5 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                    PROGRES EKSEKUSI IDP
                  </span>
                  <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-bold text-[#0F766E]">
                    {gapAnalysis?.targetCareerId
                      ? `READINESS: ${gapAnalysis.completionPercentage}%`
                      : "ACTIVE ROADMAP"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-3xl font-extrabold text-[#172554] flex items-baseline gap-1.5 tabular-nums">
                      {idp?.progressPercentage || 0}%
                      <span className="text-xs font-bold text-[#D97706]">
                        ({completedCount}/{totalCount})
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {isEn ? "Measurable IDP activity progress." : "Progres aktivitas belajar dari database."}
                    </p>
                  </div>

                  <div className="w-32 bg-[#E2E8F0] rounded-full h-2.5 overflow-hidden shrink-0">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-[width] duration-700"
                      style={{ width: `${idp?.progressPercentage || 0}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center pt-1">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <span className="text-[10px] font-bold text-[#64748B] block uppercase">BERJALAN</span>
                    <span className="text-xl font-extrabold text-[#172033] tabular-nums">{inProgressCount}</span>
                  </div>
                  <div className="p-3 bg-[#CCFBF1]/45 border border-[#99F6E4] rounded-xl">
                    <span className="text-[10px] font-bold text-[#0F766E] block uppercase">SELESAI</span>
                    <span className="text-xl font-extrabold text-[#0D9488] tabular-nums">{completedCount}</span>
                  </div>
                  <div className="p-3 bg-[#EFF6FF] border border-[#DBEAFE] rounded-xl">
                    <span className="text-[10px] font-bold text-[#2563EB] block uppercase">SKILL GAP</span>
                    <span className="text-xl font-extrabold text-[#172554] tabular-nums">
                      {gapAnalysis?.gapRecommendations.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <KoriCompanionBanner
          badge="Kori · DEVELOP"
          step={4}
          message={
            isEn
              ? "Turn competency gaps into weekly milestones here. Completed activities can be documented directly inside PROVE."
              : "Ubah celah kompetensi menjadi target mingguan di sini. Aktivitas selesai bisa langsung didokumentasikan ke Skill Passport."
          }
        />

        {/* Workspace Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#E2E8F0] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("EXECUTION")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === "EXECUTION"
                ? "bg-[#2563EB] text-white border-[#2563EB]"
                : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {isEn ? `Activities & Milestones (${totalCount})` : `Aktivitas & Milestone (${totalCount})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("GAP_LEARNING")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === "GAP_LEARNING"
                ? "bg-[#2563EB] text-white border-[#2563EB]"
                : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {isEn
              ? `Skill Gap & Learning (${gapAnalysis?.gapRecommendations.length || 0})`
              : `Skill Gap & Materi Belajar (${gapAnalysis?.gapRecommendations.length || 0})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("MONITORING")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === "MONITORING"
                ? "bg-[#2563EB] text-white border-[#2563EB]"
                : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            {isEn
              ? `Progress Logs & Mentor Feedback (${idp?.mentorFeedback.length || 0})`
              : `Riwayat & Feedback Mentor (${idp?.mentorFeedback.length || 0})`}
          </button>
        </div>

        {/* Tab Views */}
        {activeTab === "GAP_LEARNING" ? (
          <SkillGapRecommendationsPanel
            gapAnalysis={gapAnalysis}
            learningResources={learningResources}
            hasActiveIdp={Boolean(idp)}
            isEn={isEn}
            addingCompetencyId={addingRecCompId}
            onQuickAddRecommendation={handleQuickAddRecommendation}
          />
        ) : activeTab === "MONITORING" ? (
          <IdpMonitoringAndFeedback
            progressLogs={idp?.progressLogs || []}
            mentorFeedback={idp?.mentorFeedback || []}
            discussions={idp?.discussions || []}
            planHistory={planHistory}
            isEn={isEn}
            onRefresh={refreshWorkspace}
          />
        ) : idp ? (
          <div className="space-y-8">
            {/* Sequential Subway Track */}
            {idp.activities.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 bg-[#2563EB] rounded-full" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                      {isEn ? "Execution Timeline" : "Alur Langkah Roadmap IDP"}
                    </h2>
                  </div>
                </div>

                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 overflow-x-auto shadow-2xs">
                  <div className="flex items-center min-w-[650px] justify-between relative py-4 gap-4">
                    <div className="absolute top-1/2 left-8 right-8 h-1 bg-[#E2E8F0] -translate-y-1/2 z-0" />
                    {idp.activities.map((act, idx) => {
                      const isDone = act.status === "COMPLETED";
                      const isCurrent = act.status === "IN_PROGRESS";
                      return (
                        <div
                          key={act.id}
                          className="relative z-10 flex flex-col items-center max-w-[180px] text-center"
                        >
                          <div
                            className={`h-11 w-11 rounded-full flex items-center justify-center font-mono font-bold text-xs shadow-xs ${
                              isDone
                                ? "bg-[#0D9488] text-white ring-4 ring-[#CCFBF1]"
                                : isCurrent
                                  ? "bg-[#2563EB] text-white ring-4 ring-[#DBEAFE]"
                                  : "bg-[#F8FAFC] text-[#475569] border-2 border-[#CBD5E1]"
                            }`}
                          >
                            {isDone ? <Check className="h-5 w-5" /> : String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="mt-3">
                            <span
                              className={`font-mono text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                isDone
                                  ? "bg-[#CCFBF1] text-[#0F766E]"
                                  : isCurrent
                                    ? "bg-[#EFF6FF] text-[#2563EB]"
                                    : "bg-[#F1F5F9] text-[#64748B]"
                              }`}
                            >
                              {act.status.replace("_", " ")}
                            </span>
                            <p className="mt-1.5 text-xs font-bold text-[#172033] line-clamp-2 leading-tight">
                              {act.title}
                            </p>
                            <span className="font-mono text-[10px] text-[#64748B] block mt-0.5">
                              {act.targetDate}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Development Activities */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                    {isEn ? "Development Activities & Proof" : "Aktivitas Pengembangan & Bukti Karya"} ({idp.activities.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(true)}
                  className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> {isEn ? "Add Activity" : "Tambah Aktivitas"}
                </button>
              </div>

              <div className="space-y-3.5">
                {idp.activities.map((act, index) => {
                  const isCompleted = act.status === "COMPLETED";
                  const isInProgress = act.status === "IN_PROGRESS";
                  const isUpdating = updatingActId === act.id;

                  return (
                    <div
                      key={act.id}
                      className={`rounded-2xl border transition-colors relative overflow-hidden bg-white shadow-2xs ${
                        isCompleted
                          ? "border-[#99F6E4]"
                          : isInProgress
                            ? "border-[#2563EB]/60"
                            : "border-[#E2E8F0]"
                      }`}
                    >
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                          isCompleted ? "bg-[#0D9488]" : isInProgress ? "bg-[#2563EB]" : "bg-[#CBD5E1]"
                        }`}
                      />

                      <div className="p-5 sm:p-6 pl-6 sm:pl-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                              ACT // #{String(index + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                                act.priority === "HIGH"
                                  ? "bg-[#FEF3C7] text-[#D97706]"
                                  : "bg-[#F1F5F9] text-[#475569]"
                              }`}
                            >
                              {act.priority}
                            </span>
                            {act.competencyName && (
                              <span className="font-mono text-[10px] font-bold text-[#1E40AF] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full">
                                {act.competencyName}
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-[#64748B] flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {act.targetDate}
                            </span>
                          </div>

                          <h3
                            className={`text-lg font-bold tracking-tight ${
                              isCompleted
                                ? "line-through text-[#94A3B8]"
                                : "text-[#172033]"
                            }`}
                          >
                            {act.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-4xl">
                            {act.description}
                          </p>

                          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-start gap-2.5 text-xs text-[#475569]">
                            <FileText className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                            <div>
                              <span className="font-mono text-[10px] font-bold uppercase text-[#64748B] block">
                                {isEn ? "SUCCESS INDICATOR:" : "INDIKATOR KEBERHASILAN:"}
                              </span>
                              <span className="font-semibold text-[#172033]">
                                {act.successIndicators}
                              </span>
                            </div>
                          </div>

                          {act.linkedEvidence.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {act.linkedEvidence.map((ev) => (
                                <Link
                                  key={ev.id}
                                  href="/portfolio"
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#99F6E4] bg-[#CCFBF1]/50 px-3 py-1 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  PROVE: {ev.title} ({ev.validationStatus})
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#F1F5F9]">
                          <div className="flex flex-wrap items-center gap-2">
                            {isCompleted ? (
                              <>
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFBF1] px-3.5 py-2 font-mono text-[11px] font-bold text-[#0F766E]">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> TUNTAS
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "IN_PROGRESS")}
                                  disabled={isUpdating}
                                  className="font-mono text-[11px] text-[#64748B] hover:text-[#172033] underline cursor-pointer"
                                >
                                  {isEn ? "Reopen" : "Koreksi"}
                                </button>
                              </>
                            ) : isInProgress ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "COMPLETED")}
                                  disabled={isUpdating}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 font-mono text-xs font-bold uppercase text-white hover:bg-[#1E40AF] cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" /> {isEn ? "Complete" : "Selesaikan"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "NOT_STARTED")}
                                  disabled={isUpdating}
                                  className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
                                >
                                  {isEn ? "Pause" : "Tunda"}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(act.id, "IN_PROGRESS")}
                                disabled={isUpdating}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 font-mono text-xs font-bold uppercase text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                              >
                                {isEn ? "Start Activity" : "Mulai Kerjakan"} <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteActivity(act.id)}
                              disabled={isUpdating}
                              className="rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                              title={isEn ? "Delete activity" : "Hapus aktivitas"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEvidenceTargetActivity(act)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-1.5 text-[11px] font-bold text-[#1E40AF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                          >
                            <UploadCloud className="h-3.5 w-3.5" />
                            {isEn ? "Submit Evidence to PROVE" : "Kirim Bukti ke PROVE"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Milestones & Checkpoints */}
            <MilestonesSection
              planId={idp.id}
              milestones={idp.milestones}
              activities={idp.activities.map((a) => ({ id: a.id, title: a.title }))}
              isEn={isEn}
              onRefresh={refreshWorkspace}
            />
          </div>
        ) : (
          /* Empty State Blueprint */
          <div className="rounded-3xl border border-dashed border-[#CBD5E1] p-12 sm:p-16 text-center bg-white space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
              <Target className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
              {isEn ? "No Active IDP Scheduled Yet" : "Belum Ada Rencana Aksi IDP Aktif"}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
              {isEn
                ? "Create your Individual Development Plan manually or auto-generate one from your MAP target career and skill gap report."
                : "Buat Individual Development Plan secara manual atau susun otomatis berdasarkan target karier MAP dan laporan skill gap Anda."}
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                disabled={aiDraftLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-6 py-3 text-xs font-semibold text-white cursor-pointer transition-colors"
              >
                <Bot className="h-4 w-4" />
                {isEn ? "Generate AI Blueprint" : "Generate Blueprint AI"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreatePlanModal(true)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] cursor-pointer transition-colors"
              >
                {isEn ? "Create IDP Manually" : "Buat IDP Manual"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("GAP_LEARNING")}
                className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-6 py-3 text-xs font-semibold text-[#1E40AF] hover:bg-[#DBEAFE] cursor-pointer transition-colors"
              >
                <History className="inline h-3.5 w-3.5 mr-1" />
                {isEn ? "View Skill Gap Report" : "Lihat Laporan Skill Gap"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {idp && (
        <AddActivityModal
          open={showAddActivityModal}
          planId={idp.id}
          competencies={competenciesCatalog}
          isEn={isEn}
          onClose={() => setShowAddActivityModal(false)}
          onCreated={refreshWorkspace}
        />
      )}

      {showCreatePlanModal && (
        <CreatePlanModal
          open={showCreatePlanModal}
          defaultTargetCareerId={idp?.targetCareerId || targetCareerFromMap?.id || ""}
          targetCareerOptions={occupationsCatalog}
          suggestedGapActivities={(gapAnalysis?.gapRecommendations || []).map((g) => ({
            competencyId: g.competencyId,
            title: g.suggestedActivityTitle,
            description: g.gapReason,
            successIndicators: g.suggestedSuccessIndicator,
          }))}
          isEn={isEn}
          onClose={() => setShowCreatePlanModal(false)}
          onCreated={refreshWorkspace}
        />
      )}

      {evidenceTargetActivity && (
        <SubmitEvidenceModal
          key={evidenceTargetActivity.id}
          activity={evidenceTargetActivity}
          competencies={competenciesCatalog}
          isEn={isEn}
          onClose={() => setEvidenceTargetActivity(null)}
          onSubmitted={async () => {
            await refreshWorkspace();
            showTransient(
              isEn
                ? "Artifact submitted to PROVE portfolio & linked to this IDP activity!"
                : "Bukti karya berhasil dikirim ke modul PROVE dan ditautkan ke aktivitas IDP ini!"
            );
          }}
        />
      )}
    </div>
  );
}
