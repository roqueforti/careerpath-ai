"use client";

import React, { useState } from "react";
import { X, UploadCloud, Plus, Trash2, CheckCircle2 } from "lucide-react";

export interface CompetencyOption {
  id: string;
  name: string;
  code: string;
  category: string;
}

export interface OccupationOption {
  id: string;
  title: string;
  category: string;
}

export interface IdpGoalDraft {
  id: string;
  title: string;
  targetCompetency?: string;
  metric: string;
  status: "ACTIVE" | "ACHIEVED";
}

interface AddActivityModalProps {
  open: boolean;
  planId: string;
  competencies: CompetencyOption[];
  isEn: boolean;
  onClose: () => void;
  onCreated: () => Promise<void>;
}

export function AddActivityModal({
  open,
  planId,
  competencies,
  isEn,
  onClose,
  onCreated,
}: AddActivityModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [targetDate, setTargetDate] = useState("2026-12-31");
  const [competencyId, setCompetencyId] = useState("");
  const [successIndicators, setSuccessIndicators] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/idp/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          title: title.trim(),
          description: description.trim(),
          priority,
          targetDate,
          competencyId: competencyId || null,
          successIndicators: successIndicators.trim() || "Artefak portofolio atau sertifikat terunggah di PROVE",
        }),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        setSuccessIndicators("");
        setCompetencyId("");
        await onCreated();
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172554]/35 backdrop-blur-xs p-4 text-[#172033]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl bg-white p-7 sm:p-8 shadow-2xl border border-[#E2E8F0] space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#172033]">
              {isEn ? "ADD DEVELOPMENT ACTIVITY" : "TAMBAH AKTIVITAS PENGEMBANGAN"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#172033] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "ACTIVITY TITLE" : "JUDUL AKTIVITAS"}
            </label>
            <input
              type="text"
              required
              placeholder="Misal: Membangun REST API dengan FastAPI & Scikit-Learn"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "TARGET COMPETENCY" : "KOMPETENSI TERKAIT"}
            </label>
            <select
              value={competencyId}
              onChange={(e) => setCompetencyId(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] focus:bg-white focus:outline-none"
            >
              <option value="">{isEn ? "-- Optional Competency Link --" : "-- Opsional: Pilih Kompetensi --"}</option>
              {competencies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "EXECUTION DESCRIPTION" : "DESKRIPSI LANGKAH EKSEKUSI"}
            </label>
            <textarea
              required
              rows={3}
              placeholder="Rincian modul, praktik proyek, dan standar keluaran..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
                {isEn ? "PRIORITY" : "PRIORITAS"}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as "HIGH" | "MEDIUM" | "LOW")}
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033]"
              >
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
                {isEn ? "DEADLINE" : "TENGGAT SELESAI"}
              </label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "EVIDENCE / SUCCESS INDICATOR" : "INDIKATOR BUKTI KEBERHASILAN"}
            </label>
            <input
              type="text"
              placeholder="Misal: Repositori GitHub atau sertifikat terunggah di PROVE"
              value={successIndicators}
              onChange={(e) => setSuccessIndicators(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            {isEn ? "Cancel" : "Batal"}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (isEn ? "Saving..." : "Menyimpan...") : isEn ? "Save Activity" : "Simpan Aktivitas"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface SubmitEvidenceModalProps {
  activity: {
    id: string;
    title: string;
    competencyId?: string | null;
    competencyName?: string | null;
  } | null;
  competencies: CompetencyOption[];
  isEn: boolean;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}

export function SubmitEvidenceModal({
  activity,
  competencies,
  isEn,
  onClose,
  onSubmitted,
}: SubmitEvidenceModalProps) {
  const [evidenceTitle, setEvidenceTitle] = useState(activity ? `Bukti: ${activity.title}` : "");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [portfolioCategory, setPortfolioCategory] = useState<
    "PROJECT" | "CERTIFICATE" | "EXPERIENCE" | "ORGANIZATION" | "WRITING"
  >("PROJECT");
  const [portfolioDescription, setPortfolioDescription] = useState("");
  const [competencyId, setCompetencyId] = useState(activity?.competencyId || "");
  const [markCompleted, setMarkCompleted] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!activity) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activity || !evidenceTitle.trim() || !evidenceUrl.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/idp/activities/${activity.id}/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evidenceTitle: evidenceTitle.trim(),
          evidenceUrl: evidenceUrl.trim(),
          portfolioCategory,
          portfolioDescription: portfolioDescription.trim(),
          competencyId: competencyId || null,
          markActivityCompleted: markCompleted,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengirim bukti.");
        return;
      }
      await onSubmitted();
      onClose();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172554]/35 backdrop-blur-xs p-4 text-[#172033]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl bg-white p-7 sm:p-8 shadow-2xl border border-[#E2E8F0] space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-[#2563EB]" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#172033]">
              {isEn ? "SUBMIT EVIDENCE TO PROVE" : "KIRIM BUKTI PENGEMBANGAN KE PROVE"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#172033] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-3 text-xs">
          <span className="font-mono text-[10px] uppercase font-bold text-[#2563EB] block">
            {isEn ? "LINKED IDP ACTIVITY" : "AKTIVITAS IDP TERKAIT"}
          </span>
          <p className="font-bold text-[#172033]">{activity.title}</p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        <div className="space-y-3.5 text-xs">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "EVIDENCE / ARTIFACT TITLE" : "JUDUL BUKTI / ARTEFAK"}
            </label>
            <input
              type="text"
              required
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "ARTIFACT / REPOSITORY / CERTIFICATE URL" : "TAUTAN ARTEFAK / REPOSITORI / SERTIFIKAT"}
            </label>
            <input
              type="url"
              required
              placeholder="https://github.com/username/project-repo"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
                {isEn ? "PORTFOLIO CATEGORY" : "KATEGORI PORTOFOLIO"}
              </label>
              <select
                value={portfolioCategory}
                onChange={(e) =>
                  setPortfolioCategory(
                    e.target.value as "PROJECT" | "CERTIFICATE" | "EXPERIENCE" | "ORGANIZATION" | "WRITING"
                  )
                }
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033]"
              >
                <option value="PROJECT">PROJECT</option>
                <option value="CERTIFICATE">CERTIFICATE</option>
                <option value="EXPERIENCE">EXPERIENCE</option>
                <option value="ORGANIZATION">ORGANIZATION</option>
                <option value="WRITING">WRITING</option>
              </select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
                {isEn ? "COMPETENCY PROVED" : "KOMPETENSI DIBUKTIKAN"}
              </label>
              <select
                value={competencyId}
                onChange={(e) => setCompetencyId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033]"
              >
                <option value="">{isEn ? "-- Select Competency --" : "-- Pilih Kompetensi --"}</option>
                {competencies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "CONTEXT / OUTCOME SUMMARY" : "RINGKASAN HASIL PENGEMBANGAN"}
            </label>
            <textarea
              rows={2}
              placeholder="Jelaskan hasil implementasi atau capaian pembelajaran dari aktivitas ini..."
              value={portfolioDescription}
              onChange={(e) => setPortfolioDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#475569] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={markCompleted}
              onChange={(e) => setMarkCompleted(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#2563EB]"
            />
            {isEn
              ? "Mark this IDP activity as COMPLETED upon submission"
              : "Sekaligus tandai aktivitas IDP ini sebagai TUNTAS (COMPLETED)"}
          </label>
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            {isEn ? "Cancel" : "Batal"}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {submitting
              ? isEn ? "Submitting..." : "Mengirim..."
              : isEn ? "Submit to PROVE" : "Kirim ke PROVE"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface CreatePlanModalProps {
  open: boolean;
  defaultTargetCareerId: string;
  targetCareerOptions: OccupationOption[];
  suggestedGapActivities: Array<{
    competencyId: string;
    title: string;
    description: string;
    successIndicators: string;
  }>;
  isEn: boolean;
  onClose: () => void;
  onCreated: () => Promise<void>;
}

export function CreatePlanModal({
  open,
  defaultTargetCareerId,
  targetCareerOptions,
  suggestedGapActivities,
  isEn,
  onClose,
  onCreated,
}: CreatePlanModalProps) {
  const [targetCareerId, setTargetCareerId] = useState(
    defaultTargetCareerId || targetCareerOptions[0]?.id || ""
  );
  const [title, setTitle] = useState("");
  const [rationale, setRationale] = useState("");
  const [targetEndDate, setTargetEndDate] = useState("2026-12-31");
  const [goals, setGoals] = useState<IdpGoalDraft[]>([
    {
      id: "g-1",
      title: isEn ? "Close critical competency gaps" : "Menutup kesenjangan kompetensi kritikal",
      metric: isEn ? "At least 2 verified artifacts in PROVE" : "Minimal 2 bukti karya terverifikasi di PROVE",
      status: "ACTIVE",
    },
  ]);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalMetric, setNewGoalMetric] = useState("");
  const [includeGapActivities, setIncludeGapActivities] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  function addGoal() {
    if (!newGoalTitle.trim()) return;
    setGoals((prev) => [
      ...prev,
      {
        id: `g-${Date.now()}`,
        title: newGoalTitle.trim(),
        metric: newGoalMetric.trim() || "Tercapai sebelum tenggat IDP",
        status: "ACTIVE",
      },
    ]);
    setNewGoalTitle("");
    setNewGoalMetric("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!targetCareerId || !title.trim()) return;

    setSubmitting(true);
    try {
      const initialActivities =
        includeGapActivities && suggestedGapActivities.length > 0
          ? suggestedGapActivities.slice(0, 4).map((g) => ({
              title: g.title,
              description: g.description,
              priority: "HIGH" as const,
              targetDate: targetEndDate,
              competencyId: g.competencyId,
              successIndicators: g.successIndicators,
            }))
          : [
              {
                title: isEn ? "Core Competency Mastery & Portfolio Project" : "Penguasaan Kompetensi Inti & Proyek Portofolio",
                description:
                  rationale.trim() ||
                  "Pelajari kompetensi utama profesi target dan unggah bukti karya di PROVE.",
                priority: "HIGH" as const,
                targetDate: targetEndDate,
                competencyId: null,
                successIndicators: "Artefak proyek terunggah dan divalidasi di PROVE",
              },
            ];

      const res = await fetch("/api/idp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetCareerId,
          title: title.trim(),
          rationale: rationale.trim() || "Rencana pengembangan kompetensi terarah berbasis skill gap.",
          targetEndDate,
          goals,
          activities: initialActivities,
        }),
      });

      if (res.ok) {
        await onCreated();
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172554]/35 backdrop-blur-xs p-4 text-[#172033]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-7 sm:p-8 shadow-2xl border border-[#E2E8F0] space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#172033]">
            {isEn ? "CREATE STRUCTURED IDP" : "BUAT INDIVIDUAL DEVELOPMENT PLAN BARU"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#172033] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "TARGET OCCUPATION (FROM MAP)" : "TARGET KARIER (DARI MODUL MAP)"}
            </label>
            <select
              value={targetCareerId}
              onChange={(e) => setTargetCareerId(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033]"
            >
              {targetCareerOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title} ({o.category})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
                {isEn ? "IDP TITLE" : "JUDUL RENCANA IDP"}
              </label>
              <input
                type="text"
                required
                placeholder="Misal: Roadmap Akselerasi Data Scientist Semester Genap"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
                {isEn ? "TARGET END DATE" : "TENGGAT AKHIR"}
              </label>
              <input
                type="date"
                required
                value={targetEndDate}
                onChange={(e) => setTargetEndDate(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#64748B] block mb-1">
              {isEn ? "STRATEGIC RATIONALE" : "RASIONALISASI & FOKUS PENGEMBANGAN"}
            </label>
            <textarea
              rows={2}
              placeholder="Fokus utama pengembangan semester ini..."
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs focus:border-[#2563EB] bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Development Goals */}
          <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="font-mono text-[10px] uppercase font-bold text-[#2563EB]">
              {isEn ? "DEVELOPMENT GOALS" : "SASARAN PENGEMBANGAN (GOALS)"}
            </p>
            <div className="space-y-1.5">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E2E8F0] px-3 py-2"
                >
                  <div>
                    <p className="font-bold text-[#172033]">{g.title}</p>
                    <p className="text-[11px] text-[#64748B]">{g.metric}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGoals((prev) => prev.filter((item) => item.id !== g.id))}
                    className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                placeholder={isEn ? "New goal title..." : "Sasaran baru..."}
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-white text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
              <input
                type="text"
                placeholder={isEn ? "Success metric..." : "Indikator terukur..."}
                value={newGoalMetric}
                onChange={(e) => setNewGoalMetric(e.target.value)}
                className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-white text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="button"
                onClick={addGoal}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-xs font-bold text-[#2563EB] hover:bg-[#DBEAFE] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {suggestedGapActivities.length > 0 && (
            <label className="flex items-center gap-2 text-xs font-semibold text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={includeGapActivities}
                onChange={(e) => setIncludeGapActivities(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#2563EB]"
              />
              {isEn
                ? `Pre-populate ${Math.min(4, suggestedGapActivities.length)} activities automatically from Skill Gap Analysis`
                : `Otomatis tambahkan ${Math.min(4, suggestedGapActivities.length)} aktivitas dari hasil Analisis Skill Gap`}
            </label>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            {isEn ? "Cancel" : "Batal"}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (isEn ? "Creating..." : "Membuat...") : isEn ? "Activate IDP" : "Aktifkan IDP"}
          </button>
        </div>
      </form>
    </div>
  );
}
