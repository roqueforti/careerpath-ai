"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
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
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
          <span className="font-mono text-xs uppercase tracking-widest text-stone-500 font-bold">
            {isEn ? "Synchronizing Mentoring Workspace..." : "Memuat Ekosistem Mentoring..."}
          </span>
        </div>
      </div>
    );
  }

  const isMentor = currentUser?.role === "MENTOR";
  const pendingReqCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 selection:bg-red-600 selection:text-white pb-16 font-sans">
      {/* 1. Telemetry Strip */}
      <div className="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-6 font-mono text-[11px] font-bold uppercase tracking-widest text-stone-600 dark:text-stone-400 items-center">
          <span className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-red-600 animate-pulse" />
            HUMAN MENTORING & ASYNC GUIDANCE
          </span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span>GURU BK · DOSEN · ALUMNI · PRAKTISI · KONSELOR</span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span>CHAT · DISCUSSION · DOC & VIDEO FEEDBACK · TASKS</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* 2. Masthead */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800 pb-8 lg:pb-0 lg:pr-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-stone-900 text-white dark:bg-white dark:text-stone-950 px-2.5 py-1 rounded">
                  GUIDANCE {"//"} {isMentor ? "MENTOR DESK" : "MENTEE WORKSPACE"}
                </span>
                <span className="font-mono text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                  VERIFIED HUMAN FEEDBACK
                </span>
              </div>

              <div>
                <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-stone-950 dark:text-white leading-[0.94]">
                  {isMentor ? "MENTOR" : "HUMAN"} <br />
                  <span className="text-red-600 underline decoration-red-200 underline-offset-8">
                    {isMentor ? "STUDIO." : "MENTOR."}
                  </span>
                </h1>
                <p className="mt-4 text-sm text-stone-600 dark:text-stone-400 max-w-xl leading-relaxed">
                  {isMentor
                    ? isEn
                      ? "Review authorized mentees, evaluate PROVE evidence, deliver IDP & asynchronous document/video feedback, and track assigned tasks."
                      : "Kelola pengajuan bimbingan, tinjau progres mentee terotorisasi, validasi bukti PROVE, dan kirim umpan balik asinkron pada IDP maupun portofolio."
                    : isEn
                      ? "Discover verified counselors, lecturers, alumni, and practitioners, submit mentoring requests, and collaborate asynchronously."
                      : "Temukan Guru BK, Dosen, Alumni, Konselor, dan Praktisi Industri; ajukan bimbingan; dan berkolaborasi secara asinkron melalui chat, diskusi, dokumen, serta video feedback."}
                </p>
              </div>

              {/* Active Relationship Banner */}
              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-stone-950 text-white flex items-center justify-center font-bold shrink-0">
                    <UserCheck className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase font-bold text-stone-400 block">
                      {isEn ? "ACTIVE MENTORING STATUS" : "STATUS BIMBINGAN AKTIF"}
                    </span>
                    <span className="font-bold text-xs text-stone-950 dark:text-white">
                      {isMentor
                        ? `${mentees.length} Mentee Aktif · ${pendingReqCount} Pengajuan Pending`
                        : assignedMentors.length > 0
                          ? `Terhubung dengan: ${assignedMentors.map((m) => m.name).join(", ")}`
                          : "Belum terhubung — pilih mentor di direktori di bawah"}
                    </span>
                  </div>
                </div>

                {isMentor && mentees.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 font-mono text-xs font-black uppercase text-white hover:bg-red-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> {isEn ? "Assign Task" : "Beri Tugas"}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="relative h-72 sm:h-80 rounded-3xl overflow-hidden border border-stone-200/90 dark:border-stone-800 shadow-xl group">
              <Image
                src="/students_collaborating_floor.jpg"
                alt="Students collaborating with career mentor"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />

              <div className="absolute top-4 left-4 bg-stone-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white font-mono text-[11px] font-bold flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                ASYNC HUMAN-IN-THE-LOOP
              </div>

              <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-4 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-lg flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase font-bold text-stone-500">
                    TASKS & THREADS
                  </span>
                  <div className="text-xl font-black text-stone-950 dark:text-white">
                    {tasks.length} Tugas · {discussions.length} Diskusi
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full font-mono text-[11px] font-bold border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> RBAC GUARDED
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-stone-200 dark:border-stone-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("DISCOVER_OR_ROSTER")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold border cursor-pointer ${
              activeTab === "DISCOVER_OR_ROSTER"
                ? "bg-stone-950 text-white border-stone-950 dark:bg-white dark:text-stone-950"
                : "bg-white text-stone-700 border-stone-200 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
            }`}
          >
            <Users className="h-3.5 w-3.5 text-red-600" />
            {isMentor
              ? isEn ? `Mentees & Requests (${mentees.length})` : `Mentee & Pengajuan (${mentees.length})`
              : isEn ? "Discover Mentors & Requests" : "Direktori Mentor & Pengajuan"}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("TASKS_AND_ASYNC")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold border cursor-pointer ${
              activeTab === "TASKS_AND_ASYNC"
                ? "bg-stone-950 text-white border-stone-950 dark:bg-white dark:text-stone-950"
                : "bg-white text-stone-700 border-stone-200 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 text-red-600" />
            {isEn
              ? `Async Chat, Tasks & Feedback (${discussions.length + tasks.length})`
              : `Tugas & Diskusi Asinkron (${discussions.length + tasks.length})`}
          </button>

          {!isMentor && (
            <button
              type="button"
              onClick={() => setActiveTab("FEEDBACK_HISTORY")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold border cursor-pointer ${
                activeTab === "FEEDBACK_HISTORY"
                  ? "bg-stone-950 text-white border-stone-950 dark:bg-white dark:text-stone-950"
                  : "bg-white text-stone-700 border-stone-200 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
              }`}
            >
              <History className="h-3.5 w-3.5 text-red-600" />
              {isEn
                ? `Feedback History (${feedbackHistory.length})`
                : `Riwayat Feedback (${feedbackHistory.length})`}
            </button>
          )}
        </div>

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
                <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-red-600" />
                    <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
                      ASSIGNED MENTEES ({mentees.length})
                    </h2>
                  </div>
                </div>

                {mentees.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-stone-300 p-10 text-center text-xs text-stone-500">
                    Belum ada mentee aktif yang terhubung. Terima pengajuan di atas untuk mulai membimbing.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {mentees.map((m, idx) => (
                      <div
                        key={m.id}
                        className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-2xs flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-black text-stone-400">
                              MENTEE {"//"} {String(idx + 1).padStart(2, "0")}
                            </span>
                            <MaturityBadge stage={m.careerMaturity} />
                          </div>

                          <div>
                            <h3 className="text-lg font-black text-stone-950 dark:text-white">{m.name}</h3>
                            <p className="text-xs text-stone-400 font-mono">{m.educationLevel}</p>
                          </div>

                          <div className="rounded-2xl bg-stone-50 dark:bg-stone-950/60 p-3.5 text-xs border border-stone-200/80 dark:border-stone-800 space-y-1">
                            <p className="text-stone-600 dark:text-stone-300">
                              <strong>Target:</strong> {m.targetCareerTitle || "Belum dipilih"}
                            </p>
                            {m.activeIdpTitle && (
                              <p className="text-stone-600 dark:text-stone-300">
                                <strong>IDP:</strong> {m.idpProgressPercentage}%
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[11px] font-bold flex items-center gap-1">
                            {m.pendingEvidenceCount > 0 ? (
                              <>
                                <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                                <span className="text-red-600">{m.pendingEvidenceCount} Pending</span>
                              </>
                            ) : (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <Check className="h-3.5 w-3.5" /> Clean
                              </span>
                            )}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setReviewMenteeId(m.id)}
                              className="rounded-full bg-red-600 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-700 cursor-pointer"
                            >
                              Tinjau & Validasi
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMenteeId(m.id);
                                setShowTaskModal(true);
                              }}
                              className="font-mono text-xs font-bold text-stone-900 dark:text-white hover:text-red-600 cursor-pointer"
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
            <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
              {isEn ? "MENTORING & EVIDENCE FEEDBACK HISTORY" : "RIWAYAT UMPAN BALIK MENTOR"} ({feedbackHistory.length})
            </h2>
            {feedbackHistory.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 dark:border-stone-700 p-10 text-center text-xs text-stone-500">
                Belum ada riwayat umpan balik dari mentor pada IDP maupun portofolio PROVE Anda.
              </div>
            ) : (
              <div className="space-y-3">
                {feedbackHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-[10px] font-bold uppercase text-red-600">
                        {item.source === "IDP_FEEDBACK" ? "IDP GUIDANCE" : `PROVE EVIDENCE (${item.status})`}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.rating !== null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-800">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {item.rating}/5
                          </span>
                        )}
                        <span className="font-mono text-[10px] text-stone-400">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                        </span>
                      </div>
                    </div>
                    <p className="font-bold text-stone-950 dark:text-white">
                      {item.targetTitle} — <span className="text-stone-500 font-normal">oleh {item.mentorName}</span>
                    </p>
                    <p className="text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-950/60 p-3 rounded-xl">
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
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-red-600" />
                  <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
                    MENTORING TASKS ({tasks.length})
                  </h2>
                </div>
                {isMentor && mentees.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(true)}
                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    + Beri Tugas Baru
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {tasks.map((t, idx) => (
                  <div
                    key={t.id}
                    className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] font-black uppercase text-stone-400">
                          TASK {"//"} #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            t.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                              : t.status === "SUBMITTED"
                                ? "bg-stone-900 text-white border-stone-900"
                                : "bg-amber-100 text-amber-900 border-amber-300"
                          }`}
                        >
                          {t.status}
                        </span>
                        <span className="font-mono text-[10px] text-stone-500">TENGGAT: {t.dueDate}</span>
                      </div>

                      <h3 className="text-base font-black text-stone-950 dark:text-white">{t.title}</h3>
                      <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-w-3xl">
                        {t.description}
                      </p>
                      <p className="font-mono text-[11px] text-stone-500">
                        {isMentor ? `MENTEE: ${t.menteeName}` : `MENTOR: ${t.mentorName}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isMentor ? (
                        t.status !== "COMPLETED" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateTaskStatus(t.id, "COMPLETED")}
                            className="rounded-full bg-emerald-600 px-5 py-2 font-mono text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            Tandai Selesai
                          </button>
                        )
                      ) : t.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => handleUpdateTaskStatus(t.id, "SUBMITTED")}
                          className="rounded-full bg-red-600 px-5 py-2 font-mono text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                        >
                          Kirim Hasil Tugas
                        </button>
                      ) : t.status === "SUBMITTED" ? (
                        <span className="font-mono text-xs text-stone-500 font-bold bg-stone-100 px-3 py-1.5 rounded-full">
                          MENUNGGU REVIEW
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-emerald-600 font-black flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="h-4 w-4" /> SELESAI
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <div className="rounded-3xl border-2 border-dashed border-stone-200 dark:border-stone-800 p-8 text-center text-xs font-mono text-stone-400">
                    BELUM ADA TUGAS MENTORING AKTIF
                  </div>
                )}
              </div>
            </section>

            {/* Asynchronous Interaction Threads */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-red-600" />
                  <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
                    ASYNC DISCUSSION, CHAT & FEEDBACK ({discussions.length})
                  </h2>
                </div>

                {(isMentor ? mentees.length > 0 : assignedMentors.length > 0) && (
                  <button
                    type="button"
                    onClick={() => setShowNewThreadModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 dark:bg-white px-4 py-1.5 text-xs font-bold text-white dark:text-stone-950 hover:bg-red-600 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Mulai Topik Baru
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {discussions.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3 flex-wrap gap-2">
                      <div>
                        <span className="font-black text-sm text-stone-950 dark:text-white block">
                          {d.title}
                        </span>
                        <span className="text-[11px] text-stone-500">
                          Mentor: {d.mentorName} · Mentee: {d.menteeName}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-stone-600 bg-stone-100 dark:bg-stone-800 dark:text-stone-300 px-2.5 py-0.5 rounded-full">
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
                                ? "bg-red-50/40 dark:bg-red-950/20 border-red-200/70 dark:border-red-900/50"
                                : "bg-stone-50 dark:bg-stone-950/60 border-stone-200/70 dark:border-stone-800"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <span className={`font-black ${isM ? "text-red-700 dark:text-red-300" : "text-stone-900 dark:text-white"}`}>
                                  {c.userName} ({c.userRole})
                                </span>
                                {c.interactionType && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-2 py-0.5 text-[9px] font-mono font-bold text-stone-600 dark:text-stone-300">
                                    {c.interactionType === "VIDEO_FEEDBACK" ? (
                                      <Video className="h-2.5 w-2.5 text-red-600" />
                                    ) : c.interactionType === "DOCUMENT_FEEDBACK" ? (
                                      <FileText className="h-2.5 w-2.5 text-red-600" />
                                    ) : null}
                                    {c.interactionType}
                                  </span>
                                )}
                              </div>
                              <span className="font-mono text-[10px] text-stone-400">
                                {new Date(c.createdAt).toLocaleString()}
                              </span>
                            </div>

                            <p className="text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line">
                              {c.message}
                            </p>

                            {c.attachmentUrl && (
                              <a
                                href={c.attachmentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline pt-1"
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
                    <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                          className="rounded-xl border border-stone-200 px-3 py-2 text-xs bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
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
                            className="sm:col-span-2 rounded-xl border border-stone-200 px-3 py-2 text-xs bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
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
                          className="flex-1 rounded-full border border-stone-200 px-4 py-2 text-xs bg-stone-50 dark:border-stone-700 dark:bg-stone-800 focus:border-red-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendComment(d.id)}
                          className="rounded-full bg-red-600 px-5 py-2 font-mono text-xs font-bold text-white hover:bg-red-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Kirim</span> <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {discussions.length === 0 && (
                  <div className="rounded-3xl border-2 border-dashed border-stone-200 dark:border-stone-800 p-8 text-center text-xs font-mono text-stone-400">
                    BELUM ADA UTAS DISKUSI TERBUKA
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Task Creation Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-stone-900 p-7 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-mono text-sm font-black uppercase">BERI TUGAS MENTORING</h3>
              <button type="button" onClick={() => setShowTaskModal(false)} className="text-stone-400 cursor-pointer">
                TUTUP
              </button>
            </div>

            <select
              value={selectedMenteeId}
              onChange={(e) => setSelectedMenteeId(e.target.value)}
              className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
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
              className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
            />

            <textarea
              rows={3}
              placeholder="Instruksi pengerjaan..."
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
            />

            <input
              type="date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTaskModal(false)}
                className="rounded-full border px-4 py-2 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleCreateTask}
                className="rounded-full bg-red-600 px-5 py-2 font-bold text-white cursor-pointer"
              >
                Tugaskan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Async Discussion Thread Modal */}
      {showNewThreadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateThread}
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-stone-900 p-7 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-mono text-sm font-black uppercase">MULAI TOPIK INTERAKSI ASINKRON</h3>
              <button type="button" onClick={() => setShowNewThreadModal(false)} className="text-stone-400 cursor-pointer">
                TUTUP
              </button>
            </div>

            <div>
              <label className="font-bold block mb-1">{isMentor ? "Mentee Tujuan" : "Mentor Tujuan"}</label>
              <select
                value={threadCounterpartId}
                onChange={(e) => setThreadCounterpartId(e.target.value)}
                className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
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
                <label className="font-bold block mb-1">Konteks Modul</label>
                <select
                  value={threadTargetType}
                  onChange={(e) =>
                    setThreadTargetType(
                      e.target.value as "IDP" | "PORTFOLIO_ITEM" | "EVIDENCE" | "GENERAL"
                    )
                  }
                  className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
                >
                  <option value="GENERAL">Umum</option>
                  <option value="IDP">IDP (DEVELOP)</option>
                  <option value="PORTFOLIO_ITEM">Portofolio (PROVE)</option>
                  <option value="EVIDENCE">Dokumen Bukti</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Kanal Feedback</label>
                <select
                  value={threadChannel}
                  onChange={(e) =>
                    setThreadChannel(
                      e.target.value as "CHAT" | "DISCUSSION" | "DOCUMENT_FEEDBACK" | "VIDEO_FEEDBACK"
                    )
                  }
                  className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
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
              className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
            />

            {(threadChannel === "DOCUMENT_FEEDBACK" || threadChannel === "VIDEO_FEEDBACK") && (
              <input
                type="url"
                placeholder="https://... (Tautan dokumen review atau video Loom)"
                value={threadAttachmentUrl}
                onChange={(e) => setThreadAttachmentUrl(e.target.value)}
                className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
              />
            )}

            <textarea
              rows={3}
              required
              placeholder="Tulis pesan pembuka..."
              value={threadMessage}
              onChange={(e) => setThreadMessage(e.target.value)}
              className="w-full rounded-xl border border-stone-200 p-2.5 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewThreadModal(false)}
                className="rounded-full border px-4 py-2 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-full bg-red-600 px-5 py-2 font-bold text-white cursor-pointer"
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
