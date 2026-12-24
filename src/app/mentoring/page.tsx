"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  CheckCircle2,
  MessageSquare,
  Send,
  Plus,
  ShieldCheck,
  Calendar,
  AlertCircle,
  UserCheck,
  Radio,
  Check,
  Video,
  FileText,
  ExternalLink,
  History,
  Star,
} from "lucide-react";
import { MaturityBadge } from "@/components/MaturityBadge";
import { KoriLoadingView } from "@/components/KoriMascot";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import MentorDirectorySection, {
  MentorDirectoryEntry,
  MentoringRequestEntry,
} from "@/components/mentoring/MentorDirectorySection";
import {
  IncomingRequestsQueue,
  MenteeReviewModal,
  MentorProfileSettingsCard,
} from "@/components/mentoring/MentorDeskPanels";

interface Mentee {
  id: string;
  name: string;
  email: string;
  educationLevel: string;
  careerMaturity: string;
  targetCareerTitle?: string | null;
  activeIdpId?: string | null;
  activeIdpTitle?: string | null;
  idpProgressPercentage?: number;
  pendingEvidenceCount: number;
}

interface MentoringTask {
  id: string;
  mentorId: string;
  mentorName?: string;
  menteeId: string;
  menteeName?: string;
  title: string;
  description: string;
  dueDate: string;
  status: "PENDING" | "SUBMITTED" | "COMPLETED" | "REJECTED";
}

interface Discussion {
  id: string;
  mentorId: string;
  menteeId: string;
  mentorName?: string;
  menteeName?: string;
  title: string;
  targetType: string;
  comments: Array<{
    id: string;
    userName: string;
    userRole: string;
    message: string;
    interactionType?: string;
    attachmentUrl?: string | null;
    createdAt: string;
  }>;
}

interface FeedbackHistoryEntry {
  id: string;
  source: "IDP_FEEDBACK" | "EVIDENCE_REVIEW";
  mentorName: string;
  targetTitle: string;
  feedbackText: string;
  rating: number | null;
  status?: string;
  createdAt: string;
}

export default function MentoringPage() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [currentUser, setCurrentUser] = useState<{ id: string; role: string; fullName?: string } | null>(null);
  const [mentees, setMentees] = useState<Mentee[]>([]);
  const [directoryMentors, setDirectoryMentors] = useState<MentorDirectoryEntry[]>([]);
  const [assignedMentors, setAssignedMentors] = useState<MentorDirectoryEntry[]>([]);
  const [requests, setRequests] = useState<MentoringRequestEntry[]>([]);
  const [feedbackHistory, setFeedbackHistory] = useState<FeedbackHistoryEntry[]>([]);
  const [tasks, setTasks] = useState<MentoringTask[]>([]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);

  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"DISCOVER_OR_ROSTER" | "TASKS_AND_ASYNC" | "FEEDBACK_HISTORY">(
    "DISCOVER_OR_ROSTER"
  );
  const [loading, setLoading] = useState(true);

  // Mentor Dossier Review Modal
  const [reviewMenteeId, setReviewMenteeId] = useState<string | null>(null);

  // New Task Modal (Mentor)
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedMenteeId, setSelectedMenteeId] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("2026-12-31");

  // New Async Discussion Thread Modal
  const [showNewThreadModal, setShowNewThreadModal] = useState(false);
  const [threadCounterpartId, setThreadCounterpartId] = useState("");
  const [threadTitle, setThreadTitle] = useState("");
  const [threadTargetType, setThreadTargetType] = useState<"IDP" | "PORTFOLIO_ITEM" | "EVIDENCE" | "GENERAL">(
    "GENERAL"
  );
  const [threadChannel, setThreadChannel] = useState<
    "CHAT" | "DISCUSSION" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK"
  >("CHAT");
  const [threadMessage, setThreadMessage] = useState("");
  const [threadAttachmentUrl, setThreadAttachmentUrl] = useState("");

  // Comment Reply State
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});
  const [commentChannel, setCommentChannel] = useState<
    Record<string, "CHAT" | "DISCUSSION" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK">
  >({});
  const [commentAttachment, setCommentAttachment] = useState<Record<string, string>>({});

  async function refreshAll(cat = categoryFilter) {
    const meRes = await fetch("/api/auth/me");
    if (!meRes.ok) return;
    const meJson = await meRes.json();
    const u = meJson.user;
    setCurrentUser(u);

    const commonReqs = [
      fetch("/api/mentor/tasks"),
      fetch("/api/mentor/discussions"),
      fetch("/api/mentor/requests"),
    ];

    if (u?.role === "MENTOR") {
      const [tRes, dRes, rRes, mRes] = await Promise.all([
        ...commonReqs,
        fetch("/api/mentor/mentees"),
      ]);
      if (tRes.ok) setTasks((await tRes.json()).tasks || []);
      if (dRes.ok) setDiscussions((await dRes.json()).discussions || []);
      if (rRes.ok) setRequests((await rRes.json()).requests || []);
      if (mRes.ok) {
        const mJson = await mRes.json();
        const mList = mJson.mentees || [];
        setMentees(mList);
        if (mList.length > 0 && !selectedMenteeId) setSelectedMenteeId(mList[0].id);
        if (mList.length > 0 && !threadCounterpartId) setThreadCounterpartId(mList[0].id);
      }
    } else {
      const [tRes, dRes, rRes, discovRes] = await Promise.all([
        ...commonReqs,
        fetch(`/api/mentor/discover?category=${encodeURIComponent(cat)}`),
      ]);
      if (tRes.ok) setTasks((await tRes.json()).tasks || []);
      if (dRes.ok) setDiscussions((await dRes.json()).discussions || []);
      if (rRes.ok) setRequests((await rRes.json()).requests || []);
      if (discovRes.ok) {
        const dJson = await discovRes.json();
        setDirectoryMentors(dJson.mentors || []);
        const assigned = dJson.assignedMentors || [];
        setAssignedMentors(assigned);
        setFeedbackHistory(dJson.feedbackHistory || []);
        if (assigned.length > 0 && !threadCounterpartId) setThreadCounterpartId(assigned[0].id);
      }
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (!meRes.ok || cancelled) {
          if (!cancelled) setLoading(false);
          return;
        }
        const meJson = await meRes.json();
        const u = meJson.user;
        if (cancelled) return;
        setCurrentUser(u);

        if (u?.role === "MENTOR") {
          const [tRes, dRes, rRes, mRes] = await Promise.all([
            fetch("/api/mentor/tasks"),
            fetch("/api/mentor/discussions"),
            fetch("/api/mentor/requests"),
            fetch("/api/mentor/mentees"),
          ]);
          if (cancelled) return;
          if (tRes.ok) setTasks((await tRes.json()).tasks || []);
          if (dRes.ok) setDiscussions((await dRes.json()).discussions || []);
          if (rRes.ok) setRequests((await rRes.json()).requests || []);
          if (mRes.ok) {
            const mList = (await mRes.json()).mentees || [];
            setMentees(mList);
            if (mList.length > 0) {
              setSelectedMenteeId(mList[0].id);
              setThreadCounterpartId(mList[0].id);
            }
          }
        } else {
          const [tRes, dRes, rRes, discovRes] = await Promise.all([
            fetch("/api/mentor/tasks"),
            fetch("/api/mentor/discussions"),
            fetch("/api/mentor/requests"),
            fetch(`/api/mentor/discover?category=${encodeURIComponent(categoryFilter)}`),
          ]);
          if (cancelled) return;
          if (tRes.ok) setTasks((await tRes.json()).tasks || []);
          if (dRes.ok) setDiscussions((await dRes.json()).discussions || []);
          if (rRes.ok) setRequests((await rRes.json()).requests || []);
          if (discovRes.ok) {
            const dJson = await discovRes.json();
            setDirectoryMentors(dJson.mentors || []);
            const assigned = dJson.assignedMentors || [];
            setAssignedMentors(assigned);
            setFeedbackHistory(dJson.feedbackHistory || []);
            if (assigned.length > 0) setThreadCounterpartId(assigned[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load mentoring data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [categoryFilter]);

  async function handleCreateTask() {
    if (!selectedMenteeId || !taskTitle || !taskDesc) return;
    const res = await fetch("/api/mentor/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        menteeId: selectedMenteeId,
        title: taskTitle,
        description: taskDesc,
        dueDate: taskDueDate,
      }),
    });
    if (res.ok) {
      setShowTaskModal(false);
      setTaskTitle("");
      setTaskDesc("");
      await refreshAll();
    }
  }

  async function handleUpdateTaskStatus(taskId: string, newStatus: MentoringTask["status"]) {
    const res = await fetch("/api/mentor/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status: newStatus }),
    });
    if (res.ok) await refreshAll();
  }

  async function handleCreateThread(e: React.FormEvent) {
    e.preventDefault();
    if (!threadCounterpartId || !threadTitle.trim() || !threadMessage.trim()) return;
    const res = await fetch("/api/mentor/discussions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_thread",
        counterpartId: threadCounterpartId,
        title: threadTitle.trim(),
        targetType: threadTargetType,
        initialMessage: threadMessage.trim(),
        interactionType: threadChannel,
        attachmentUrl: threadAttachmentUrl.trim() || undefined,
      }),
    });
    if (res.ok) {
      setShowNewThreadModal(false);
      setThreadTitle("");
      setThreadMessage("");
      setThreadAttachmentUrl("");
      await refreshAll();
    }
  }

  async function handleSendComment(discussionId: string) {
    const msg = (commentInput[discussionId] || "").trim();
    if (!msg) return;
    const res = await fetch("/api/mentor/discussions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        discussionId,
        message: msg,
        interactionType: commentChannel[discussionId] || "CHAT",
        attachmentUrl: commentAttachment[discussionId]?.trim() || undefined,
      }),
    });
    if (res.ok) {
      setCommentInput((prev) => ({ ...prev, [discussionId]: "" }));
      setCommentAttachment((prev) => ({ ...prev, [discussionId]: "" }));
      await refreshAll();
    }
  }

  if (loading) {
    return (
      <KoriLoadingView
        title={isEn ? "Kori is loading the Mentoring Hub…" : "Kori sedang memuat Ekosistem Mentoring…"}
        subtitle={isEn ? "Connecting mentor directory and feedback channels." : "Menghubungkan direktori pembimbing dan diskusi."}
      />
    );
  }

  const isMentor = currentUser?.role === "MENTOR";
  const pendingReqCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <div className="min-h-screen text-[#172033] selection:bg-[#2563EB] selection:text-white pb-24 lg:pb-16 font-sans">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-5">
        {/* Clean Header + Primary CTA */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172554]">
              {isMentor
                ? isEn ? "Mentor Workspace" : "Portal Mentor"
                : isEn ? "Mentor Portal" : "Portal Mentor"}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-snug">
              {isMentor
                ? isEn
                  ? "Manage mentoring sessions, review mentee evidence, and deliver asynchronous feedback."
                  : "Kelola sesi bimbingan, tinjau progres mentee, dan berikan umpan balik dokumen/video."
                : isEn
                  ? "Discover verified Guru BK, lecturers, and practitioners, submit mentoring requests, and track active tasks."
                  : "Terhubung dengan Guru BK, dosen, dan praktisi industri untuk konsultasi karier serta tinjauan portofolio."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#DCE7F7] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("DISCOVER_OR_ROSTER")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "DISCOVER_OR_ROSTER"
                    ? "bg-[#2563EB] text-white shadow-2xs"
                    : "text-[#64748B] hover:text-[#172554]"
                }`}
              >
                {isMentor
                  ? `Mentee (${mentees.length})`
                  : isEn ? `Mentors (${directoryMentors.length})` : `Direktori (${directoryMentors.length})`}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("TASKS_AND_ASYNC")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "TASKS_AND_ASYNC"
                    ? "bg-[#2563EB] text-white shadow-2xs"
                    : "text-[#64748B] hover:text-[#172554]"
                }`}
              >
                {isEn ? `Tasks & Threads (${discussions.length + tasks.length})` : `Diskusi & Tugas (${discussions.length + tasks.length})`}
              </button>

              {!isMentor && (
                <button
                  type="button"
                  onClick={() => setActiveTab("FEEDBACK_HISTORY")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "FEEDBACK_HISTORY"
                      ? "bg-[#2563EB] text-white shadow-2xs"
                      : "text-[#64748B] hover:text-[#172554]"
                  }`}
                >
                  {isEn ? `History (${feedbackHistory.length})` : `Riwayat (${feedbackHistory.length})`}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (isMentor && mentees.length > 0) {
                  setShowTaskModal(true);
                } else {
                  setActiveTab(activeTab === "DISCOVER_OR_ROSTER" ? "TASKS_AND_ASYNC" : "DISCOVER_OR_ROSTER");
                }
              }}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>
                {isMentor
                  ? isEn ? "Assign Task" : "Beri Tugas"
                  : isEn ? "Schedule Session" : "Jadwalkan Sesi"}
              </span>
            </button>
          </div>
        </section>

        {/* 12-Col Mentoring Workspace Grid Above the Fold */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT (8 cols): Active Directory / Roster / Discussions Workspace */}
          <div className="lg:col-span-8 space-y-6">
        {/* 4. Tab Body */}
        {activeTab === "DISCOVER_OR_ROSTER" ? (
          isMentor ? (
            <div className="space-y-8">
              <MentorProfileSettingsCard isEn={isEn} onUpdated={refreshAll} />

              <IncomingRequestsQueue
                requests={requests}
                isEn={isEn}
                onResponded={refreshAll}
              />

              {/* Assigned Mentees Roster */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                      ASSIGNED MENTEES ({mentees.length})
                    </h2>
                  </div>
                </div>

                {mentees.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center text-xs text-[#64748B]">
                    Belum ada mentee aktif yang terhubung. Terima pengajuan di atas untuk mulai membimbing.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {mentees.map((m, idx) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-bold text-[#64748B]">
                              MENTEE {"//"} {String(idx + 1).padStart(2, "0")}
                            </span>
                            <MaturityBadge stage={m.careerMaturity} />
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-[#172033]">{m.name}</h3>
                            <p className="text-xs text-[#64748B] font-mono">{m.educationLevel}</p>
                          </div>

                          <div className="rounded-xl bg-[#F8FAFC] p-3.5 text-xs border border-[#E2E8F0] space-y-1">
                            <p className="text-[#475569]">
                              <strong className="text-[#172033]">Target:</strong> {m.targetCareerTitle || "Belum dipilih"}
                            </p>
                            {m.activeIdpTitle && (
                              <p className="text-[#475569]">
                                <strong className="text-[#172033]">IDP:</strong> {m.idpProgressPercentage}%
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[11px] font-bold flex items-center gap-1">
                            {m.pendingEvidenceCount > 0 ? (
                              <>
                                <AlertCircle className="h-3.5 w-3.5 text-[#D97706]" />
                                <span className="text-[#D97706]">{m.pendingEvidenceCount} Pending</span>
                              </>
                            ) : (
                              <span className="text-[#0D9488] flex items-center gap-1">
                                <Check className="h-3.5 w-3.5" /> Clean
                              </span>
                            )}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setReviewMenteeId(m.id)}
                              className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-3.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer transition-colors"
                            >
                              Tinjau &amp; Validasi
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMenteeId(m.id);
                                setShowTaskModal(true);
                              }}
                              className="font-mono text-xs font-bold text-[#2563EB] hover:text-[#1E40AF] cursor-pointer"
                            >
                              + Tugas
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : (
            <MentorDirectorySection
              mentors={directoryMentors}
              requests={requests}
              categoryFilter={categoryFilter}
              onChangeCategory={setCategoryFilter}
              isEn={isEn}
              onRefresh={refreshAll}
            />
          )
        ) : activeTab === "FEEDBACK_HISTORY" ? (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
              {isEn ? "MENTORING & EVIDENCE FEEDBACK HISTORY" : "RIWAYAT UMPAN BALIK MENTOR"} ({feedbackHistory.length})
            </h2>
            {feedbackHistory.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center text-xs text-[#64748B]">
                Belum ada riwayat umpan balik dari mentor pada IDP maupun portofolio PROVE Anda.
              </div>
            ) : (
              <div className="space-y-3">
                {feedbackHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#2563EB]">
                        {item.source === "IDP_FEEDBACK" ? "IDP GUIDANCE" : `PROVE EVIDENCE (${item.status})`}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.rating !== null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#D97706]/25 px-2.5 py-0.5 font-bold text-[#B45309]">
                            <Star className="h-3 w-3 fill-[#D97706] text-[#D97706]" /> {item.rating}/5
                          </span>
                        )}
                        <span className="font-mono text-[10px] text-[#64748B]">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                        </span>
                      </div>
                    </div>
                    <p className="font-bold text-[#172033]">
                      {item.targetTitle} · <span className="text-[#64748B] font-normal">oleh {item.mentorName}</span>
                    </p>
                    <p className="text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-xl">
                      {item.feedbackText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* TASKS & ASYNCHRONOUS INTERACTION CONSOLE */
          <div className="space-y-10">
            {/* Tasks Pipeline */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                    MENTORING TASKS ({tasks.length})
                  </h2>
                </div>
                {isMentor && mentees.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(true)}
                    className="text-xs font-semibold text-[#2563EB] hover:text-[#1E40AF] hover:underline cursor-pointer"
                  >
                    + Beri Tugas Baru
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {tasks.map((t, idx) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
                          TASK {"//"} #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            t.status === "COMPLETED"
                              ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/25"
                              : t.status === "SUBMITTED"
                                ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/25"
                                : "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/25"
                          }`}
                        >
                          {t.status}
                        </span>
                        <span className="font-mono text-[10px] text-[#64748B]">TENGGAT: {t.dueDate}</span>
                      </div>

                      <h3 className="text-base font-bold text-[#172033]">{t.title}</h3>
                      <p className="text-xs text-[#475569] leading-relaxed max-w-3xl">
                        {t.description}
                      </p>
                      <p className="font-mono text-[11px] text-[#64748B]">
                        {isMentor ? `MENTEE: ${t.menteeName}` : `MENTOR: ${t.mentorName}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isMentor ? (
                        t.status !== "COMPLETED" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateTaskStatus(t.id, "COMPLETED")}
                            className="rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white cursor-pointer transition-colors"
                          >
                            Tandai Selesai
                          </button>
                        )
                      ) : t.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => handleUpdateTaskStatus(t.id, "SUBMITTED")}
                          className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white cursor-pointer transition-colors"
                        >
                          Kirim Hasil Tugas
                        </button>
                      ) : t.status === "SUBMITTED" ? (
                        <span className="font-mono text-xs text-[#2563EB] font-semibold bg-[#EFF6FF] border border-[#2563EB]/25 px-3 py-1.5 rounded-full">
                          MENUNGGU REVIEW
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-[#0F766E] font-bold flex items-center gap-1.5 bg-[#CCFBF1] px-3 py-1.5 rounded-full border border-[#0D9488]/25">
                          <CheckCircle2 className="h-4 w-4" /> SELESAI
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <div className="rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-xs font-mono text-[#64748B]">
                    BELUM ADA TUGAS MENTORING AKTIF
                  </div>
                )}
              </div>
            </section>

            {/* Asynchronous Interaction Threads */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                    ASYNC DISCUSSION, CHAT &amp; FEEDBACK ({discussions.length})
                  </h2>
                </div>

                {(isMentor ? mentees.length > 0 : assignedMentors.length > 0) && (
                  <button
                    type="button"
                    onClick={() => setShowNewThreadModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white cursor-pointer shadow-sm transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Mulai Topik Baru
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {discussions.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 flex-wrap gap-2">
                      <div>
                        <span className="font-bold text-sm text-[#172033] block">
                          {d.title}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          Mentor: {d.mentorName} · Mentee: {d.menteeName}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-0.5 rounded-full">
                        {d.targetType}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {d.comments.map((c) => {
                        const isM = c.userRole === "MENTOR";
                        return (
                          <div
                            key={c.id}
                            className={`rounded-2xl p-4 text-xs border space-y-1.5 ${
                              isM
                                ? "bg-[#EFF6FF] border-[#2563EB]/20"
                                : "bg-[#F8FAFC] border-[#E2E8F0]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <span className={`font-bold ${isM ? "text-[#1E40AF]" : "text-[#172033]"}`}>
                                  {c.userName} ({c.userRole})
                                </span>
                                {c.interactionType && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E2E8F0] px-2 py-0.5 text-[9px] font-mono font-bold text-[#475569]">
                                    {c.interactionType === "VIDEO_FEEDBACK" ? (
                                      <Video className="h-2.5 w-2.5 text-[#2563EB]" />
                                    ) : c.interactionType === "DOCUMENT_FEEDBACK" ? (
                                      <FileText className="h-2.5 w-2.5 text-[#2563EB]" />
                                    ) : null}
                                    {c.interactionType}
                                  </span>
                                )}
                              </div>
                              <span className="font-mono text-[10px] text-[#64748B]">
                                {new Date(c.createdAt).toLocaleString()}
                              </span>
                            </div>

                            <p className="text-[#334155] leading-relaxed whitespace-pre-line">
                              {c.message}
                            </p>

                            {c.attachmentUrl && (
                              <a
                                href={c.attachmentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:text-[#1E40AF] hover:underline pt-1"
                              >
                                <ExternalLink className="h-3 w-3" />
                                {c.interactionType === "VIDEO_FEEDBACK"
                                  ? "Buka Rekaman Video Feedback"
                                  : "Buka Lampiran Dokumen"}
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Async Reply Controls */}
                    <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <select
                          value={commentChannel[d.id] || "CHAT"}
                          onChange={(e) =>
                            setCommentChannel((prev) => ({
                              ...prev,
                              [d.id]: e.target.value as
                                | "CHAT"
                                | "DISCUSSION"
                                | "DOCUMENT_FEEDBACK"
                                | "VIDEO_FEEDBACK",
                            }))
                          }
                          className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                        >
                          <option value="CHAT">Async Chat</option>
                          <option value="DISCUSSION">Diskusi Forum</option>
                          <option value="DOCUMENT_FEEDBACK">Document Feedback (URL)</option>
                          <option value="VIDEO_FEEDBACK">Video Feedback (URL)</option>
                        </select>

                        {(commentChannel[d.id] === "DOCUMENT_FEEDBACK" ||
                          commentChannel[d.id] === "VIDEO_FEEDBACK") && (
                          <input
                            type="url"
                            placeholder="https://... (Tautan dokumen / video Loom)"
                            value={commentAttachment[d.id] || ""}
                            onChange={(e) =>
                              setCommentAttachment((prev) => ({ ...prev, [d.id]: e.target.value }))
                            }
                            className="sm:col-span-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                          />
                        )}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Tulis balasan chat, catatan dokumen, atau ringkasan feedback..."
                          value={commentInput[d.id] || ""}
                          onChange={(e) => setCommentInput((prev) => ({ ...prev, [d.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && handleSendComment(d.id)}
                          className="flex-1 rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendComment(d.id)}
                          className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <span>Kirim</span> <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {discussions.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-6 text-center text-xs font-mono text-[#64748B]">
                    BELUM ADA UTAS DISKUSI TERBUKA
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
          </div>

          {/* RIGHT (4 cols): Mentor Overview, Sessions, Pending & History Summary */}
          <aside className="lg:col-span-4 space-y-5">
            <section className="kutub-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#EDF3FC] pb-3">
                <h2 className="text-base font-bold text-[#172554]">
                  {isEn ? "Mentoring Overview" : "Ringkasan Bimbingan"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-bold text-[#0F766E]">
                  <ShieldCheck className="h-3.5 w-3.5" /> RBAC
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-2.5">
                  <span className="text-[10px] font-bold text-[#64748B] block uppercase">AKTIF</span>
                  <span className="text-lg font-extrabold text-[#172554] tabular-nums">
                    {isMentor ? mentees.length : assignedMentors.length}
                  </span>
                </div>
                <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-2.5">
                  <span className="text-[10px] font-bold text-[#B45309] block uppercase">PENDING</span>
                  <span className="text-lg font-extrabold text-[#D97706] tabular-nums">{pendingReqCount}</span>
                </div>
                <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-2.5">
                  <span className="text-[10px] font-bold text-[#2563EB] block uppercase">TUGAS</span>
                  <span className="text-lg font-extrabold text-[#172554] tabular-nums">{tasks.length}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="text-xs font-bold text-[#172554]">
                  {isMentor ? "Mentee Terhubung" : "Sesi & Pembimbing Aktif"}
                </div>
                {(isMentor ? mentees.slice(0, 3) : assignedMentors.slice(0, 3)).map((person) => (
                  <div
                    key={person.id}
                    className="rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#172554] truncate">{person.name}</div>
                      <div className="text-[11px] text-[#64748B] truncate">
                        {isMentor ? "Aktif Bimbingan" : "Pembimbing Terverifikasi"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("TASKS_AND_ASYNC")}
                      className="text-[11px] font-semibold text-[#2563EB] hover:underline shrink-0 cursor-pointer"
                    >
                      Diskusi →
                    </button>
                  </div>
                ))}

                {(isMentor ? mentees.length : assignedMentors.length) === 0 && (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F8FF] p-3.5 text-xs text-[#64748B]">
                    {isMentor
                      ? "Belum ada mentee aktif. Tinjau pengajuan di sebelah kiri."
                      : "Pilih salah satu mentor di direktori untuk mengirim pengajuan bimbingan."}
                  </div>
                )}
              </div>
            </section>

            <section className="kutub-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#172554]">
                {isEn ? "Pending Tasks & Async Reviews" : "Aktivitas & Umpan Balik"}
              </h2>
              <div className="space-y-2 text-xs text-[#475569]">
                <div className="flex items-center justify-between rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] px-3 py-2">
                  <span>Utas Diskusi Aktif</span>
                  <strong className="text-[#172554] tabular-nums">{discussions.length}</strong>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] px-3 py-2">
                  <span>Riwayat Umpan Balik</span>
                  <strong className="text-[#0D9488] tabular-nums">{feedbackHistory.length}</strong>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* Task Creation Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Beri Tugas Mentoring">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] text-[#172033] space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
              <h3 className="text-sm font-bold uppercase text-[#172033]">BERI TUGAS MENTORING</h3>
              <button type="button" onClick={() => setShowTaskModal(false)} className="text-xs font-semibold text-[#64748B] hover:text-[#172033] cursor-pointer">
                TUTUP
              </button>
            </div>

            <select
              value={selectedMenteeId}
              onChange={(e) => setSelectedMenteeId(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              {mentees.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.educationLevel})
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Judul Tugas..."
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />

            <textarea
              rows={3}
              placeholder="Instruksi pengerjaan..."
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />

            <input
              type="date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setShowTaskModal(false)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleCreateTask}
                className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Tugaskan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Async Discussion Thread Modal */}
      {showNewThreadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Mulai Topik Interaksi Asinkron">
          <form
            onSubmit={handleCreateThread}
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] text-[#172033] space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
              <h3 className="text-sm font-bold uppercase text-[#172033]">MULAI TOPIK INTERAKSI ASINKRON</h3>
              <button type="button" onClick={() => setShowNewThreadModal(false)} className="text-xs font-semibold text-[#64748B] hover:text-[#172033] cursor-pointer">
                TUTUP
              </button>
            </div>

            <div>
              <label className="font-semibold text-[#172033] block mb-1.5">{isMentor ? "Mentee Tujuan" : "Mentor Tujuan"}</label>
              <select
                value={threadCounterpartId}
                onChange={(e) => setThreadCounterpartId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {(isMentor ? mentees : assignedMentors).map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#172033] block mb-1.5">Konteks Modul</label>
                <select
                  value={threadTargetType}
                  onChange={(e) =>
                    setThreadTargetType(
                      e.target.value as "IDP" | "PORTFOLIO_ITEM" | "EVIDENCE" | "GENERAL"
                    )
                  }
                  className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="GENERAL">Umum</option>
                  <option value="IDP">IDP (DEVELOP)</option>
                  <option value="PORTFOLIO_ITEM">Portofolio (PROVE)</option>
                  <option value="EVIDENCE">Dokumen Bukti</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#172033] block mb-1.5">Kanal Feedback</label>
                <select
                  value={threadChannel}
                  onChange={(e) =>
                    setThreadChannel(
                      e.target.value as "CHAT" | "DISCUSSION" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK"
                    )
                  }
                  className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="CHAT">Async Chat</option>
                  <option value="DISCUSSION">Diskusi Forum</option>
                  <option value="DOCUMENT_FEEDBACK">Document Feedback</option>
                  <option value="VIDEO_FEEDBACK">Video Feedback</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              required
              placeholder="Judul topik diskusi..."
              value={threadTitle}
              onChange={(e) => setThreadTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />

            {(threadChannel === "DOCUMENT_FEEDBACK" || threadChannel === "VIDEO_FEEDBACK") && (
              <input
                type="url"
                placeholder="https://... (Tautan dokumen review atau video Loom)"
                value={threadAttachmentUrl}
                onChange={(e) => setThreadAttachmentUrl(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            )}

            <textarea
              rows={3}
              required
              placeholder="Tulis pesan pembuka..."
              value={threadMessage}
              onChange={(e) => setThreadMessage(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setShowNewThreadModal(false)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Buat Diskusi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mentor Authorized Dossier & Review Modal */}
      <MenteeReviewModal
        menteeId={reviewMenteeId}
        isEn={isEn}
        onClose={() => setReviewMenteeId(null)}
        onReviewed={refreshAll}
      />
    </div>
  );
}
