"use client";

import React, { useState } from "react";
import { UserCheck, Send, Clock, CheckCircle2, X, Briefcase } from "lucide-react";

export interface MentorDirectoryEntry {
  id: string;
  name: string;
  mentorCategory: string;
  headline: string;
  organization: string;
  expertise: string;
  yearsExperience: number;
  availabilityStatus: "OPEN" | "LIMITED" | "CLOSED";
  maxMentees: number;
  activeMenteesCount: number;
  relationshipStatus: "ASSIGNED" | "PENDING_REQUEST" | "NONE";
}

export interface MentoringRequestEntry {
  id: string;
  menteeId: string;
  menteeName: string;
  menteeEducationLevel?: string;
  menteeTargetCareer?: string | null;
  mentorId: string;
  mentorName: string;
  mentorCategory?: string;
  topic: string;
  message: string;
  preferredMode: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";
  mentorResponse?: string | null;
  createdAt: string;
}

interface MentorDirectorySectionProps {
  mentors: MentorDirectoryEntry[];
  requests: MentoringRequestEntry[];
  categoryFilter: string;
  onChangeCategory: (cat: string) => void;
  isEn: boolean;
  onRefresh: () => Promise<void>;
}

const CATEGORY_LABELS: Record<string, string> = {
  ALL: "Semua Mentor",
  GURU_BK: "Guru BK",
  DOSEN: "Dosen",
  ALUMNI: "Alumni",
  PRAKTISI_INDUSTRI: "Praktisi Industri",
  KONSELOR: "Konselor",
};

export default function MentorDirectorySection({
  mentors,
  requests,
  categoryFilter,
  onChangeCategory,
  isEn,
  onRefresh,
}: MentorDirectorySectionProps) {
  const [requestTargetMentor, setRequestTargetMentor] = useState<MentorDirectoryEntry | null>(null);
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [preferredMode, setPreferredMode] = useState<
    "ASYNC_CHAT" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK" | "DISCUSSION"
  >("ASYNC_CHAT");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!requestTargetMentor || !topic.trim() || !message.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/mentor/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: requestTargetMentor.id,
          topic: topic.trim(),
          message: message.trim(),
          preferredMode,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengirim permintaan.");
        return;
      }
      setRequestTargetMentor(null);
      setTopic("");
      setMessage("");
      await onRefresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdrawRequest(requestId: string) {
    const res = await fetch("/api/mentor/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, decision: "WITHDRAWN" }),
    });
    if (res.ok) {
      await onRefresh();
    }
  }

  return (
    <div className="space-y-8">
      {/* 1. Mentor Discovery Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#115E3F]">
              {isEn ? "VERIFIED MENTOR ECOSYSTEM" : "DIREKTORI MENTOR TERVERIFIKASI"}
            </span>
            <h2 className="text-lg font-black text-stone-950 dark:text-white">
              {isEn ? "Discover & Request Mentors" : "Temukan Guru BK, Dosen, Konselor & Praktisi"}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {["ALL", "GURU_BK", "DOSEN", "ALUMNI", "PRAKTISI_INDUSTRI", "KONSELOR"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold border transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? "border-[#111827] bg-[#111827] text-white dark:border-white dark:bg-white dark:text-[#111827]"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                }`}
              >
                {CATEGORY_LABELS[cat] || cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {mentors.map((m) => (
            <div
              key={m.id}
              className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-2xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#ECF5F0] dark:bg-[#115E3F]/20 border border-[#A7F3D0] dark:border-[#115E3F]/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#115E3F] dark:text-[#6EE7B7]">
                    {CATEGORY_LABELS[m.mentorCategory] || m.mentorCategory}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                      m.availabilityStatus === "OPEN"
                        ? "bg-emerald-50 text-emerald-700"
                        : m.availabilityStatus === "LIMITED"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {m.availabilityStatus} ({m.activeMenteesCount}/{m.maxMentees})
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-stone-950 dark:text-white">{m.name}</h3>
                  <p className="text-xs font-semibold text-[#115E3F]">{m.headline}</p>
                  <p className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                    <Briefcase className="h-3 w-3" /> {m.organization} · {m.yearsExperience} thn
                  </p>
                </div>

                <p className="text-xs text-stone-600 dark:text-[#4B5565] leading-relaxed">
                  <strong>{isEn ? "Expertise:" : "Keahlian:"}</strong> {m.expertise}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-100 dark:border-stone-800">
                {m.relationshipStatus === "ASSIGNED" ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 py-2 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isEn ? "Active Mentor" : "Mentor Aktif Anda"}
                  </span>
                ) : m.relationshipStatus === "PENDING_REQUEST" ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 py-2 text-xs font-bold text-amber-800">
                    <Clock className="h-3.5 w-3.5" />
                    {isEn ? "Request Pending" : "Menunggu Persetujuan"}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={m.availabilityStatus === "CLOSED"}
                    onClick={() => setRequestTargetMentor(m)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111827] dark:bg-white py-2 text-xs font-bold text-white dark:text-[#111827] hover:bg-[#115E3F] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {isEn ? "Request Mentoring" : "Ajukan Bimbingan"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Submitted Mentoring Requests Ledger */}
      {requests.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-black uppercase tracking-wider text-stone-500">
            {isEn ? `YOUR MENTORING REQUESTS (${requests.length})` : `STATUS PENGAJUAN MENTORING (${requests.length})`}
          </h3>
          <div className="space-y-2.5">
            {requests.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold border ${
                        r.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : r.status === "PENDING"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-stone-100 text-stone-600 border-stone-200"
                      }`}
                    >
                      {r.status}
                    </span>
                    <span className="font-mono text-[10px] text-[#4B5565]">{r.preferredMode}</span>
                  </div>
                  <p className="font-bold text-stone-950 dark:text-white">
                    {r.topic} · <span className="text-[#115E3F]">{r.mentorName}</span>
                  </p>
                  {r.mentorResponse && (
                    <p className="text-[11px] text-stone-500 italic">
                      Respons Mentor: &ldquo;{r.mentorResponse}&rdquo;
                    </p>
                  )}
                </div>

                {r.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => handleWithdrawRequest(r.id)}
                    className="rounded-full border border-stone-200 px-3.5 py-1.5 text-[11px] font-bold text-stone-600 hover:border-red-600 hover:text-red-600 cursor-pointer shrink-0"
                  >
                    {isEn ? "Withdraw" : "Batalkan"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Request Modal */}
      {requestTargetMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4" role="dialog" aria-modal="true" aria-label="Ajukan Bimbingan Mentor">
          <form
            onSubmit={handleSubmitRequest}
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-stone-900 p-7 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-mono text-sm font-black uppercase text-stone-950 dark:text-white">
                {isEn ? "REQUEST MENTORING" : "AJUKAN BIMBINGAN"} {"//"} {requestTargetMentor.name}
              </h3>
              <button
                type="button"
                onClick={() => setRequestTargetMentor(null)}
                className="text-[#4B5565] hover:text-stone-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="font-bold block mb-1">{isEn ? "Mentoring Topic *" : "Topik Bimbingan *"}</label>
              <input
                type="text"
                required
                placeholder="Misal: Review Portofolio Data Science & Persiapan Magang"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div>
              <label className="font-bold block mb-1">
                {isEn ? "Preferred Async Interaction Mode" : "Mekanisme Interaksi Asinkron Pilihan"}
              </label>
              <select
                value={preferredMode}
                onChange={(e) =>
                  setPreferredMode(
                    e.target.value as "ASYNC_CHAT" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK" | "DISCUSSION"
                  )
                }
                className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
              >
                <option value="ASYNC_CHAT">Chat Bimbingan Asinkron</option>
                <option value="DOCUMENT_FEEDBACK">Feedback Dokumen / CV / IDP</option>
                <option value="VIDEO_FEEDBACK">Feedback Video Asinkron</option>
                <option value="DISCUSSION">Forum Diskusi Terarah</option>
              </select>
            </div>

            <div>
              <label className="font-bold block mb-1">{isEn ? "Context & Goals *" : "Latar Belakang & Tujuan *"}</label>
              <textarea
                rows={3}
                required
                placeholder="Jelaskan tahap karier Anda saat ini dan masukan apa yang Anda harapkan..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setRequestTargetMentor(null)}
                className="rounded-full border border-stone-200 px-4 py-2 font-semibold cursor-pointer"
              >
                {isEn ? "Cancel" : "Batal"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#115E3F] px-5 py-2 font-bold text-white hover:bg-[#0E4D34] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Mengirim..." : isEn ? "Send Request" : "Kirim Pengajuan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
