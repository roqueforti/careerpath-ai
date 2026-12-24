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
    <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl text-white space-y-4">
      <div className="flex items-center justify-between border-b border-white/12 pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase text-[#93C5FD]">MENTOR PROFILE</span>
          <h3 className="text-base font-black text-white">{profile.headline}</h3>
        </div>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 hover:bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer transition-colors"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {editing ? (isEn ? "Cancel" : "Batal") : isEn ? "Edit Profile" : "Atur Profil"}
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-white/85 block mb-1">Peran Stakeholder</label>
            <select
              value={profile.mentorCategory}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  mentorCategory: e.target.value as MentorProfileData["mentorCategory"],
                })
              }
              className="w-full rounded-[10px] border border-white/18 p-2.5 bg-[#09111F]/75 text-white focus:border-[#5B83F6] focus:outline-none"
            >
              <option value="GURU_BK">Guru BK</option>
              <option value="DOSEN">Dosen Pembimbing</option>
              <option value="ALUMNI">Alumni</option>
              <option value="PRAKTISI_INDUSTRI">Praktisi Industri</option>
              <option value="KONSELOR">Konselor Karier</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-white/85 block mb-1">Status Ketersediaan</label>
            <select
              value={profile.availabilityStatus}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  availabilityStatus: e.target.value as MentorProfileData["availabilityStatus"],
                })
              }
              className="w-full rounded-[10px] border border-white/18 p-2.5 bg-[#09111F]/75 text-white focus:border-[#5B83F6] focus:outline-none"
            >
              <option value="OPEN">OPEN (Menerima Mentee)</option>
              <option value="LIMITED">LIMITED (Kuota Terbatas)</option>
              <option value="CLOSED">CLOSED (Tutup Sementara)</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-white/85 block mb-1">Headline / Jabatan</label>
            <input
              type="text"
              required
              value={profile.headline}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              className="w-full rounded-[10px] border border-white/18 p-2.5 bg-[#09111F]/75 text-white focus:border-[#5B83F6] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-bold text-white/85 block mb-1">Institusi / Organisasi</label>
            <input
              type="text"
              value={profile.organization}
              onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
              className="w-full rounded-[10px] border border-white/18 p-2.5 bg-[#09111F]/75 text-white focus:border-[#5B83F6] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold text-white/85 block mb-1">Bidang Keahlian Bimbingan</label>
            <input
              type="text"
              required
              value={profile.expertise}
              onChange={(e) => setProfile({ ...profile, expertise: e.target.value })}
              className="w-full rounded-[10px] border border-white/18 p-2.5 bg-[#09111F]/75 text-white focus:border-[#5B83F6] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2 font-semibold text-[#09111F] cursor-pointer transition-colors"
            >
              {saving ? "Menyimpan..." : "Simpan Profil Mentor"}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-xs text-white/75 flex flex-wrap gap-4">
          <span><strong className="text-white">Kategori:</strong> {profile.mentorCategory}</span>
          <span><strong className="text-white">Organisasi:</strong> {profile.organization || "-"}</span>
          <span><strong className="text-white">Keahlian:</strong> {profile.expertise}</span>
          <span><strong className="text-white">Status:</strong> {profile.availabilityStatus}</span>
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
    <section className="space-y-3 text-white">
      <h2 className="text-sm font-black font-mono uppercase tracking-widest text-white">
        {isEn ? `INCOMING MENTORING REQUESTS (${requests.length})` : `PENGAJUAN BIMBINGAN MASUK (${requests.length})`}
      </h2>

      <div className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] font-bold text-[#93C5FD] uppercase">
                  {r.preferredMode} · {r.menteeEducationLevel || "STUDENT"}
                </span>
                <h3 className="text-sm font-black text-white">
                  {r.menteeName} · {r.topic}
                </h3>
                {r.menteeTargetCareer && (
                  <p className="text-[11px] text-white/60">Target Karier: {r.menteeTargetCareer}</p>
                )}
              </div>

              <span className="rounded-full border border-white/16 bg-white/8 px-3 py-1 font-mono text-[10px] font-bold text-white/90">
                {r.status}
              </span>
            </div>

            <p className="text-white/80 bg-white/5 border border-white/10 p-3 rounded-xl">
              {r.message}
            </p>

            {r.status === "PENDING" && (
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  placeholder={isEn ? "Optional note for student..." : "Catatan sambutan / alasan (opsional)..."}
                  value={responseNotes[r.id] || ""}
                  onChange={(e) => setResponseNotes((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  className="flex-1 rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleRespond(r.id, "APPROVED")}
                    className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-4 py-2 font-bold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
                  >
                    {isEn ? "Approve & Pair" : "Terima & Hubungkan"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleRespond(r.id, "REJECTED")}
                    className="rounded-full border border-white/18 bg-white/8 px-4 py-2 font-bold text-white/80 hover:border-red-400/40 hover:text-red-200 cursor-pointer"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040914]/80 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Detail Profil Mentee">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl bg-[#0F1B33]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl border border-white/18 text-white space-y-6 text-xs">
        <div className="flex items-center justify-between border-b border-white/12 pb-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#93C5FD] flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> AUTHORIZED MENTEE DOSSIER
            </span>
            <h2 className="text-xl font-black text-white mt-0.5">
              {detail?.name || "Memuat Profil Mentee..."}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-white/18 bg-white/8 p-2 text-white/70 hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {actionMsg && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 font-bold text-emerald-200">
            {actionMsg}
          </div>
        )}

        {loading || !detail ? (
          <div className="py-16 text-center text-white/60">Memuat data terotorisasi...</div>
        ) : (
          <div className="space-y-6">
            {/* Profile & Assessment Privacy Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/5 p-4 border border-white/12 space-y-1.5">
                <p className="font-mono text-[10px] font-bold uppercase text-white/55">ACADEMIC &amp; CAREER STAGE</p>
                <p className="font-bold text-white">
                  {detail.educationLevel} · Stage {detail.careerStage} · {detail.careerMaturity} ({detail.careerMaturityScore}%)
                </p>
                <p className="text-white/65">
                  {detail.schoolName || "Institusi tidak dicantumkan"}{detail.studyProgram ? ` · ${detail.studyProgram}` : ""}
                </p>
                <p className="text-[#93C5FD] font-bold">
                  Target Karier: {detail.targetCareerTitle || "Belum dipilih"}
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 p-4 border border-white/12 space-y-1.5">
                <p className="font-mono text-[10px] font-bold uppercase text-white/55">
                  ASSESSMENT SUMMARIES (NON-SENSITIVE)
                </p>
                {detail.assessmentSummaries.length > 0 ? (
                  detail.assessmentSummaries.map((a, i) => (
                    <p key={i} className="text-white/80">
                      <strong className="text-white">{a.assessmentType}:</strong> {a.primaryDimension}
                      {a.secondaryDimension ? `/${a.secondaryDimension}` : ""}
                    </p>
                  ))
                ) : (
                  <p className="text-white/50 italic">Belum ada ringkasan asesmen.</p>
                )}
              </div>
            </div>

            {/* Active IDP & Inline Feedback */}
            {detail.activeIdp && (
              <div className="rounded-2xl border border-white/14 bg-white/5 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase text-white/55">ACTIVE IDP</p>
                    <h3 className="text-sm font-black text-white">{detail.activeIdp.title}</h3>
                  </div>
                  <span className="font-black text-[#93C5FD] text-sm">{detail.activeIdp.progressPercentage}%</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detail.activeIdp.activities.map((a) => (
                    <div key={a.id} className="rounded-xl bg-[#09111F]/70 p-3 border border-white/12">
                      <span className="font-mono text-[9px] font-bold text-[#93C5FD]">{a.status}</span>
                      <p className="font-bold text-white">{a.title}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendIdpFeedback} className="space-y-2 pt-2 border-t border-white/12">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white/85">Kirim Umpan Balik &amp; Bimbingan IDP:</span>
                    <select
                      value={idpRating}
                      onChange={(e) => setIdpRating(Number(e.target.value))}
                      className="rounded-lg border border-white/18 bg-[#09111F]/75 px-2.5 py-1 text-xs text-white"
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
                      className="flex-1 rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3 py-2 text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 font-semibold text-[#09111F] cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" /> Kirim
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PROVE Evidence Validation Desk */}
            <div className="space-y-3">
              <h3 className="font-mono text-xs font-black uppercase text-white">
                {isEn ? "PROVE PORTFOLIO EVIDENCE REVIEW" : "VALIDASI BUKTI KARYA PROVE"} ({detail.evidenceList.length})
              </h3>
              {detail.evidenceList.length === 0 ? (
                <p className="text-white/55 italic">Belum ada bukti portofolio yang diajukan.</p>
              ) : (
                <div className="space-y-3">
                  {detail.evidenceList.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border border-white/14 bg-white/5 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <a
                            href={ev.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-white hover:text-[#93C5FD] inline-flex items-center gap-1"
                          >
                            {ev.title} <ExternalLink className="h-3 w-3" />
                          </a>
                          <p className="text-[11px] text-white/60">
                            {ev.evidenceCategory}
                            {ev.competencyName ? ` · Kompetensi: ${ev.competencyName}` : ""}
                            {ev.portfolioTitle ? ` · ${ev.portfolioTitle}` : ""}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            ev.validationStatus === "VALIDATED"
                              ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                              : ev.validationStatus === "REJECTED"
                                ? "border-red-400/35 bg-red-500/15 text-red-200"
                                : "border-amber-400/30 bg-amber-500/15 text-[#FDE68A]"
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
                            className="flex-1 rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3 py-2 text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleReviewEvidence(ev.id, "VALIDATED")}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3.5 py-1.5 font-bold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Validasi L3
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReviewEvidence(ev.id, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded-full border border-red-400/35 bg-red-500/15 px-3.5 py-1.5 font-bold text-red-200 hover:bg-red-500/25 cursor-pointer"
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
