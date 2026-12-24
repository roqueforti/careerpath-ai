"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Star,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";
import { MentoringRequestEntry } from "./MentorDirectorySection";

interface MentorProfileData {
  id: string;
  name: string;
  mentorCategory: "GURU_BK" | "DOSEN" | "ALUMNI" | "PRAKTISI_INDUSTRI" | "KONSELOR";
  headline: string;
  organization: string;
  expertise: string;
  yearsExperience: number;
  availabilityStatus: "OPEN" | "LIMITED" | "CLOSED";
  maxMentees: number;
}

interface MenteeDetailData {
  id: string;
  name: string;
  educationLevel: string;
  careerStage: string;
  careerMaturity: string;
  careerMaturityScore: number;
  schoolName?: string | null;
  studyProgram?: string | null;
  targetCareerTitle?: string | null;
  assessmentSummaries: Array<{
    assessmentType: string;
    primaryDimension: string;
    secondaryDimension?: string | null;
    summary: string;
  }>;
  activeIdp: {
    id: string;
    title: string;
    rationale: string;
    progressPercentage: number;
    targetEndDate: string;
    activities: Array<{
      id: string;
      title: string;
      priority: string;
      status: string;
      targetDate: string;
    }>;
  } | null;
  evidenceList: Array<{
    id: string;
    title: string;
    fileUrl: string;
    evidenceCategory: string;
    validationStatus: string;
    reviewFeedback?: string | null;
    portfolioTitle?: string | null;
    competencyName?: string | null;
  }>;
}

export function MentorProfileSettingsCard({
  isEn,
  onUpdated,
}: {
  isEn: boolean;
  onUpdated: () => Promise<void>;
}) {
  const [profile, setProfile] = useState<MentorProfileData | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const res = await fetch("/api/mentor/profile");
      if (!cancelled && res.ok) {
        const json = await res.json();
        setProfile(json.profile ?? null);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!profile) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch("/api/mentor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        setEditing(false);
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm text-[#172033] space-y-4">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">MENTOR PROFILE</span>
          <h3 className="text-base font-bold text-[#172033]">{profile.headline}</h3>
        </div>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 px-3.5 py-1.5 text-xs font-semibold text-[#172033] cursor-pointer transition-colors"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" />
          {editing ? (isEn ? "Cancel" : "Batal") : isEn ? "Edit Profile" : "Atur Profil"}
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Peran Stakeholder</label>
            <select
              value={profile.mentorCategory}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  mentorCategory: e.target.value as MentorProfileData["mentorCategory"],
                })
              }
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="GURU_BK">Guru BK</option>
              <option value="DOSEN">Dosen Pembimbing</option>
              <option value="ALUMNI">Alumni</option>
              <option value="PRAKTISI_INDUSTRI">Praktisi Industri</option>
              <option value="KONSELOR">Konselor Karier</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Status Ketersediaan</label>
            <select
              value={profile.availabilityStatus}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  availabilityStatus: e.target.value as MentorProfileData["availabilityStatus"],
                })
              }
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="OPEN">OPEN (Menerima Mentee)</option>
              <option value="LIMITED">LIMITED (Kuota Terbatas)</option>
              <option value="CLOSED">CLOSED (Tutup Sementara)</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Headline / Jabatan</label>
            <input
              type="text"
              required
              value={profile.headline}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Institusi / Organisasi</label>
            <input
              type="text"
              value={profile.organization}
              onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold text-[#172033] block mb-1.5">Bidang Keahlian Bimbingan</label>
            <input
              type="text"
              required
              value={profile.expertise}
              onChange={(e) => setProfile({ ...profile, expertise: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 font-semibold text-white cursor-pointer transition-colors"
            >
              {saving ? "Menyimpan..." : "Simpan Profil Mentor"}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-xs text-[#475569] flex flex-wrap gap-4">
          <span><strong className="text-[#172033]">Kategori:</strong> {profile.mentorCategory}</span>
          <span><strong className="text-[#172033]">Organisasi:</strong> {profile.organization || "-"}</span>
          <span><strong className="text-[#172033]">Keahlian:</strong> {profile.expertise}</span>
          <span><strong className="text-[#172033]">Status:</strong> {profile.availabilityStatus}</span>
        </div>
      )}
    </section>
  );
}

export function IncomingRequestsQueue({
  requests,
  isEn,
  onResponded,
}: {
  requests: MentoringRequestEntry[];
  isEn: boolean;
  onResponded: () => Promise<void>;
}) {
  const [responseNotes, setResponseNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  if (requests.length === 0) return null;

  async function handleRespond(requestId: string, decision: "APPROVED" | "REJECTED") {
    setBusyId(requestId);
    try {
      const res = await fetch("/api/mentor/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          decision,
          responseText: responseNotes[requestId] || "",
        }),
      });
      if (res.ok) await onResponded();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-3 text-[#172033]">
      <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#64748B]">
        {isEn ? `INCOMING MENTORING REQUESTS (${requests.length})` : `PENGAJUAN BIMBINGAN MASUK (${requests.length})`}
      </h2>

      <div className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] font-bold text-[#2563EB] uppercase">
                  {r.preferredMode} · {r.menteeEducationLevel || "STUDENT"}
                </span>
                <h3 className="text-sm font-bold text-[#172033]">
                  {r.menteeName} · {r.topic}
                </h3>
                {r.menteeTargetCareer && (
                  <p className="text-[11px] text-[#64748B]">Target Karier: {r.menteeTargetCareer}</p>
                )}
              </div>

              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-[10px] font-bold text-[#172033]">
                {r.status}
              </span>
            </div>

            <p className="text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-xl">
              {r.message}
            </p>

            {r.status === "PENDING" && (
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  placeholder={isEn ? "Optional note for student..." : "Catatan sambutan / alasan (opsional)..."}
                  value={responseNotes[r.id] || ""}
                  onChange={(e) => setResponseNotes((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleRespond(r.id, "APPROVED")}
                    className="rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2 font-semibold text-white cursor-pointer transition-colors"
                  >
                    {isEn ? "Approve & Pair" : "Terima & Hubungkan"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleRespond(r.id, "REJECTED")}
                    className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 font-semibold text-[#475569] hover:border-[#DC2626]/30 hover:bg-[#FEE2E2] hover:text-[#DC2626] cursor-pointer transition-colors"
                  >
                    {isEn ? "Decline" : "Tolak"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function MenteeReviewModal({
  menteeId,
  isEn,
  onClose,
  onReviewed,
}: {
  menteeId: string | null;
  isEn: boolean;
  onClose: () => void;
  onReviewed: () => Promise<void>;
}) {
  const [detail, setDetail] = useState<MenteeDetailData | null>(null);
  const [loading, setLoading] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [idpFeedbackText, setIdpFeedbackText] = useState("");
  const [idpRating, setIdpRating] = useState(5);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!menteeId) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/mentor/mentees/${encodeURIComponent(menteeId!)}`);
        if (!cancelled && res.ok) {
          const json = await res.json();
          setDetail(json.detail ?? null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [menteeId]);

  if (!menteeId) return null;

  async function reloadDetail() {
    if (!menteeId) return;
    const res = await fetch(`/api/mentor/mentees/${encodeURIComponent(menteeId)}`);
    if (res.ok) {
      const json = await res.json();
      setDetail(json.detail ?? null);
    }
  }

  async function handleReviewEvidence(evidenceId: string, status: "VALIDATED" | "REJECTED") {
    const res = await fetch("/api/portfolio/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        evidenceId,
        status,
        feedback: reviewNotes[evidenceId] || (status === "VALIDATED" ? "Bukti kompetensi valid." : "Perlu revisi dokumen bukti."),
      }),
    });
    if (res.ok) {
      await reloadDetail();
      await onReviewed();
      setActionMsg(`Bukti berhasil ditandai ${status}.`);
    }
  }

  async function handleSendIdpFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!detail?.activeIdp || !idpFeedbackText.trim()) return;
    const res = await fetch("/api/idp/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        menteeId: detail.id,
        planId: detail.activeIdp.id,
        feedbackText: idpFeedbackText.trim(),
        rating: idpRating,
      }),
    });
    if (res.ok) {
      setIdpFeedbackText("");
      await onReviewed();
      setActionMsg("Umpan balik IDP berhasil dikirim ke mentee.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Detail Profil Mentee">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] text-[#172033] space-y-6 text-xs">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB] flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> AUTHORIZED MENTEE DOSSIER
            </span>
            <h2 className="text-xl font-bold text-[#172033] mt-0.5">
              {detail?.name || "Memuat Profil Mentee..."}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close" : "Tutup"}
            className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[#64748B] hover:text-[#172033] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {actionMsg && (
          <div className="rounded-xl border border-[#0D9488]/25 bg-[#CCFBF1] px-4 py-2.5 font-semibold text-[#0F766E]">
            {actionMsg}
          </div>
        )}

        {loading || !detail ? (
          <div className="py-16 text-center text-[#64748B]">Memuat data terotorisasi...</div>
        ) : (
          <div className="space-y-6">
            {/* Profile & Assessment Privacy Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-1.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#64748B]">ACADEMIC &amp; CAREER STAGE</p>
                <p className="font-bold text-[#172033]">
                  {detail.educationLevel} · Stage {detail.careerStage} · {detail.careerMaturity} ({detail.careerMaturityScore}%)
                </p>
                <p className="text-[#64748B]">
                  {detail.schoolName || "Institusi tidak dicantumkan"}{detail.studyProgram ? ` · ${detail.studyProgram}` : ""}
                </p>
                <p className="text-[#2563EB] font-bold">
                  Target Karier: {detail.targetCareerTitle || "Belum dipilih"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-1.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
                  ASSESSMENT SUMMARIES (NON-SENSITIVE)
                </p>
                {detail.assessmentSummaries.length > 0 ? (
                  detail.assessmentSummaries.map((a, i) => (
                    <p key={i} className="text-[#475569]">
                      <strong className="text-[#172033]">{a.assessmentType}:</strong> {a.primaryDimension}
                      {a.secondaryDimension ? `/${a.secondaryDimension}` : ""}
                    </p>
                  ))
                ) : (
                  <p className="text-[#94A3B8] italic">Belum ada ringkasan asesmen.</p>
                )}
              </div>
            </div>

            {/* Active IDP & Inline Feedback */}
            {detail.activeIdp && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase text-[#64748B]">ACTIVE IDP</p>
                    <h3 className="text-sm font-bold text-[#172033]">{detail.activeIdp.title}</h3>
                  </div>
                  <span className="font-bold text-[#2563EB] text-sm">{detail.activeIdp.progressPercentage}%</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {detail.activeIdp.activities.map((a) => (
                    <div key={a.id} className="rounded-xl bg-white p-3 border border-[#E2E8F0]">
                      <span className="font-mono text-[9px] font-bold text-[#2563EB]">{a.status}</span>
                      <p className="font-semibold text-[#172033]">{a.title}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendIdpFeedback} className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#172033]">Kirim Umpan Balik &amp; Bimbingan IDP:</span>
                    <select
                      value={idpRating}
                      onChange={(e) => setIdpRating(Number(e.target.value))}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs text-[#172033]"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Bintang</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Tuliskan arahan penguatan kompetensi pada IDP mentee..."
                      value={idpFeedbackText}
                      onChange={(e) => setIdpFeedbackText(e.target.value)}
                      className="flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 font-semibold text-white cursor-pointer transition-colors"
                    >
                      <Star className="h-3.5 w-3.5" /> Kirim
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PROVE Evidence Validation Desk */}
            <div className="space-y-3">
              <h3 className="font-mono text-xs font-bold uppercase text-[#172033]">
                {isEn ? "PROVE PORTFOLIO EVIDENCE REVIEW" : "VALIDASI BUKTI KARYA PROVE"} ({detail.evidenceList.length})
              </h3>
              {detail.evidenceList.length === 0 ? (
                <p className="text-[#64748B] italic">Belum ada bukti portofolio yang diajukan.</p>
              ) : (
                <div className="space-y-3">
                  {detail.evidenceList.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <a
                            href={ev.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-[#172033] hover:text-[#2563EB] inline-flex items-center gap-1"
                          >
                            {ev.title} <ExternalLink className="h-3 w-3" />
                          </a>
                          <p className="text-[11px] text-[#64748B]">
                            {ev.evidenceCategory}
                            {ev.competencyName ? ` · Kompetensi: ${ev.competencyName}` : ""}
                            {ev.portfolioTitle ? ` · ${ev.portfolioTitle}` : ""}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            ev.validationStatus === "VALIDATED"
                              ? "border-[#0D9488]/25 bg-[#CCFBF1] text-[#0F766E]"
                              : ev.validationStatus === "REJECTED"
                                ? "border-[#DC2626]/25 bg-[#FEE2E2] text-[#DC2626]"
                                : "border-[#D97706]/25 bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {ev.validationStatus}
                        </span>
                      </div>

                      {ev.validationStatus !== "VALIDATED" && (
                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Catatan validasi atau revisi untuk mentee..."
                            value={reviewNotes[ev.id] || ""}
                            onChange={(e) =>
                              setReviewNotes((prev) => ({ ...prev, [ev.id]: e.target.value }))
                            }
                            className="flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleReviewEvidence(ev.id, "VALIDATED")}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-3.5 py-1.5 font-semibold text-white cursor-pointer transition-colors"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Validasi L3
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReviewEvidence(ev.id, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#DC2626]/25 bg-[#FEE2E2] px-3.5 py-1.5 font-semibold text-[#DC2626] hover:bg-[#FECACA] cursor-pointer transition-colors"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Revisi
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
