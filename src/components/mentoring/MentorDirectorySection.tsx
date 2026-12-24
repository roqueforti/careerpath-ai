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
    <div className="space-y-8 text-[#172033]">
      {/* 1. Mentor Discovery Directory */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 border-b border-[#DCE7F7] pb-3.5">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
              {isEn ? "VERIFIED MENTOR ECOSYSTEM" : "DIREKTORI MENTOR TERVERIFIKASI"}
            </span>
            <h2 className="text-lg font-bold text-[#172554] mt-0.5">
              {isEn ? "Discover & Request Mentors" : "Temukan Guru BK, Dosen, Konselor & Praktisi"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "GURU_BK", "DOSEN", "ALUMNI", "PRAKTISI_INDUSTRI", "KONSELOR"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-2xs"
                    : "border-[#DCE7F7] bg-white text-[#475569] hover:bg-[#EFF6FF] hover:text-[#172554]"
                }`}
              >
                {CATEGORY_LABELS[cat] || cat}
              </button>
            ))}
          </div>
        </div>

        {mentors.length === 0 ? (
          <div className="kutub-card border-dashed p-8 text-center space-y-3">
            <UserCheck className="h-8 w-8 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-bold text-[#172554]">
              {isEn ? "No mentors found in this category" : "Belum ada mentor tersedia pada kategori ini"}
            </p>
            {categoryFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => onChangeCategory("ALL")}
                className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {isEn ? "Show All Mentors" : "Tampilkan Semua Mentor"}
              </button>
            )}
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {mentors.map((m) => (
            <div
              key={m.id}
              className="kutub-card p-5 hover:border-[#2563EB]/50 transition-colors flex flex-col justify-between h-full space-y-4"
            >
              <div className="space-y-3 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                    {CATEGORY_LABELS[m.mentorCategory] || m.mentorCategory}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold border ${
                      m.availabilityStatus === "OPEN"
                        ? "bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]"
                        : m.availabilityStatus === "LIMITED"
                          ? "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]"
                          : "bg-[#F1F5F9] border-[#CBD5E1] text-[#64748B]"
                    }`}
                  >
                    {m.availabilityStatus} · {m.activeMenteesCount}/{m.maxMentees}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-[#172554] leading-snug">{m.name}</h3>
                  <p className="text-xs font-semibold text-[#2563EB] line-clamp-1">{m.headline}</p>
                </div>

                <div className="rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] px-3 py-2 text-xs text-[#475569] space-y-1">
                  <p className="flex items-center gap-1.5 font-medium text-[#172554] truncate">
                    <Briefcase className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                    <span className="truncate">{m.organization}</span>
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {m.yearsExperience} {isEn ? "years experience" : "tahun pengalaman"} · {isEn ? "Capacity" : "Kapasitas"} {m.activeMenteesCount}/{m.maxMentees}
                  </p>
                </div>

                <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                  <strong className="text-[#172554]">{isEn ? "Expertise:" : "Keahlian:"}</strong> {m.expertise}
                </p>
              </div>

              <div className="pt-3 border-t border-[#EDF3FC]">
                {m.relationshipStatus === "ASSIGNED" ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#CCFBF1] border border-[#0D9488]/25 py-2 text-xs font-semibold text-[#0F766E]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isEn ? "Active Mentor" : "Mentor Aktif Anda"}
                  </span>
                ) : m.relationshipStatus === "PENDING_REQUEST" ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FEF3C7] border border-[#D97706]/25 py-2 text-xs font-semibold text-[#B45309]">
                    <Clock className="h-3.5 w-3.5" />
                    {isEn ? "Request Pending" : "Menunggu Persetujuan"}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={m.availabilityStatus === "CLOSED"}
                    onClick={() => setRequestTargetMentor(m)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] py-2.5 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {isEn ? "Request Mentoring" : "Ajukan Bimbingan"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      {/* 2. Submitted Mentoring Requests Ledger */}
      {requests.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B]">
            {isEn ? `YOUR MENTORING REQUESTS (${requests.length})` : `STATUS PENGAJUAN MENTORING (${requests.length})`}
          </h3>
          <div className="space-y-2.5">
            {requests.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold border ${
                        r.status === "APPROVED"
                          ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/25"
                          : r.status === "PENDING"
                            ? "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/25"
                            : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                      }`}
                    >
                      {r.status}
                    </span>
                    <span className="font-mono text-[10px] text-[#64748B]">{r.preferredMode}</span>
                  </div>
                  <p className="font-bold text-[#172033]">
                    {r.topic} · <span className="text-[#2563EB]">{r.mentorName}</span>
                  </p>
                  {r.mentorResponse && (
                    <p className="text-[11px] text-[#64748B] italic">
                      Respons Mentor: &ldquo;{r.mentorResponse}&rdquo;
                    </p>
                  )}
                </div>

                {r.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => handleWithdrawRequest(r.id)}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-[11px] font-semibold text-[#475569] hover:border-[#DC2626]/30 hover:bg-[#FEE2E2] hover:text-[#DC2626] cursor-pointer shrink-0 transition-colors"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Ajukan Bimbingan Mentor">
          <form
            onSubmit={handleSubmitRequest}
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] text-[#172033] space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
              <h3 className="text-sm font-bold uppercase text-[#172033]">
                {isEn ? "REQUEST MENTORING" : "AJUKAN BIMBINGAN"} · {requestTargetMentor.name}
              </h3>
              <button
                type="button"
                onClick={() => setRequestTargetMentor(null)}
                className="text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEE2E2] px-3.5 py-2 font-semibold text-[#DC2626]">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="font-semibold text-[#172033] block mb-1.5">{isEn ? "Mentoring Topic *" : "Topik Bimbingan *"}</label>
              <input
                type="text"
                required
                placeholder="Misal: Review Portofolio Data Science & Persiapan Magang"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-semibold text-[#172033] block mb-1.5">
                {isEn ? "Preferred Async Interaction Mode" : "Mekanisme Interaksi Asinkron Pilihan"}
              </label>
              <select
                value={preferredMode}
                onChange={(e) =>
                  setPreferredMode(
                    e.target.value as "ASYNC_CHAT" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK" | "DISCUSSION"
                  )
                }
                className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="ASYNC_CHAT">Chat Bimbingan Asinkron</option>
                <option value="DOCUMENT_FEEDBACK">Feedback Dokumen / CV / IDP</option>
                <option value="VIDEO_FEEDBACK">Feedback Video Asinkron</option>
                <option value="DISCUSSION">Forum Diskusi Terarah</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-[#172033] block mb-1.5">{isEn ? "Context & Goals *" : "Latar Belakang & Tujuan *"}</label>
              <textarea
                rows={3}
                required
                placeholder="Jelaskan tahap karier Anda saat ini dan masukan apa yang Anda harapkan..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setRequestTargetMentor(null)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                {isEn ? "Cancel" : "Batal"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 font-semibold text-white shadow-sm disabled:opacity-50 cursor-pointer"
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
