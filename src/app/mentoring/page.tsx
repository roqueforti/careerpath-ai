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
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] selection:bg-[#2563EB] selection:text-white pb-16 font-sans">
      <div className="border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-5 text-xs font-medium text-[#64748B] items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-semibold text-[#2563EB] border border-[#2563EB]/20">
            <Radio className="h-3.5 w-3.5 text-[#2563EB]" />
            Portal Mentor &amp; Kolaborasi Asinkron
          </span>
          <span className="text-[#CBD5E1]">|</span>
          <span>Guru BK · Dosen · Alumni · Praktisi · Konselor</span>
          <span className="text-[#CBD5E1]">|</span>
          <span>Chat · Diskusi · Umpan Balik Dokumen &amp; Video · Tugas</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 space-y-8">
        <KoriCompanionBanner
          badge="Kori · Mentoring"
          step={5}
          message={
            isEn
              ? "Consult counselors, lecturers, or industry practitioners here for async portfolio and IDP reviews."
              : "Konsultasikan portofolio maupun rencana IDP-mu bersama guru BK, dosen, dan praktisi industri tervalidasi."
          }
        />

        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E2E8F0] pb-6 lg:pb-0 lg:pr-8 space-y-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-[#EFF6FF] border border-[#2563EB]/20 text-[#2563EB] px-3 py-1 rounded-full">
                    GUIDANCE · {isMentor ? "MENTOR DESK" : "MENTEE WORKSPACE"}
                  </span>
                  <span className="text-[11px] font-semibold text-[#0D9488] bg-[#CCFBF1]/70 border border-[#0D9488]/20 px-3 py-1 rounded-full">
                    VERIFIED HUMAN FEEDBACK
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
                    {isMentor ? "Ruang Pembimbing &" : "Portal Mentor &"}{" "}
                    <span className="text-[#2563EB]">
                      {isMentor ? "Validasi Mentee" : "Bimbingan Terarah"}
                    </span>
                  </h1>
                  <p className="mt-2.5 text-sm text-[#64748B] max-w-xl leading-relaxed">
                    {isMentor
                      ? isEn
                        ? "Review authorized mentees, evaluate PROVE evidence, deliver IDP & asynchronous document/video feedback, and track assigned tasks."
                        : "Kelola pengajuan bimbingan, tinjau progres mentee terotorisasi, validasi bukti PROVE, dan kirim umpan balik asinkron pada IDP maupun portofolio."
                      : isEn
                        ? "Discover verified counselors, lecturers, alumni, and practitioners, submit mentoring requests, and collaborate asynchronously."
                        : "Temukan Guru BK, Dosen, Alumni, Konselor, dan Praktisi Industri; ajukan bimbingan; dan berkolaborasi secara asinkron melalui chat, diskusi, dokumen, serta video feedback."}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-bold shrink-0">
                      <UserCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#64748B] block">
                        {isEn ? "ACTIVE MENTORING STATUS" : "STATUS BIMBINGAN AKTIF"}
                      </span>
                      <span className="font-semibold text-xs text-[#172033]">
                        {isMentor
                          ? `${mentees.length} Mentee Aktif · ${pendingReqCount} Pengajuan Pending`
                          : assignedMentors.length > 0
                            ? `Terhubung dengan: ${assignedMentors.map((m) => m.name).join(", ")}`
                            : "Belum terhubung - pilih mentor di direktori di bawah"}
                      </span>
                    </div>
                  </div>

                  {isMentor && mentees.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowTaskModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white shadow-sm cursor-pointer transition-colors"
                    >
                      <Plus className="h-4 w-4" /> {isEn ? "Assign Task" : "Beri Tugas"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                    ASYNC HUMAN-IN-THE-LOOP
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] border border-[#0D9488]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                    <ShieldCheck className="h-3.5 w-3.5" /> RBAC GUARDED
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#64748B]">
                    TASKS &amp; THREADS
                  </span>
                  <div className="text-2xl font-extrabold text-[#172033] tabular-nums">
                    {tasks.length} Tugas · {discussions.length} Diskusi
                  </div>
                </div>

                <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] pt-1 text-xs">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-medium text-[#64748B]">Kanal Interaksi Resmi</span>
                    <span className="font-semibold text-[#2563EB]">Chat · Forum · Tugas</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-medium text-[#64748B]">Tinjauan Artefak</span>
                    <span className="font-semibold text-[#0D9488]">Dokumen &amp; Video Feedback</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#E2E8F0] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("DISCOVER_OR_ROSTER")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
              activeTab === "DISCOVER_OR_ROSTER"
                ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#172033]"
            }`}
          >
            <Users className={`h-3.5 w-3.5 ${activeTab === "DISCOVER_OR_ROSTER" ? "text-white" : "text-[#2563EB]"}`} />
            {isMentor
              ? isEn ? `Mentees & Requests (${mentees.length})` : `Mentee & Pengajuan (${mentees.length})`
              : isEn ? "Discover Mentors & Requests" : "Direktori Mentor & Pengajuan"}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("TASKS_AND_ASYNC")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
              activeTab === "TASKS_AND_ASYNC"
                ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#172033]"
            }`}
          >
            <MessageSquare className={`h-3.5 w-3.5 ${activeTab === "TASKS_AND_ASYNC" ? "text-white" : "text-[#2563EB]"}`} />
            {isEn
              ? `Async Chat, Tasks & Feedback (${discussions.length + tasks.length})`
              : `Tugas & Diskusi Asinkron (${discussions.length + tasks.length})`}
          </button>

          {!isMentor && (
            <button
              type="button"
              onClick={() => setActiveTab("FEEDBACK_HISTORY")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                activeTab === "FEEDBACK_HISTORY"
                  ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                  : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#172033]"
              }`}
            >
              <History className={`h-3.5 w-3.5 ${activeTab === "FEEDBACK_HISTORY" ? "text-white" : "text-[#2563EB]"}`} />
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
                  <div className="rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-xs font-mono text-[#64748B]">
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
