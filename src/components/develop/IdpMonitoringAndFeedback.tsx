"use client";

import React, { useState } from "react";
import {
  Flag,
  Plus,
  Check,
  Trash2,
  History,
  MessageSquare,
  Star,
  Send,
  Calendar,
} from "lucide-react";

export interface MilestoneItem {
  id: string;
  planId: string;
  activityId?: string | null;
  activityTitle?: string | null;
  title: string;
  dueDate: string;
  isCompleted: boolean;
  completedAt?: string | null;
}

export interface ProgressLogItem {
  id: string;
  activityId: string;
  activityTitle: string;
  statusBefore: string;
  statusAfter: string;
  notes: string | null;
  loggedAt: string;
}

export interface MentorFeedbackItem {
  id: string;
  mentorId: string;
  mentorName: string;
  targetType: string;
  targetId: string;
  feedbackText: string;
  rating: number | null;
  createdAt: string;
}

export interface DiscussionThreadItem {
  id: string;
  title: string;
  createdAt: string;
  comments: Array<{
    id: string;
    userId: string;
    userName: string;
    userRole: string;
    message: string;
    createdAt: string;
  }>;
}

interface MilestonesSectionProps {
  planId: string;
  milestones: MilestoneItem[];
  activities: Array<{ id: string; title: string }>;
  isEn: boolean;
  onRefresh: () => Promise<void>;
}

export function MilestonesSection({
  planId,
  milestones,
  activities,
  isEn,
  onRefresh,
}: MilestonesSectionProps) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("2026-09-30");
  const [activityId, setActivityId] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/idp/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          title: title.trim(),
          dueDate,
          activityId: activityId || null,
        }),
      });
      if (res.ok) {
        setTitle("");
        setActivityId("");
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(m: MilestoneItem) {
    const res = await fetch("/api/idp/milestones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        milestoneId: m.id,
        isCompleted: !m.isCompleted,
      }),
    });
    if (res.ok) await onRefresh();
  }

  async function handleDelete(milestoneId: string) {
    const res = await fetch(`/api/idp/milestones?id=${encodeURIComponent(milestoneId)}`, {
      method: "DELETE",
    });
    if (res.ok) await onRefresh();
  }

  const completedCount = milestones.filter((m) => m.isCompleted).length;

  return (
    <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-5">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
        <div className="flex items-center gap-2">
          <Flag className="h-4 w-4 text-[#0640E5]" />
          <h3 className="text-sm font-black font-mono uppercase tracking-wider text-stone-950 dark:text-white">
            {isEn ? "MILESTONES & CHECKPOINTS" : "MILESTONE & TENGGAT CAPAIAN"} ({completedCount}/
            {milestones.length})
          </h3>
        </div>
      </div>

      <div className="space-y-2.5">
        {milestones.length === 0 ? (
          <p className="text-xs text-stone-500">
            {isEn
              ? "No milestones defined yet. Add checkpoints to monitor deadlines."
              : "Belum ada milestone terjadwal. Tambahkan tonggak capaian untuk memantau tenggat waktu."}
          </p>
        ) : (
          milestones.map((m) => (
            <div
              key={m.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                m.isCompleted
                  ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                  : "border-stone-200 bg-stone-50/50 dark:border-stone-800 dark:bg-stone-950/50"
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => handleToggle(m)}
                  className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                    m.isCompleted
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-stone-300 bg-white hover:border-[#0640E5] dark:border-stone-600 dark:bg-stone-800"
                  }`}
                >
                  {m.isCompleted && <Check className="h-3 w-3" />}
                </button>
                <div>
                  <p
                    className={`text-xs font-bold ${
                      m.isCompleted
                        ? "line-through text-stone-500"
                        : "text-stone-950 dark:text-white"
                    }`}
                  >
                    {m.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Calendar className="h-3 w-3" /> {m.dueDate}
                    </span>
                    {m.activityTitle && (
                      <span className="rounded-full bg-stone-200/70 dark:bg-stone-800 px-2 py-0.5 text-[10px]">
                        {m.activityTitle}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="text-[#475569] hover:text-red-600 p-1 cursor-pointer"
                title={isEn ? "Delete milestone" : "Hapus milestone"}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Milestone Inline Form */}
      <form
        onSubmit={handleAddMilestone}
        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-3 border-t border-stone-100 dark:border-stone-800"
      >
        <input
          type="text"
          required
          placeholder={isEn ? "New milestone title..." : "Judul milestone baru..."}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="sm:col-span-5 rounded-xl border border-stone-200 px-3 py-2 text-xs bg-stone-50/50 dark:border-stone-700 dark:bg-stone-800"
        />
        <select
          value={activityId}
          onChange={(e) => setActivityId(e.target.value)}
          className="sm:col-span-3 rounded-xl border border-stone-200 px-3 py-2 text-xs bg-stone-50/50 dark:border-stone-700 dark:bg-stone-800"
        >
          <option value="">{isEn ? "All / General" : "Umum (Opsional)"}</option>
          {activities.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </select>
        <input
          type="date"
          required
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="sm:col-span-2 rounded-xl border border-stone-200 px-3 py-2 text-xs bg-stone-50/50 dark:border-stone-700 dark:bg-stone-800"
        />
        <button
          type="submit"
          disabled={saving}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-bold text-white hover:bg-[#0640E5] disabled:opacity-50 cursor-pointer dark:bg-white dark:text-[#0F172A]"
        >
          <Plus className="h-3.5 w-3.5" />
          {isEn ? "Add" : "Tambah"}
        </button>
      </form>
    </section>
  );
}

interface MonitoringAndFeedbackProps {
  progressLogs: ProgressLogItem[];
  mentorFeedback: MentorFeedbackItem[];
  discussions: DiscussionThreadItem[];
  planHistory: Array<{
    id: string;
    title: string;
    targetCareerTitle: string;
    status: string;
    progressPercentage: number;
    targetEndDate: string;
    createdAt: string;
  }>;
  isEn: boolean;
  onRefresh: () => Promise<void>;
}

export function IdpMonitoringAndFeedback({
  progressLogs,
  mentorFeedback,
  discussions,
  planHistory,
  isEn,
  onRefresh,
}: MonitoringAndFeedbackProps) {
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [sendingDiscId, setSendingDiscId] = useState<string | null>(null);

  async function handleSendReply(discussionId: string) {
    const msg = (replyText[discussionId] || "").trim();
    if (!msg) return;

    setSendingDiscId(discussionId);
    try {
      const res = await fetch("/api/mentor/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discussionId, message: msg }),
      });
      if (res.ok) {
        setReplyText((prev) => ({ ...prev, [discussionId]: "" }));
        await onRefresh();
      }
    } finally {
      setSendingDiscId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mentor Feedback Card */}
        <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-7 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#0640E5]" />
              <h3 className="text-sm font-black font-mono uppercase tracking-wider text-stone-950 dark:text-white">
                {isEn ? "MENTOR FEEDBACK ON IDP" : "UMPAN BALIK MENTOR PADA IDP"} ({mentorFeedback.length})
              </h3>
            </div>
          </div>

          {mentorFeedback.length === 0 && discussions.length === 0 ? (
            <p className="text-xs text-stone-500 leading-relaxed">
              {isEn
                ? "No mentor feedback recorded for this IDP yet. When your mentor reviews your roadmap or activities, their guidance will appear here."
                : "Belum ada catatan umpan balik mentor untuk IDP ini. Masukan mentor akan muncul otomatis di sini."}
            </p>
          ) : (
            <div className="space-y-4">
              {mentorFeedback.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/60 dark:bg-amber-950/20 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-black text-stone-950 dark:text-white">{fb.mentorName}</span>
                    {fb.rating !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {fb.rating}/5
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                    {fb.feedbackText}
                  </p>
                  <span className="text-[10px] font-mono text-[#475569] block">
                    {new Date(fb.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}

              {/* Linked IDP Mentoring Discussion Threads */}
              {discussions.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/50 space-y-3"
                >
                  <p className="text-xs font-black text-stone-950 dark:text-white">{d.title}</p>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {d.comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-stone-900 dark:text-white">
                            {c.userName}{" "}
                            <span className="font-mono text-[10px] text-[#0640E5]">({c.userRole})</span>
                          </span>
                          <span className="text-[10px] font-mono text-[#475569]">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-stone-600 dark:text-stone-300">{c.message}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isEn ? "Reply to mentor discussion..." : "Balas diskusi mentor..."}
                      value={replyText[d.id] || ""}
                      onChange={(e) =>
                        setReplyText((prev) => ({ ...prev, [d.id]: e.target.value }))
                      }
                      className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs bg-white dark:border-stone-700 dark:bg-stone-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendReply(d.id)}
                      disabled={sendingDiscId === d.id}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0640E5] cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Historical Progress Logs */}
        <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-7 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#0640E5]" />
              <h3 className="text-sm font-black font-mono uppercase tracking-wider text-stone-950 dark:text-white">
                {isEn ? "HISTORICAL PROGRESS TIMELINE" : "RIWAYAT PROGRES AKTIVITAS"} ({progressLogs.length})
              </h3>
            </div>
          </div>

          {progressLogs.length === 0 ? (
            <p className="text-xs text-stone-500">
              {isEn
                ? "Status transitions and milestone evidence submissions will be logged chronologically here."
                : "Setiap perubahan status aktivitas dan pengiriman bukti akan tercatat secara kronologis di sini."}
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {progressLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5 text-xs dark:border-stone-800 dark:bg-stone-950/50 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-950 dark:text-white">{log.activityTitle}</span>
                    <span className="font-mono text-[10px] text-[#475569]">
                      {new Date(log.loggedAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-stone-500">{log.statusBefore}</span>
                    <span>→</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {log.statusAfter}
                    </span>
                  </div>
                  {log.notes && <p className="text-[11px] text-stone-600 dark:text-[#475569]">{log.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Historical IDPs Archive Table */}
      {planHistory.length > 0 && (
        <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-7 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-4">
          <h3 className="text-sm font-black font-mono uppercase tracking-wider text-stone-950 dark:text-white">
            {isEn ? "IDP VERSION HISTORY" : "RIWAYAT RENCANA PENGEMBANGAN (IDP)"}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 text-[11px] font-mono uppercase text-stone-500 dark:border-stone-800">
                <tr>
                  <th className="p-3">{isEn ? "Plan Title" : "Judul Rencana"}</th>
                  <th className="p-3">{isEn ? "Target Career" : "Target Karier"}</th>
                  <th className="p-3">{isEn ? "Status" : "Status"}</th>
                  <th className="p-3">{isEn ? "Progress" : "Progres"}</th>
                  <th className="p-3">{isEn ? "Deadline" : "Tenggat"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {planHistory.map((h) => (
                  <tr key={h.id}>
                    <td className="p-3 font-bold text-stone-950 dark:text-white">{h.title}</td>
                    <td className="p-3 text-stone-600 dark:text-stone-300">{h.targetCareerTitle}</td>
                    <td className="p-3">
                      <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-[10px] font-bold">
                        {h.status}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-[#0640E5]">{h.progressPercentage}%</td>
                    <td className="p-3 font-mono text-stone-500">{h.targetEndDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
