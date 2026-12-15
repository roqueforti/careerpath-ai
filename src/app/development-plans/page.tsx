"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Target,
  Plus,
  Sparkles,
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
      <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#09090b] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#0F7680] border-t-transparent" />
          <span className="font-mono text-xs uppercase tracking-widest text-stone-500 font-bold">
            {isEn ? "Synchronizing DEVELOP Workspace..." : "Memuat Ruang Kerja DEVELOP..."}
          </span>
        </div>
      </div>
    );
  }

  const completedCount = idp?.activities.filter((a) => a.status === "COMPLETED").length || 0;
  const inProgressCount = idp?.activities.filter((a) => a.status === "IN_PROGRESS").length || 0;
  const totalCount = idp?.activities.length || 0;

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#09090b] text-[#24262D] dark:text-stone-100 selection:bg-[#0F7680] selection:text-white pb-16 font-sans">
      {/* 1. Telemetry Strip */}
      <div className="border-b border-[#163554] bg-[#0A2540] text-white overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-6 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-300 items-center">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#20A4B0] animate-pulse" />
            MODUL DEVELOP // INDIVIDUAL DEVELOPMENT PLAN
          </span>
          <span className="text-slate-600">/</span>
          <span className="flex items-center gap-1 text-[#5EEAD4]">
            <Zap className="h-3.5 w-3.5" />
            {idp?.targetCareerTitle || targetCareerFromMap?.title || "PERSONALIZED ROADMAP"}
          </span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span>MILESTONES: {idp?.milestones.length || 0}</span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span className="flex items-center gap-1 text-stone-900 dark:text-white">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> PROVE EVIDENCE LINKED
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {toastMsg && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs font-semibold text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 flex items-center justify-between">
            <span>{toastMsg}</span>
            <button type="button" onClick={() => setToastMsg(null)} className="underline cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* 2. Editorial Masthead */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800 pb-8 lg:pb-0 lg:pr-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-stone-900 text-white dark:bg-white dark:text-stone-950 px-2.5 py-1 rounded">
                  DEVELOP // COMPETENCY ACCELERATION
                </span>
                {idp && (
                  <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 px-2.5 py-1 rounded">
                    STATUS: {idp.status}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-stone-950 dark:text-white leading-[0.94]">
                  DEVELOP YOUR <br />
                  <span className="text-[#0F7680] underline decoration-[#B0D8F9] underline-offset-8">
                    POTENTIAL.
                  </span>
                </h1>
                <p className="mt-4 text-sm text-stone-600 dark:text-stone-400 max-w-xl leading-relaxed">
                  {isEn
                    ? "Connect career goals and skill gap analysis from MAP into concrete activities, curated training resources, milestone deadlines, mentor feedback, and verified PROVE artifacts."
                    : "Hubungkan sasaran karier dan analisis skill gap dari MAP menjadi aktivitas terukur, materi pembelajaran terkurasi, milestone, umpan balik mentor, dan bukti karya nyata di PROVE."}
                </p>
              </div>

              {idp ? (
                <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-stone-500 border-b border-stone-100 dark:border-stone-800 pb-2">
                    <span className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-white">
                      <Target className="h-4 w-4 text-[#0F7680]" /> TARGET: {idp.targetCareerTitle}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {isEn ? "DEADLINE" : "TENGGAT"}: {idp.targetEndDate}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-stone-950 dark:text-white">{idp.title}</h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">{idp.rationale}</p>

                  {idp.goals.length > 0 && (
                    <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase text-stone-400 block">
                        {isEn ? "DEVELOPMENT GOALS (CLICK TO TOGGLE)" : "SASARAN PENGEMBANGAN"}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {idp.goals.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => handleToggleGoalStatus(g.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                              g.status === "ACHIEVED"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                                : "border-[#E4E7EC] bg-stone-50 text-stone-700 hover:border-[#0F7680] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                            }`}
                            title={g.metric}
                          >
                            {g.status === "ACHIEVED" ? <Check className="h-3 w-3" /> : <Target className="h-3 w-3 text-[#0F7680]" />}
                            {g.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs space-y-2">
                  <p className="font-bold text-amber-900 dark:text-amber-200">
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

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-5 border-t border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                disabled={aiDraftLoading}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F7680] px-5 py-2.5 text-xs font-black tracking-wide uppercase text-white hover:bg-[#0A5A62] transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {aiDraftLoading
                  ? isEn ? "GENERATING..." : "MENYUSUN..."
                  : isEn ? "AI-ASSISTED IDP DRAFT" : "BANTU DRAFT DENGAN AI"}
              </button>

              <button
                type="button"
                onClick={() => setShowCreatePlanModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-900 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-white cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#0F7680]" />
                {idp ? (isEn ? "New IDP" : "Buat IDP Baru") : isEn ? "Create IDP" : "Buat IDP Manual"}
              </button>

              {idp && (
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#0A2540] bg-[#0A2540] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F7680] hover:border-[#0F7680] transition-colors cursor-pointer dark:bg-white dark:text-[#0A2540]"
                >
                  <Plus className="h-4 w-4" />
                  {isEn ? "Add Activity" : "Tambah Aktivitas"}
                </button>
              )}

              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E677B] hover:text-[#0F7680] dark:text-stone-400 px-2 py-2"
              >
                <Award className="h-3.5 w-3.5" /> PROVE Portfolio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Imagery & Progress Console */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="relative h-72 sm:h-88 rounded-3xl overflow-hidden border border-stone-200/90 dark:border-stone-800 shadow-xl group">
              <Image
                src="/students_collaborating_floor.jpg"
                alt="Students collaborating on development roadmap"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />

              <div className="absolute top-4 left-4 bg-stone-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white font-mono text-[11px] font-bold flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {gapAnalysis?.targetCareerId
                  ? `READINESS: ${gapAnalysis.completionPercentage}%`
                  : "ACTIVE SPRINT CYCLE"}
              </div>

              <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-4 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-lg flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                    IDP EXECUTION PROGRESS
                  </span>
                  <div className="text-3xl font-black text-stone-950 dark:text-white flex items-baseline gap-1.5">
                    {idp?.progressPercentage || 0}%
                    <span className="text-xs font-bold text-emerald-600">
                      ({completedCount}/{totalCount})
                    </span>
                  </div>
                </div>

                <div className="w-32 bg-stone-100 dark:bg-stone-800 rounded-full h-3 overflow-hidden border border-stone-200 dark:border-stone-700">
                  <div
                    className="h-full bg-[#0F7680] rounded-full transition-all duration-700"
                    style={{ width: `${idp?.progressPercentage || 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4 text-center">
              <div className="p-3 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl">
                <span className="font-mono text-[10px] text-stone-500 block uppercase">IN PROGRESS</span>
                <span className="text-xl font-black text-stone-900 dark:text-white">{inProgressCount}</span>
              </div>
              <div className="p-3 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl">
                <span className="font-mono text-[10px] text-emerald-600 block uppercase">COMPLETED</span>
                <span className="text-xl font-black text-emerald-600">{completedCount}</span>
              </div>
              <div className="p-3 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl">
                <span className="font-mono text-[10px] text-stone-500 block uppercase">GAP SKILLS</span>
                <span className="text-xl font-black text-[#0F7680]">
                  {gapAnalysis?.gapRecommendations.length || 0}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Workspace Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-stone-200 dark:border-stone-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("EXECUTION")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold border transition-all cursor-pointer ${
              activeTab === "EXECUTION"
                ? "bg-[#0A2540] text-white border-[#0A2540] dark:bg-white dark:text-[#0A2540]"
                : "bg-white text-stone-700 border-stone-200 hover:border-stone-950 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-[#0F7680]" />
            {isEn ? `Activities & Milestones (${totalCount})` : `Aktivitas & Milestone (${totalCount})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("GAP_LEARNING")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold border transition-all cursor-pointer ${
              activeTab === "GAP_LEARNING"
                ? "bg-[#0A2540] text-white border-[#0A2540] dark:bg-white dark:text-[#0A2540]"
                : "bg-white text-stone-700 border-stone-200 hover:border-stone-950 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-[#0F7680]" />
            {isEn
              ? `Skill Gap & Learning (${gapAnalysis?.gapRecommendations.length || 0})`
              : `Skill Gap & Materi Belajar (${gapAnalysis?.gapRecommendations.length || 0})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("MONITORING")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold border transition-all cursor-pointer ${
              activeTab === "MONITORING"
                ? "bg-[#0A2540] text-white border-[#0A2540] dark:bg-white dark:text-[#0A2540]"
                : "bg-white text-stone-700 border-stone-200 hover:border-stone-950 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#0F7680]" />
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
                <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 bg-[#0F7680] rounded-full" />
                    <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
                      SUBWAY TRACK // EXECUTION TIMELINE
                    </h2>
                  </div>
                </div>

                <div className="bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 rounded-3xl p-6 overflow-x-auto shadow-2xs">
                  <div className="flex items-center min-w-[650px] justify-between relative py-4 gap-4">
                    <div className="absolute top-1/2 left-8 right-8 h-1 bg-stone-200 dark:bg-stone-800 -translate-y-1/2 z-0" />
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
                                ? "bg-emerald-600 text-white ring-4 ring-emerald-100 dark:ring-emerald-950"
                                : isCurrent
                                  ? "bg-[#0F7680] text-white ring-4 ring-[#E0EEFA] dark:ring-[#0F7680]/30"
                                  : "bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 border-2 border-stone-300 dark:border-stone-600"
                            }`}
                          >
                            {isDone ? <Check className="h-5 w-5" /> : String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="mt-3">
                            <span
                              className={`font-mono text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                isDone
                                  ? "bg-emerald-100 text-emerald-800"
                                  : isCurrent
                                    ? "bg-[#E0EEFA] text-[#0F7680]"
                                    : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                              }`}
                            >
                              {act.status.replace("_", " ")}
                            </span>
                            <p className="mt-1 text-xs font-bold text-stone-900 dark:text-white line-clamp-2 leading-tight">
                              {act.title}
                            </p>
                            <span className="font-mono text-[10px] text-stone-400 block mt-0.5">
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
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#0F7680]" />
                  <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
                    {isEn ? "DEVELOPMENT ACTIVITIES & PROVE LINKS" : "AKTIVITAS PENGEMBANGAN & BUKTI PROVE"} (
                    {idp.activities.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(true)}
                  className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1 cursor-pointer"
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
                      className={`rounded-3xl border transition-all relative overflow-hidden bg-white dark:bg-stone-900 shadow-2xs ${
                        isCompleted
                          ? "border-emerald-200 dark:border-emerald-900/60"
                          : isInProgress
                            ? "border-[#0F7680]/50 dark:border-[#0F7680]/60"
                            : "border-[#E4E7EC] dark:border-stone-800"
                      }`}
                    >
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-2 ${
                          isCompleted ? "bg-emerald-500" : isInProgress ? "bg-[#0F7680]" : "bg-stone-300"
                        }`}
                      />

                      <div className="p-5 sm:p-6 pl-6 sm:pl-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-black uppercase tracking-wider text-stone-400">
                              ACT // #{String(index + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                                act.priority === "HIGH"
                                  ? "bg-[#FAF4E0] text-[#7A5200] border border-[#F0DC9B]"
                                  : "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
                              }`}
                            >
                              {act.priority}
                            </span>
                            {act.competencyName && (
                              <span className="font-mono text-[10px] font-bold text-stone-700 bg-stone-100 dark:bg-stone-800 dark:text-stone-200 px-2.5 py-0.5 rounded-full">
                                {act.competencyName}
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-stone-500 flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-stone-400" /> {act.targetDate}
                            </span>
                          </div>

                          <h3
                            className={`text-lg font-black tracking-tight ${
                              isCompleted
                                ? "line-through text-stone-400"
                                : "text-stone-950 dark:text-white"
                            }`}
                          >
                            {act.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-4xl">
                            {act.description}
                          </p>

                          <div className="rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-3 flex items-start gap-2.5 text-xs text-stone-700 dark:text-stone-300">
                            <FileText className="h-4 w-4 text-[#0F7680] shrink-0 mt-0.5" />
                            <div>
                              <span className="font-mono text-[10px] font-black uppercase text-stone-500 block">
                                {isEn ? "SUCCESS INDICATOR:" : "INDIKATOR KEBERHASILAN:"}
                              </span>
                              <span className="font-medium text-stone-900 dark:text-stone-200">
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
                                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-bold text-emerald-800 hover:border-emerald-500 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  PROVE: {ev.title} ({ev.validationStatus})
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Actions Column */}
                        <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-100 dark:border-stone-800">
                          <div className="flex flex-wrap items-center gap-2">
                            {isCompleted ? (
                              <>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-2 font-mono text-[11px] font-black text-emerald-800">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> TUNTAS
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "IN_PROGRESS")}
                                  disabled={isUpdating}
                                  className="font-mono text-[11px] text-stone-500 hover:text-stone-900 underline cursor-pointer"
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
                                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 font-mono text-xs font-black uppercase text-white hover:bg-emerald-700 cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" /> {isEn ? "Complete" : "Selesaikan"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(act.id, "NOT_STARTED")}
                                  disabled={isUpdating}
                                  className="rounded-full border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 cursor-pointer"
                                >
                                  {isEn ? "Pause" : "Tunda"}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(act.id, "IN_PROGRESS")}
                                disabled={isUpdating}
                                className="inline-flex items-center gap-2 rounded-full bg-[#0A2540] px-4 py-2 font-mono text-xs font-black uppercase text-white hover:bg-[#0F7680] transition-colors cursor-pointer dark:bg-white dark:text-[#0A2540]"
                              >
                                {isEn ? "Start Activity" : "Mulai Kerjakan"} <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteActivity(act.id)}
                              disabled={isUpdating}
                              className="rounded-full border border-stone-200 p-2 text-stone-400 hover:border-red-600 hover:text-red-600 dark:border-stone-700 cursor-pointer"
                              title={isEn ? "Delete activity" : "Hapus aktivitas"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEvidenceTargetActivity(act)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#B0D8F9] bg-[#E0EEFA] px-4 py-1.5 text-[11px] font-bold text-[#0F7680] hover:bg-[#0F7680] hover:text-white transition-colors cursor-pointer dark:border-[#0F7680]/40 dark:bg-[#0F7680]/20 dark:text-[#5EEAD4]"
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
          <div className="rounded-3xl border-2 border-dashed border-stone-300 dark:border-stone-700 p-12 sm:p-16 text-center bg-white dark:bg-stone-900 space-y-4">
            <div className="h-14 w-14 rounded-full bg-[#E0EEFA] text-[#0F7680] flex items-center justify-center mx-auto">
              <Target className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-stone-950 dark:text-white">
              {isEn ? "NO ACTIVE IDP SCHEDULED YET" : "BELUM ADA SPRINT IDP AKTIF"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
              {isEn
                ? "Create your Individual Development Plan manually or auto-generate one from your MAP target career and skill gap report."
                : "Buat Individual Development Plan secara manual atau generate otomatis berdasarkan target karier MAP dan laporan skill gap Anda."}
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                disabled={aiDraftLoading}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F7680] px-6 py-3 font-mono text-xs font-black uppercase tracking-wider text-white hover:bg-[#0A5A62] cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {isEn ? "Generate AI Blueprint" : "Generate Blueprint AI"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreatePlanModal(true)}
                className="rounded-full border border-stone-300 bg-white px-6 py-3 font-mono text-xs font-black uppercase tracking-wider text-stone-900 hover:border-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white cursor-pointer"
              >
                {isEn ? "Create IDP Manually" : "Buat IDP Manual"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("GAP_LEARNING")}
                className="rounded-full border border-stone-300 bg-stone-50 px-6 py-3 font-mono text-xs font-black uppercase tracking-wider text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white cursor-pointer"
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
