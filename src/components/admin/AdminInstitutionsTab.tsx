"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Edit3,
  Link2,
  Loader2,
  Plus,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  INSTITUTION_MEMBER_ROLES,
  INSTITUTION_TYPES,
  MENTOR_ASSIGNMENT_STATUSES,
} from "@/lib/admin/validators";
import type {
  AdminAssignmentItem,
  AdminInstitutionItem,
  AdminMembershipItem,
  AdminMentorOption,
  AdminStudentOption,
  AdminUserItem,
} from "./types";

interface AdminInstitutionsTabProps {
  language: "id" | "en";
  institutions: AdminInstitutionItem[];
  assignments: AdminAssignmentItem[];
  memberships: AdminMembershipItem[];
  mentors: AdminMentorOption[];
  students: AdminStudentOption[];
  allUsers: AdminUserItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function AdminInstitutionsTab({
  language,
  institutions,
  assignments,
  memberships,
  mentors,
  students,
  allUsers,
  loading,
  onRefresh,
}: AdminInstitutionsTabProps) {
  const isId = language === "id";
  const t = (idText: string, enText: string) => (isId ? idText : enText);

  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Institution create/edit modal
  const [instModalOpen, setInstModalOpen] = useState(false);
  const [editingInstId, setEditingInstId] = useState<string | null>(null);
  const [instName, setInstName] = useState("");
  const [instType, setInstType] = useState<string>("UNIVERSITAS");
  const [instCode, setInstCode] = useState("");
  const [instAddress, setInstAddress] = useState("");

  // Mentor assignment form
  const [mentorId, setMentorId] = useState("");
  const [menteeId, setMenteeId] = useState("");
  const [assignInstId, setAssignInstId] = useState("");

  // Institution membership form
  const [memberUserId, setMemberUserId] = useState("");
  const [memberInstId, setMemberInstId] = useState("");
  const [memberRole, setMemberRole] = useState<string>("STUDENT");
  const [memberNim, setMemberNim] = useState("");

  function openCreateInst() {
    setEditingInstId(null);
    setInstName("");
    setInstType("UNIVERSITAS");
    setInstCode("");
    setInstAddress("");
    setInstModalOpen(true);
  }

  function openEditInst(inst: AdminInstitutionItem) {
    setEditingInstId(inst.id);
    setInstName(inst.name);
    setInstType(inst.type);
    setInstCode(inst.code);
    setInstAddress(inst.address || "");
    setInstModalOpen(true);
  }

  async function handleSaveInstitution(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const endpoint = editingInstId
        ? `/api/admin/institutions/${editingInstId}`
        : "/api/admin/institutions";
      const res = await fetch(endpoint, {
        method: editingInstId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: instName,
          type: instType,
          code: instCode,
          address: instAddress || null,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal menyimpan institusi.", "Save failed.") });
      } else {
        setInstModalOpen(false);
        setFeedback({
          type: "ok",
          msg: editingInstId
            ? t("Data institusi berhasil diperbarui.", "Institution updated.")
            : t("Institusi mitra baru berhasil ditambahkan.", "Institution created."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat menyimpan institusi.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateMentorAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!mentorId || !menteeId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "MENTOR_ASSIGNMENT",
          mentorId,
          menteeId,
          institutionId: assignInstId || null,
          status: "ACTIVE",
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal menetapkan mentor.", "Assignment failed.") });
      } else {
        setFeedback({
          type: "ok",
          msg: t("Penugasan pendampingan mentor berhasil disimpan.", "Mentor assignment saved."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat menyimpan penugasan.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateAssignmentStatus(assignmentId: string, status: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "MENTOR_ASSIGNMENT",
          assignmentId,
          status,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal mengubah status.", "Status update failed.") });
      } else {
        setFeedback({
          type: "ok",
          msg: t(`Status penugasan diperbarui ke ${status}.`, `Assignment status set to ${status}.`),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat memperbarui status.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  async function handleAssignMembership(e: React.FormEvent) {
    e.preventDefault();
    if (!memberUserId || !memberInstId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "INSTITUTION_MEMBERSHIP",
          userId: memberUserId,
          institutionId: memberInstId,
          memberRole,
          studentIdNumber: memberNim || undefined,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal menautkan keanggotaan.", "Membership failed.") });
      } else {
        setMemberNim("");
        setFeedback({
          type: "ok",
          msg: t("Keanggotaan institusi berhasil diperbarui.", "Institution membership updated."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat menautkan keanggotaan.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs flex items-center justify-between gap-2 ${
            feedback.type === "ok"
              ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
              : "border-rose-400/30 bg-rose-500/15 text-rose-100"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            {feedback.msg}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label={t("Tutup pesan", "Close feedback")}
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section 1: Institutions Directory */}
      <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#93C5FD]" />
              {t("Institusi Mitra (Sekolah, Kampus & Lembaga)", "Partner Institutions")}
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              {t(
                "Kelola kode pendaftaran institusi yang menghubungkan siswa, mentor, dan admin institusi.",
                "Manage institutional registry codes linking students, mentors, and campus administrators."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateInst}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-bold text-[#09111F] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t("Tambah Institusi", "Add Institution")}
          </button>
        </div>

        {loading && institutions.length === 0 ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#93C5FD]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {institutions.map((inst) => (
              <div
                key={inst.id}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#93C5FD] uppercase">
                      {inst.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditInst(inst)}
                      aria-label={`${t("Sunting", "Edit")} ${inst.name}`}
                      className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{inst.name}</h3>
                  <p className="text-[11px] font-mono text-[#FDE68A]">
                    {t("Kode", "Code")}: {inst.code}
                  </p>
                  {inst.address && <p className="text-xs text-white/60 line-clamp-2">{inst.address}</p>}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center text-[11px]">
                  <div>
                    <p className="font-mono font-bold text-white">{inst.studentCount}</p>
                    <p className="text-white/50">{t("Siswa", "Students")}</p>
                  </div>
                  <div>
                    <p className="font-mono font-bold text-emerald-300">{inst.mentorCount}</p>
                    <p className="text-white/50">{t("Mentor", "Mentors")}</p>
                  </div>
                  <div>
                    <p className="font-mono font-bold text-[#93C5FD]">{inst.activeAssignments}</p>
                    <p className="text-white/50">{t("Aktif", "Pairings")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Pairing & Membership Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mentor-Mentee Assignment Form */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-emerald-300" />
            <div>
              <h2 className="text-base font-bold text-white">
                {t("Tetapkan Pasangan Mentor & Peserta Didik", "Assign Mentor-Mentee Pairing")}
              </h2>
              <p className="text-xs text-white/60">
                {t("Hubungkan pembimbing dengan peserta didik secara resmi.", "Bind mentors directly to mentees under optional institutional scope.")}
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateMentorAssignment} className="space-y-3 text-xs">
            <div>
              <label htmlFor="assign-mentor" className="block font-semibold text-white/80 mb-1">
                {t("Pilih Mentor (Kapasitas Aktif)", "Select Mentor (Live Capacity)")}
              </label>
              <select
                id="assign-mentor"
                required
                value={mentorId}
                onChange={(e) => setMentorId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
              >
                <option value="">{t("— Pilih Pembimbing —", "— Choose Mentor —")}</option>
                {mentors.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.activeMentees}/{m.maxMentees} · {m.availabilityStatus})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assign-mentee" className="block font-semibold text-white/80 mb-1">
                {t("Pilih Peserta Didik", "Select Student / Mentee")}
              </label>
              <select
                id="assign-mentee"
                required
                value={menteeId}
                onChange={(e) => setMenteeId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
              >
                <option value="">{t("— Pilih Peserta Didik —", "— Choose Student —")}</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.emailMasked} · {s.careerMaturity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assign-inst" className="block font-semibold text-white/80 mb-1">
                {t("Institusi Naungan (Opsional)", "Institution Scope (Optional)")}
              </label>
              <select
                id="assign-inst"
                value={assignInstId}
                onChange={(e) => setAssignInstId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
              >
                <option value="">{t("— Lintas Platform —", "— Platform-wide —")}</option>
                {institutions.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.code})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={busy || !mentorId || !menteeId}
              className="h-10 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {t("Aktifkan Penugasan Mentor", "Save Mentor Pairing")}
            </button>
          </form>
        </section>

        {/* Institution Membership Assignment Form */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Link2 className="w-5 h-5 text-[#93C5FD]" />
            <div>
              <h2 className="text-base font-bold text-white">
                {t("Tautkan Anggota ke Institusi", "Bind User Membership to Institution")}
              </h2>
              <p className="text-xs text-white/60">
                {t("Atur keanggotaan siswa, mentor, atau admin kampus pada institusi terdaftar.", "Assign user membership roles across registered schools and universities.")}
              </p>
            </div>
          </div>

          <form onSubmit={handleAssignMembership} className="space-y-3 text-xs">
            <div>
              <label htmlFor="mem-user" className="block font-semibold text-white/80 mb-1">
                {t("Pilih Akun Pengguna", "Select User Account")}
              </label>
              <select
                id="mem-user"
                required
                value={memberUserId}
                onChange={(e) => setMemberUserId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
              >
                <option value="">{t("— Pilih Pengguna —", "— Choose Account —")}</option>
                {allUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.role} · {u.emailMasked})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="mem-inst" className="block font-semibold text-white/80 mb-1">
                  {t("Institusi Target", "Target Institution")}
                </label>
                <select
                  id="mem-inst"
                  required
                  value={memberInstId}
                  onChange={(e) => setMemberInstId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                >
                  <option value="">{t("— Pilih Institusi —", "— Choose Institution —")}</option>
                  {institutions.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mem-role" className="block font-semibold text-white/80 mb-1">
                  {t("Peran di Institusi", "Institution Role")}
                </label>
                <select
                  id="mem-role"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                >
                  {INSTITUTION_MEMBER_ROLES.map((mr) => (
                    <option key={mr} value={mr}>
                      {mr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="mem-nim" className="block font-semibold text-white/80 mb-1">
                {t("Nomor Induk Siswa / NIM (Opsional)", "Student / Staff ID (Optional)")}
              </label>
              <input
                id="mem-nim"
                value={memberNim}
                onChange={(e) => setMemberNim(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                placeholder="cth. 2026081201"
              />
            </div>

            <button
              type="submit"
              disabled={busy || !memberUserId || !memberInstId}
              className="h-10 px-5 rounded-full bg-[#0640E5] hover:bg-[#1E5AF7] text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {t("Simpan Keanggotaan", "Save Membership")}
            </button>
          </form>
        </section>
      </div>

      {/* Section 3: Active Mentor Assignments Ledger */}
      <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-[#FDE68A]" />
            {t("Daftar Penugasan Mentor–Peserta Didik", "Mentor–Mentee Assignment Ledger")} ({assignments.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-white/12 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                <th className="py-2.5 pr-4">{t("Mentor", "Mentor")}</th>
                <th className="py-2.5 px-3">{t("Peserta Didik", "Mentee")}</th>
                <th className="py-2.5 px-3">{t("Institusi", "Institution")}</th>
                <th className="py-2.5 px-3">{t("Status", "Status")}</th>
                <th className="py-2.5 pl-3 text-right">{t("Ubah Status", "Update Status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {assignments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-white/55">
                    {t("Belum ada penugasan mentor tercatat.", "No mentor assignments recorded yet.")}
                  </td>
                </tr>
              ) : (
                assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-white">{a.mentorName}</p>
                      <p className="text-[11px] font-mono text-white/55">{a.mentorEmailMasked}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-white">{a.menteeName}</p>
                      <p className="text-[11px] font-mono text-white/55">{a.menteeEmailMasked}</p>
                    </td>
                    <td className="py-3 px-3 text-white/75">
                      {a.institutionName ? `${a.institutionName} (${a.institutionCode})` : t("Umum / Lintas", "Platform-wide")}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                          a.status === "ACTIVE"
                            ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                            : a.status === "COMPLETED"
                              ? "border-sky-400/30 bg-sky-500/15 text-[#93C5FD]"
                              : "border-rose-400/30 bg-rose-500/15 text-rose-200"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex gap-1.5">
                        {MENTOR_ASSIGNMENT_STATUSES.map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busy || a.status === st}
                            onClick={() => handleUpdateAssignmentStatus(a.id, st)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border transition-colors cursor-pointer disabled:opacity-35 ${
                              a.status === st
                                ? "bg-white/15 text-white border-white/30"
                                : "border-white/15 text-white/70 hover:bg-white/10"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Memberships summary table */}
        {memberships.length > 0 && (
          <div className="pt-4 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/65 mb-2.5">
              {t("Keanggotaan Institusi Terdaftar", "Registered Institution Memberships")} ({memberships.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                    <th className="py-2 pr-3">{t("Anggota", "Member")}</th>
                    <th className="py-2 px-3">{t("Institusi", "Institution")}</th>
                    <th className="py-2 px-3">{t("Peran", "Role")}</th>
                    <th className="py-2 pl-3">{t("No. Induk / NIM", "Student ID")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-[11px]">
                  {memberships.slice(0, 20).map((m) => (
                    <tr key={m.id}>
                      <td className="py-2 pr-3 text-white font-medium">
                        {m.userName} <span className="font-mono text-white/50">({m.userEmailMasked})</span>
                      </td>
                      <td className="py-2 px-3 text-white/75">
                        {m.institutionName} <span className="font-mono text-[#93C5FD]">[{m.institutionCode}]</span>
                      </td>
                      <td className="py-2 px-3 font-mono text-[#FDE68A]">{m.memberRole}</td>
                      <td className="py-2 pl-3 font-mono text-white/60">{m.studentIdNumber || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Institution Create/Edit Modal */}
      {instModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inst-modal-title"
        >
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-white/18 bg-[#0F1B33] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="inst-modal-title" className="text-base font-bold text-white">
                {editingInstId
                  ? t("Sunting Data Institusi", "Edit Institution")
                  : t("Tambah Institusi Mitra Baru", "Add Partner Institution")}
              </h3>
              <button
                type="button"
                onClick={() => setInstModalOpen(false)}
                aria-label={t("Tutup modal", "Close modal")}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInstitution} className="space-y-3 text-xs">
              <div>
                <label htmlFor="inst-name" className="block font-semibold text-white/80 mb-1">
                  {t("Nama Institusi", "Institution Name")}
                </label>
                <input
                  id="inst-name"
                  required
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  placeholder="cth. Politeknik Elektronika Negeri Surabaya"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inst-type" className="block font-semibold text-white/80 mb-1">
                    {t("Jenis", "Type")}
                  </label>
                  <select
                    id="inst-type"
                    value={instType}
                    onChange={(e) => setInstType(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {INSTITUTION_TYPES.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="inst-code" className="block font-semibold text-white/80 mb-1">
                    {t("Kode Unik", "Unique Code")}
                  </label>
                  <input
                    id="inst-code"
                    required
                    value={instCode}
                    onChange={(e) => setInstCode(e.target.value.toUpperCase())}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white font-mono uppercase"
                    placeholder="PENS-SBY"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inst-addr" className="block font-semibold text-white/80 mb-1">
                  {t("Alamat / Kota (Opsional)", "Address / City (Optional)")}
                </label>
                <textarea
                  id="inst-addr"
                  rows={2}
                  value={instAddress}
                  onChange={(e) => setInstAddress(e.target.value)}
                  className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  placeholder="Jl. Raya Kampus..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setInstModalOpen(false)}
                  className="h-9 px-4 rounded-full border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  {t("Batal", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t("Simpan Institusi", "Save Institution")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
