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
import { KoriLoadingView } from "@/components/KoriMascot";
import { IllustrationIdpRoadmap } from "@/components/ui/KutubIllustrations";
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
    <div className="min-h-screen text-[#172033] selection:bg-[#2563EB] selection:text-white pb-24 lg:pb-16 font-sans">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-5">
        {toastMsg && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#1E40AF] flex items-center justify-between">
            <span>{toastMsg}</span>
            <button type="button" onClick={() => setToastMsg(null)} className="text-[#2563EB] hover:underline cursor-pointer">
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
        )}

        {/* Clean Frame 14 Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172554]">
              {isEn ? "Individual Action Plan (IOP)" : "Rencana Aksi IOP / IDP"}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-snug">
              {isEn
                ? "Plan short, medium, and long-term career milestones paired with skill-gap analysis and learning pathways."
                : "Susun target belajar Jangka Pendek, Menengah, dan Panjang yang terukur dengan analisis skill gap serta materi terkurasi."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGenerateAiDraft}
              disabled={aiDraftLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <Bot className="h-4 w-4" />
              {aiDraftLoading
                ? isEn ? "Generating..." : "Menyusun..."
                : isEn ? "AI IDP Draft" : "Bantu Draft AI"}
            </button>

            <button
              type="button"
              onClick={() => setShowCreatePlanModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7F7] bg-white px-4 py-2 text-xs font-semibold text-[#172554] hover:bg-[#EFF6FF] cursor-pointer transition-colors"
            >
              <Plus className="h-4 w-4 text-[#2563EB]" />
              {idp ? (isEn ? "New IDP" : "Buat IDP Baru") : isEn ? "Create IDP" : "Buat IDP"}
            </button>

            {idp && (
              <button
                type="button"
                onClick={() => setShowAddActivityModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#1E40AF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                {isEn ? "Add Activity" : "Tambah Aktivitas"}
              </button>
            )}
          </div>
        </section>

        {/* Asymmetric 12-Col Roadmap + Skill Gap Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT (7 cols): 3-Horizon Roadmap Timeline + Active Goals */}
          <section className="lg:col-span-7 kutub-notebook border-l-4 border-l-[#2563EB] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF3FC] pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#172554]">
                  {idp ? `${idp.targetCareerTitle} · ${idp.title}` : isEn ? "3-Horizon Career Roadmap" : "Peta Jalan 3 Horizon IOP"}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {idp
                    ? `${isEn ? "Target Deadline" : "Tenggat"}: ${idp.targetEndDate} · ${idp.rationale}`
                    : targetCareerFromMap
                      ? `${isEn ? "Aligned with MAP Target:" : "Selaras dengan target MAP:"} ${targetCareerFromMap.title}`
                      : isEn ? "Structured phases from foundational learning to career transition." : "Tahapan terstruktur dari fondasi keterampilan hingga kesiapan karier."}
                </p>
              </div>
              {idp && (
                <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-bold text-[#0F766E]">
                  {idp.status}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  horizon: isEn ? "Short Term" : "Jangka Pendek",
                  window: "1–3 Bulan",
                  detail:
                    idp?.activities[0]?.title ||
                    gapAnalysis?.gapRecommendations[0]?.suggestedActivityTitle ||
                    (isEn ? "Build foundational skills & RIASEC map" : "Kuasai kompetensi inti & tuntaskan asesmen"),
                  done: (idp?.activities.filter((a) => a.status === "COMPLETED").length || 0) >= 1,
                  accent: "border-[#BFDBFE] bg-[#EFF6FF]",
                  dot: "bg-[#2563EB]",
                },
                {
                  horizon: isEn ? "Medium Term" : "Jangka Menengah",
                  window: "3–12 Bulan",
                  detail:
                    idp?.activities[1]?.title ||
                    idp?.goals[0]?.title ||
                    gapAnalysis?.gapRecommendations[1]?.suggestedActivityTitle ||
                    (isEn ? "Applied projects, mentorship & proof" : "Proyek terapan, bimbingan & unggah bukti"),
                  done: (idp?.activities.filter((a) => a.status === "COMPLETED").length || 0) >= 2,
                  accent: "border-[#99F6E4] bg-[#F0FDFA]",
                  dot: "bg-[#0D9488]",
                },
                {
                  horizon: isEn ? "Long Term" : "Jangka Panjang",
                  window: "1+ Tahun",
                  detail:
                    idp?.targetCareerTitle
                      ? `${isEn ? "Readiness for" : "Kesiapan karier di bidang"} ${idp.targetCareerTitle}`
                      : targetCareerFromMap
                        ? `${isEn ? "Placement as" : "Kesiapan profesi"} ${targetCareerFromMap.title}`
                        : (isEn ? "Verified Skill Passport & placement" : "Portofolio tervalidasi mentor & karier impian"),
                  done: (idp?.progressPercentage || 0) >= 90,
                  accent: "border-[#E0E7FF] bg-[#EEF2FF]",
                  dot: "bg-[#4F46E5]",
                },
              ].map((tier) => (
                <div key={tier.horizon} className={`rounded-xl border p-3.5 space-y-1.5 ${tier.accent}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172554]">
                      <span className={`h-2.5 w-2.5 rounded-full ${tier.done ? "bg-[#0D9488]" : tier.dot}`} />
                      {tier.horizon}
                    </span>
                    <span className="text-[11px] font-mono text-[#64748B]">{tier.window}</span>
                  </div>
                  <p className="text-xs text-[#475569] leading-snug line-clamp-3">{tier.detail}</p>
                </div>
              ))}
            </div>

            {idp && idp.goals.length > 0 && (
              <div className="pt-2 border-t border-[#EDF3FC] flex flex-wrap gap-2">
                {idp.goals.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleToggleGoalStatus(g.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      g.status === "ACHIEVED"
                        ? "border-[#99F6E4] bg-[#CCFBF1] text-[#0F766E]"
                        : "border-[#DCE7F7] bg-[#F4F8FF] text-[#172554] hover:border-[#2563EB]"
                    }`}
                    title={g.metric}
                  >
                    {g.status === "ACHIEVED" ? <Check className="h-3 w-3" /> : <Target className="h-3 w-3 text-[#2563EB]" />}
                    {g.title}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* RIGHT (5 cols): Execution Meters + Quick Gap / Learning Preview */}
          <aside className="lg:col-span-5 kutub-card p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-28 h-24 shrink-0 rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-1.5 flex items-center justify-center">
                <IllustrationIdpRoadmap className="w-full h-full" />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <h2 className="text-sm font-bold text-[#172554]">
                  {isEn ? "Execution & Skill Gap" : "Status Eksekusi & Skill Gap"}
                </h2>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-[#F4F8FF] border border-[#DCE7F7] rounded-lg">
                    <span className="text-[10px] font-bold text-[#64748B] block">AKTIF</span>
                    <span className="text-base font-extrabold text-[#172554] tabular-nums">{inProgressCount}</span>
                  </div>
                  <div className="p-2 bg-[#F0FDFA] border border-[#CCFBF1] rounded-lg">
                    <span className="text-[10px] font-bold text-[#0F766E] block">SELESAI</span>
                    <span className="text-base font-extrabold text-[#0D9488] tabular-nums">{completedCount}</span>
                  </div>
                  <div className="p-2 bg-[#EFF6FF] border border-[#DBEAFE] rounded-lg">
                    <span className="text-[10px] font-bold text-[#2563EB] block">PROGRES</span>
                    <span className="text-base font-extrabold text-[#172554] tabular-nums">{idp?.progressPercentage || 0}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EDF3FC] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#172554]">
                  {isEn ? "Curated Learning Resources" : "Materi Belajar Tersedia"} ({learningResources.length})
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("GAP_LEARNING")}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  {isEn ? "Open Catalog →" : "Lihat Semua →"}
                </button>
              </div>
              {learningResources.slice(0, 2).map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] hover:border-[#2563EB] px-3 py-2 text-xs transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#172554] truncate">{res.title}</span>
                    <span className="text-[10px] font-mono text-[#2563EB] shrink-0">{res.estimatedHours}j</span>
                  </div>
                  <span className="text-[11px] text-[#64748B] truncate block">
                    {res.competencyName} · {res.provider}
                  </span>
                </a>
              ))}
            </div>
          </aside>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#DCE7F7] pb-3">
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
          /* Dense Actionable Blueprint & 3-Step IDP Setup Workflow */
          <div className="space-y-5">
            <div className="kutub-card p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Target className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#172554]">
                    {isEn ? "Launch Your Actionable IOP Roadmap" : "Mulai Rencana Aksi IDP Pertamamu"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {targetCareerFromMap
                      ? isEn
                        ? `Target MAP detected: ${targetCareerFromMap.title}. Generate structured weekly milestones aligned with your competency gaps.`
                        : `Target MAP terdeteksi: ${targetCareerFromMap.title}. Susun draft aktivitas otomatis atau buat roadmap mingguan secara manual.`
                      : isEn
                        ? "Create an Individual Development Plan manually or auto-generate milestones tailored to your career goals."
                        : "Susun Individual Development Plan manual atau buat otomatis berdasarkan analisis celah kompetensi dan aspirasi profesimu."}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleGenerateAiDraft}
                  disabled={aiDraftLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
                >
                  <Bot className="h-4 w-4" />
                  {isEn ? "Generate AI Blueprint" : "Generate Blueprint AI"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreatePlanModal(true)}
                  className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-4 py-2.5 text-xs font-semibold text-[#172554] hover:bg-[#EFF6FF] cursor-pointer transition-colors"
                >
                  {isEn ? "Create Manually" : "Buat Manual"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("GAP_LEARNING")}
                  className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#1E40AF] hover:bg-[#DBEAFE] cursor-pointer transition-colors"
                >
                  {isEn ? "Skill Gap & Resources" : "Materi & Gap"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  step: "01",
                  title: isEn ? "Align Career Target" : "Selaraskan Target Karier",
                  desc: targetCareerFromMap
                    ? `${isEn ? "Target:" : "Target aktif:"} ${targetCareerFromMap.title}`
                    : isEn ? "Pick an occupation in Career Map to unlock skill gap weights." : "Pilih profesi di Peta Eksplorasi untuk analisis celah kompetensi.",
                  href: "/career-map",
                  cta: isEn ? "Open Career Map →" : "Peta Eksplorasi →",
                },
                {
                  step: "02",
                  title: isEn ? "Complete Learning Milestones" : "Eksekusi Aktivitas Belajar",
                  desc: `${learningResources.length} ${isEn ? "curated modules ready across Python, SQL, UI/UX, and Soft Skills." : "materi terkurasi siap dipelajari di tab Skill Gap."}`,
                  href: "/assessments",
                  cta: isEn ? "View Assessments →" : "Cek Asesmen →",
                },
                {
                  step: "03",
                  title: isEn ? "Document Proof in PROVE" : "Dokumentasi ke Skill Passport",
                  desc: isEn ? "Attach certificates or project artifacts for mentor verification." : "Unggah hasil proyek & sertifikat agar divalidasi mentor resmi.",
                  href: "/portfolio",
                  cta: isEn ? "Skill Passport →" : "Skill Passport →",
                },
              ].map((card) => (
                <div key={card.step} className="kutub-card p-5 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <span className="inline-flex rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#2563EB]">
                      STEP {card.step}
                    </span>
                    <h3 className="text-sm font-bold text-[#172554]">{card.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{card.desc}</p>
                  </div>
                  <Link href={card.href} className="text-xs font-bold text-[#2563EB] hover:underline">
                    {card.cta}
                  </Link>
                </div>
              ))}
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
