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
    <div className="min-h-screen bg-[#09111F] text-white selection:bg-[#0640E5] selection:text-white pb-16 font-sans">
      <div className="border-b border-white/10 bg-[#0B1426]/90 text-white overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-5 text-xs font-semibold text-white/65 items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#DBEAFE] border border-[#93C5FD]/30">
            MODUL 03 · DEVELOP
          </span>
          <span className="flex items-center gap-1 text-[#93C5FD] font-bold">
            <Zap className="h-3.5 w-3.5 text-[#FDE68A]" />
            {idp?.targetCareerTitle || targetCareerFromMap?.title || "Rencana Pengembangan Personal"}
          </span>
          <span className="text-white/25">|</span>
          <span>Milestone: <strong className="text-white">{idp?.milestones.length || 0}</strong></span>
          <span className="text-white/25">|</span>
          <span className="flex items-center gap-1 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> Terhubung ke PROVE
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        <KoriCompanionBanner
          badge="Kori · DEVELOP"
          step={4}
          message={
            isEn
              ? "Turn competency gaps into weekly milestones here. Completed activities can be documented directly inside PROVE."
              : "Ubah celah kompetensi menjadi target mingguan di sini. Aktivitas selesai bisa langsung didokumentasikan ke PROVE."
          }
        />
        {toastMsg && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#93C5FD]/30 bg-[#0640E5]/20 px-5 py-3 text-xs font-semibold text-[#DBEAFE] flex items-center justify-between">
            <span>{toastMsg}</span>
            <button type="button" onClick={() => setToastMsg(null)} className="text-white hover:underline cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* 2. Editorial Masthead */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 pb-8 lg:pb-0 lg:pr-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider bg-[#0640E5]/30 border border-[#93C5FD]/30 text-[#DBEAFE] px-3 py-1 rounded-full">
                  DEVELOP · INDIVIDUAL DEVELOPMENT PLAN
                </span>
                {idp && (
                  <span className="text-[11px] font-bold text-[#FDE68A] bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-full">
                    STATUS:{" "}
                    {idp.status === "ACTIVE"
                      ? isEn ? "ACTIVE" : "AKTIF"
                      : idp.status === "COMPLETED"
                        ? isEn ? "COMPLETED" : "SELESAI"
                        : idp.status === "DRAFT"
                          ? isEn ? "DRAFT" : "DRAF"
                          : isEn ? "ARCHIVED" : "ARSIP"}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-white leading-[0.94]">
                  {isEn ? (
                    <>
                      DEVELOP YOUR <br />
                      <span className="text-[#93C5FD]">POTENTIAL.</span>
                    </>
                  ) : (
                    <>
                      KEMBANGKAN <br />
                      <span className="text-[#93C5FD]">POTENSIMU.</span>
                    </>
                  )}
                </h1>
                <p className="mt-4 text-sm text-white/70 max-w-xl leading-relaxed">
                  {isEn
                    ? "Connect career goals and skill gap analysis from MAP into concrete activities, curated training resources, milestone deadlines, mentor feedback, and verified PROVE artifacts."
                    : "Hubungkan sasaran karier dan analisis skill gap dari MAP menjadi aktivitas terukur, materi pembelajaran terkurasi, milestone, umpan balik mentor, dan bukti karya nyata di PROVE."}
                </p>
              </div>

              {idp ? (
                <div className="p-5 rounded-3xl bg-[#0F1B33]/85 backdrop-blur-xl border border-white/14 shadow-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-white/60 border-b border-white/10 pb-2">
                    <span className="flex items-center gap-1.5 font-bold text-white">
                      <Target className="h-4 w-4 text-[#93C5FD]" /> TARGET: {idp.targetCareerTitle}
                    </span>
                    <span className="flex items-center gap-1 text-[#FDE68A]">
                      <Calendar className="h-3.5 w-3.5" /> {isEn ? "DEADLINE" : "TENGGAT"}: {idp.targetEndDate}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{idp.title}</h3>
                  <p className="text-xs text-white/70 leading-relaxed">{idp.rationale}</p>

                  {idp.goals.length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase text-white/55 block">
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
                                ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                                : "border-white/18 bg-white/8 text-white/85 hover:border-[#93C5FD]"
                            }`}
                            title={g.metric}
                          >
                            {g.status === "ACHIEVED" ? <Check className="h-3 w-3" /> : <Target className="h-3 w-3 text-[#93C5FD]" />}
                            {g.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-xs space-y-2">
                  <p className="font-bold text-[#FDE68A]">
                    {targetCareerFromMap
                      ? isEn
                        ? `Ready to plan for your MAP target: ${targetCareerFromMap.title}`
                        : `Target MAP aktif terdeteksi: ${targetCareerFromMap.title}`
                      : isEn
                        ? "No active IDP yet. Choose a target career in MAP or create a custom IDP."
                        : "Belum ada IDP aktif. Anda dapat memilih target di MAP atau langsung menyusun IDP baru."}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-5 border-t border-white/10">
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                disabled={aiDraftLoading}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold tracking-wide text-[#09111F] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Bot className="h-4 w-4" />
                {aiDraftLoading
                  ? isEn ? "GENERATING..." : "MENYUSUN..."
                  : isEn ? "AI-ASSISTED IDP DRAFT" : "BANTU DRAFT DENGAN AI"}
              </button>

              <button
                type="button"
                onClick={() => setShowCreatePlanModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer transition-colors"
              >
                <Plus className="h-4 w-4 text-[#93C5FD]" />
                {idp ? (isEn ? "New IDP" : "Buat IDP Baru") : isEn ? "Create IDP" : "Buat IDP Manual"}
              </button>

              {idp && (
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/30 px-4 py-2.5 text-xs font-semibold text-[#DBEAFE] hover:bg-[#0640E5]/45 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  {isEn ? "Add Activity" : "Tambah Aktivitas"}
                </button>
              )}

              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93C5FD] hover:text-white px-2 py-2"
              >
                <Award className="h-3.5 w-3.5" /> {isEn ? "PROVE Portfolio" : "Portofolio PROVE"} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                  {isEn ? "IDP EXECUTION PROGRESS" : "PROGRES PELAKSANAAN IDP"}
                </span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  {gapAnalysis?.targetCareerId
                    ? `${isEn ? "READINESS" : "KESIAPAN"}: ${gapAnalysis.completionPercentage}%`
                    : isEn ? "ACTIVE SPRINT CYCLE" : "SIKLUS IDP AKTIF"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-3xl font-black text-white flex items-baseline gap-1.5 tabular-nums">
                    {idp?.progressPercentage || 0}%
                    <span className="text-xs font-bold text-[#FDE68A]">
                      ({completedCount}/{totalCount})
                    </span>
                  </div>
                  <p className="text-[11px] text-white/70 mt-0.5">
                    {isEn ? "Measurable IDP activity progress from database records." : "Progres aktivitas IDP terukur dari rekaman database."}
                  </p>
                </div>

                <div className="w-32 bg-white/12 rounded-full h-3 overflow-hidden border border-white/15 shrink-0">
                  <div
                    className="h-full bg-[#5B83F6] rounded-full transition-[width] duration-700"
                    style={{ width: `${idp?.progressPercentage || 0}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center pt-1">
                <div className="p-3 bg-white/8 border border-white/12 rounded-2xl">
                  <span className="text-[10px] font-bold text-white/60 block uppercase">{isEn ? "IN PROGRESS" : "BERJALAN"}</span>
                  <span className="text-xl font-black text-white tabular-nums">{inProgressCount}</span>
                </div>
                <div className="p-3 bg-emerald-500/15 border border-emerald-400/30 rounded-2xl">
                  <span className="text-[10px] font-bold text-emerald-300 block uppercase">{isEn ? "COMPLETED" : "SELESAI"}</span>
                  <span className="text-xl font-black text-emerald-200 tabular-nums">{completedCount}</span>
                </div>
                <div className="p-3 bg-[#0640E5]/28 border border-[#93C5FD]/30 rounded-2xl">
                  <span className="text-[10px] font-bold text-[#DBEAFE] block uppercase">{isEn ? "SKILL GAPS" : "CELAH SKILL"}</span>
                  <span className="text-xl font-black text-[#FDE68A] tabular-nums">
                    {gapAnalysis?.gapRecommendations.length || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Workspace Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-white/10 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("EXECUTION")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === "EXECUTION"
                ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                : "bg-white/8 text-white/75 border-white/16 hover:border-white/35"
            }`}
          >
            <Layers className={`h-3.5 w-3.5 ${activeTab === "EXECUTION" ? "text-[#0640E5]" : "text-[#93C5FD]"}`} />
            {isEn ? `Activities & Milestones (${totalCount})` : `Aktivitas & Milestone (${totalCount})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("GAP_LEARNING")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === "GAP_LEARNING"
                ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                : "bg-white/8 text-white/75 border-white/16 hover:border-white/35"
            }`}
          >
            <BookOpen className={`h-3.5 w-3.5 ${activeTab === "GAP_LEARNING" ? "text-[#0640E5]" : "text-[#93C5FD]"}`} />
            {isEn
              ? `Skill Gap & Learning (${gapAnalysis?.gapRecommendations.length || 0})`
              : `Skill Gap & Materi Belajar (${gapAnalysis?.gapRecommendations.length || 0})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("MONITORING")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === "MONITORING"
                ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                : "bg-white/8 text-white/75 border-white/16 hover:border-white/35"
            }`}
          >
            <MessageSquare className={`h-3.5 w-3.5 ${activeTab === "MONITORING" ? "text-[#0640E5]" : "text-[#93C5FD]"}`} />
            {isEn
              ? `Progress Logs & Mentor Feedback (${idp?.mentorFeedback.length || 0})`
              : `Riwayat & Feedback Mentor (${idp?.mentorFeedback.length || 0})`}
          </button>
        </div>

        {/* 4. Tab Views */}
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
          <div className="space-y-10">
            {/* Sequential Subway Track */}
            {idp.activities.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 bg-[#93C5FD] rounded-full" />
                    <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-white">
                      SUBWAY TRACK // EXECUTION TIMELINE
                    </h2>
                  </div>
                </div>

                <div className="bg-[#0F1B33]/85 backdrop-blur-xl border border-white/14 rounded-3xl p-6 overflow-x-auto shadow-xl">
                  <div className="flex items-center min-w-[650px] justify-between relative py-4 gap-4">
                    <div className="absolute top-1/2 left-8 right-8 h-1 bg-white/12 -translate-y-1/2 z-0" />
                    {idp.activities.map((act, idx) => {
                      const isDone = act.status === "COMPLETED";
                      const isCurrent = act.status === "IN_PROGRESS";
                      return (
                        <div
                          key={act.id}
                          className="relative z-10 flex flex-col items-center max-w-[180px] text-center"
                        >
                          <div
                            className={`h-11 w-11 rounded-full flex items-center justify-center font-mono font-black text-xs shadow-sm ${
                              isDone
                                ? "bg-emerald-500 text-[#09111F] ring-4 ring-emerald-500/20"
                                : isCurrent
                                  ? "bg-[#EFF6FF] text-[#09111F] ring-4 ring-[#5B83F6]/30"
                                  : "bg-[#09111F] text-white border-2 border-white/25"
                            }`}
                          >
                            {isDone ? <Check className="h-5 w-5" /> : String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="mt-3">
                            <span
                              className={`font-mono text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                isDone
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                                  : isCurrent
                                    ? "bg-[#0640E5]/35 text-[#DBEAFE] border border-[#93C5FD]/35"
                                    : "bg-white/10 text-white/65"
                              }`}
                            >
                              {act.status.replace("_", " ")}
                            </span>
                            <p className="mt-1.5 text-xs font-bold text-white line-clamp-2 leading-tight">
                              {act.title}
                            </p>
                            <span className="font-mono text-[10px] text-white/50 block mt-0.5">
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

            {/* Development Activities with PROVE Submission */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#93C5FD]" />
                  <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-white">
                    {isEn ? "DEVELOPMENT ACTIVITIES & PROVE LINKS" : "AKTIVITAS PENGEMBANGAN & BUKTI PROVE"} (
                    {idp.activities.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(true)}
                  className="text-xs font-bold text-[#93C5FD] hover:text-white hover:underline inline-flex items-center gap-1 cursor-pointer"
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
                      className={`rounded-3xl border transition-colors relative overflow-hidden bg-[#0F1B33]/85 backdrop-blur-xl shadow-xl ${
                        isCompleted
                          ? "border-emerald-400/35"
                          : isInProgress
                            ? "border-[#93C5FD]/45"
                            : "border-white/14"
                      }`}
                    >
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                          isCompleted ? "bg-emerald-400" : isInProgress ? "bg-[#5B83F6]" : "bg-white/25"
                        }`}
                      />

                      <div className="p-5 sm:p-6 pl-6 sm:pl-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#93C5FD]">
                              ACT // #{String(index + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                                act.priority === "HIGH"
                                  ? "bg-amber-500/20 text-[#FDE68A] border border-amber-400/30"
                                  : "bg-white/10 text-white/75"
                              }`}
                            >
                              {act.priority}
                            </span>
                            {act.competencyName && (
                              <span className="font-mono text-[10px] font-bold text-[#DBEAFE] bg-[#0640E5]/30 border border-[#93C5FD]/30 px-2.5 py-0.5 rounded-full">
                                {act.competencyName}
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-white/55 flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-white/45" /> {act.targetDate}
                            </span>
                          </div>

                          <h3
                            className={`text-lg font-bold tracking-tight ${
                              isCompleted
                                ? "line-through text-white/50"
                                : "text-white"
                            }`}
                          >
                            {act.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-4xl">
                            {act.description}
                          </p>

                          <div className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-start gap-2.5 text-xs text-white/75">
                            <FileText className="h-4 w-4 text-[#93C5FD] shrink-0 mt-0.5" />
                            <div>
                              <span className="font-mono text-[10px] font-bold uppercase text-white/55 block">
                                {isEn ? "SUCCESS INDICATOR:" : "INDIKATOR KEBERHASILAN:"}
                              </span>
                              <span className="font-medium text-white">
                                {act.successIndicators}
                              </span>
                            </div>
                          </div>

                          {/* Linked PROVE Evidence Pills */}
                          {act.linkedEvidence.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {act.linkedEvidence.map((ev) => (
                                <Link
                                  key={ev.id}
                                  href="/portfolio"
                                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-200 hover:border-emerald-300"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  PROVE: {ev.title} ({ev.validationStatus})
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Actions Column */}
                        <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10">
                          <div className="flex flex-wrap items-center gap-2">
                            {isCompleted ? (
                              <>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 font-mono text-[11px] font-bold text-emerald-200">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> TUNTAS
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "IN_PROGRESS")}
                                  disabled={isUpdating}
                                  className="font-mono text-[11px] text-white/60 hover:text-white underline cursor-pointer"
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
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-4 py-2 font-mono text-xs font-bold uppercase text-[#09111F] hover:bg-white cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" /> {isEn ? "Complete" : "Selesaikan"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "NOT_STARTED")}
                                  disabled={isUpdating}
                                  className="rounded-full border border-white/20 bg-white/8 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/15 cursor-pointer"
                                >
                                  {isEn ? "Pause" : "Tunda"}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(act.id, "IN_PROGRESS")}
                                disabled={isUpdating}
                                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 font-mono text-xs font-bold uppercase text-[#09111F] hover:bg-white transition-colors cursor-pointer"
                              >
                                {isEn ? "Start Activity" : "Mulai Kerjakan"} <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteActivity(act.id)}
                              disabled={isUpdating}
                              className="rounded-full border border-white/18 bg-white/6 p-2 text-white/60 hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                              title={isEn ? "Delete activity" : "Hapus aktivitas"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEvidenceTargetActivity(act)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#93C5FD]/35 bg-[#0640E5]/28 px-4 py-1.5 text-[11px] font-bold text-[#DBEAFE] hover:bg-[#0640E5]/45 transition-colors cursor-pointer"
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
          <div className="rounded-3xl border border-dashed border-white/18 p-12 sm:p-16 text-center bg-[#0F1B33]/65 space-y-4">
            <div className="h-14 w-14 rounded-full bg-[#0640E5]/28 border border-[#93C5FD]/30 text-[#93C5FD] flex items-center justify-center mx-auto">
              <Target className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {isEn ? "NO ACTIVE IDP SCHEDULED YET" : "BELUM ADA SPRINT IDP AKTIF"}
            </h2>
            <p className="text-xs sm:text-sm text-white/65 max-w-md mx-auto leading-relaxed">
              {isEn
                ? "Create your Individual Development Plan manually or auto-generate one from your MAP target career and skill gap report."
                : "Buat Individual Development Plan secara manual atau generate otomatis berdasarkan target karier MAP dan laporan skill gap Anda."}
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                disabled={aiDraftLoading}
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#09111F] cursor-pointer transition-colors"
              >
                <Bot className="h-4 w-4" />
                {isEn ? "Generate AI Blueprint" : "Generate Blueprint AI"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreatePlanModal(true)}
                className="rounded-full border border-white/20 bg-white/8 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/15 cursor-pointer transition-colors"
              >
                {isEn ? "Create IDP Manually" : "Buat IDP Manual"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("GAP_LEARNING")}
                className="rounded-full border border-white/20 bg-white/8 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-white/85 hover:bg-white/15 cursor-pointer transition-colors"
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
