"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  MailCheck,
  MailWarning,
  Plus,
  Search,
  ShieldAlert,
  UserPlus,
  X,
} from "lucide-react";
import {
  ADMIN_USER_ROLES,
  MENTOR_AVAILABILITIES,
  MENTOR_CATEGORIES,
  PROFILE_EDUCATION_LEVELS,
  type AdminUserRole,
} from "@/lib/admin/validators";
import type { AdminInstitutionItem, AdminUserItem } from "./types";

interface AdminUsersTabProps {
  language: "id" | "en";
  currentUserId: string;
  users: AdminUserItem[];
  totalFiltered: number;
  roleCounts: Record<AdminUserRole | "ALL", number>;
  institutions: AdminInstitutionItem[];
  loading: boolean;
  roleFilter: string;
  verifiedFilter: string;
  searchQuery: string;
  onChangeRoleFilter: (role: string) => void;
  onChangeVerifiedFilter: (v: string) => void;
  onChangeSearch: (q: string) => void;
  onRefresh: () => Promise<void>;
}

export function AdminUsersTab({
  language,
  currentUserId,
  users,
  totalFiltered,
  roleCounts,
  institutions,
  loading,
  roleFilter,
  verifiedFilter,
  searchQuery,
  onChangeRoleFilter,
  onChangeVerifiedFilter,
  onChangeSearch,
  onRefresh,
}: AdminUsersTabProps) {
  const isId = language === "id";
  const t = (idText: string, enText: string) => (isId ? idText : enText);

  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formFullName, setFormFullName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState<AdminUserRole>("STUDENT");
  const [formEducation, setFormEducation] = useState("MAHASISWA");
  const [formInstitutionId, setFormInstitutionId] = useState("");
  const [formVerified, setFormVerified] = useState(true);
  const [formMentorCategory, setFormMentorCategory] = useState("PRAKTISI_INDUSTRI");
  const [formMentorHeadline, setFormMentorHeadline] = useState("");

  async function handlePatchUser(
    targetUserId: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    setActionBusyId(targetUserId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${targetUserId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { success?: boolean; error?: string; sessionsRevoked?: boolean };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal memperbarui akun.", "Update failed.") });
      } else {
        setFeedback({
          type: "ok",
          msg: json.sessionsRevoked
            ? `${successMsg} (${t("Sesi aktif pengguna telah dicabut", "Active sessions revoked")})`
            : successMsg,
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat memperbarui akun.", "Network error.") });
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formFullName,
          email: formEmail,
          password: formPassword,
          role: formRole,
          educationLevel: formEducation,
          institutionId: formInstitutionId || undefined,
          emailVerified: formVerified,
          mentorCategory: formRole === "MENTOR" ? formMentorCategory : undefined,
          mentorHeadline: formRole === "MENTOR" ? formMentorHeadline : undefined,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal membuat akun baru.", "Creation failed.") });
      } else {
        setCreateOpen(false);
        setFormFullName("");
        setFormEmail("");
        setFormPassword("");
        setFormMentorHeadline("");
        setFeedback({
          type: "ok",
          msg: t("Akun pengguna baru berhasil dibuat & disimpan.", "User account created and persisted."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat membuat akun.", "Network error.") });
    } finally {
      setCreating(false);
    }
  }

  const roleBadgeClass = (role: AdminUserRole) => {
    switch (role) {
      case "PLATFORM_ADMIN":
        return "bg-violet-500/20 text-violet-200 border-violet-400/30";
      case "INSTITUTION_ADMIN":
        return "bg-amber-500/20 text-[#FDE68A] border-amber-400/30";
      case "MENTOR":
        return "bg-emerald-500/20 text-emerald-200 border-emerald-400/30";
      default:
        return "bg-sky-500/20 text-[#93C5FD] border-sky-400/30";
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar & Filters */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              {t("Direktori Akun, Peran RBAC & Sesi", "User Governance & RBAC Directory")}
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              {t(
                "Email disamarkan di lapisan tampilan untuk perlindungan PII. Perubahan role otomatis mencabut sesi lama.",
                "Emails are masked in display outputs for PII protection. Changing roles revokes active sessions."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-bold text-[#09111F] transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            {t("Tambah Akun Baru", "Provision Account")}
          </button>
        </div>

        {/* Role filter pills */}
        <div className="flex flex-wrap gap-2">
          {(["ALL", ...ADMIN_USER_ROLES] as const).map((r) => {
            const active = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onChangeRoleFilter(r)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#EFF6FF] text-[#09111F] border-white"
                    : "bg-white/5 text-white/75 border-white/12 hover:bg-white/10"
                }`}
              >
                <span>{r === "ALL" ? t("Semua Role", "All Roles") : r}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                    active ? "bg-[#09111F]/15 text-[#09111F]" : "bg-white/10 text-white/65"
                  }`}
                >
                  {roleCounts[r] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Verification filter */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <label htmlFor="admin-user-search" className="sr-only">
              {t("Cari nama atau email pengguna", "Search user name or email")}
            </label>
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="admin-user-search"
              name="admin-user-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder={t("Cari nama, email, atau ID pengguna...", "Search user name, email, or ID...")}
              className="w-full h-10 pl-10 pr-4 rounded-2xl border border-white/15 bg-white/5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#93C5FD]"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="admin-user-verified-filter" className="sr-only">
              {t("Filter status verifikasi email", "Filter email verification status")}
            </label>
            <select
              id="admin-user-verified-filter"
              name="admin-user-verified-filter"
              value={verifiedFilter}
              onChange={(e) => onChangeVerifiedFilter(e.target.value)}
              className="w-full h-10 px-3.5 rounded-2xl border border-white/15 bg-[#0A1426] text-xs text-white focus:outline-none focus:border-[#93C5FD]"
            >
              <option value="ALL">{t("Semua Status Verifikasi", "All Verification States")}</option>
              <option value="VERIFIED">{t("Email Terverifikasi", "Email Verified")}</option>
              <option value="UNVERIFIED">{t("Belum Terverifikasi", "Unverified")}</option>
            </select>
          </div>
        </div>
      </div>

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
            aria-label={t("Tutup notifikasi", "Dismiss feedback")}
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Users Table */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <p className="text-xs text-white/65">
            {t("Menampilkan", "Showing")} <span className="font-mono font-bold text-white">{users.length}</span>{" "}
            {t("dari", "of")} <span className="font-mono text-white">{totalFiltered}</span>{" "}
            {t("akun cocok", "matching accounts")}
          </p>
          {loading && <Loader2 className="w-4 h-4 text-[#93C5FD] animate-spin" />}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-white/12 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                <th className="py-2.5 pr-4">{t("Pengguna", "User")}</th>
                <th className="py-2.5 px-3">{t("Peran RBAC", "RBAC Role")}</th>
                <th className="py-2.5 px-3">{t("Verifikasi & Sesi", "Verification & Sessions")}</th>
                <th className="py-2.5 px-3">{t("Kematangan & Institusi", "Maturity & Institutions")}</th>
                <th className="py-2.5 pl-3 text-right">{t("Tindakan", "Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {users.length === 0 && !loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-white/55">
                    {t("Tidak ada akun pengguna yang sesuai dengan filter.", "No users match the active filters.")}
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = u.id === currentUserId;
                  const busy = actionBusyId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-white/[0.03] align-top">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span>{u.fullName}</span>
                          {isSelf && (
                            <span className="rounded-full bg-[#0640E5]/30 border border-[#93C5FD]/30 px-2 py-0.5 text-[10px] font-bold text-[#93C5FD]">
                              {t("Anda", "You")}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-white/60 mt-0.5">{u.emailMasked}</p>
                        <p className="text-[10px] font-mono text-white/40 mt-0.5">{u.id}</p>
                      </td>

                      <td className="py-3.5 px-3">
                        <label htmlFor={`role-select-${u.id}`} className="sr-only">
                          {t("Ubah role untuk", "Change role for")} {u.fullName}
                        </label>
                        <select
                          id={`role-select-${u.id}`}
                          disabled={busy || isSelf}
                          value={u.role}
                          onChange={(e) =>
                            handlePatchUser(
                              u.id,
                              { role: e.target.value },
                              t(`Role ${u.fullName} diubah ke ${e.target.value}.`, `${u.fullName} role updated to ${e.target.value}.`)
                            )
                          }
                          className={`h-8 px-2.5 rounded-xl border text-[11px] font-bold focus:outline-none disabled:opacity-65 ${roleBadgeClass(u.role)} bg-[#09111F]`}
                        >
                          {ADMIN_USER_ROLES.map((r) => (
                            <option key={r} value={r} className="bg-[#0F1B33] text-white">
                              {r}
                            </option>
                          ))}
                        </select>
                        {u.role === "MENTOR" && (
                          <div className="mt-2 flex items-center gap-1.5">
                            <label htmlFor={`mentor-avail-${u.id}`} className="sr-only">
                              {t("Ketersediaan mentor", "Mentor availability")}
                            </label>
                            <select
                              id={`mentor-avail-${u.id}`}
                              disabled={busy}
                              value={u.mentorAvailability || "OPEN"}
                              onChange={(e) =>
                                handlePatchUser(
                                  u.id,
                                  { mentorAvailability: e.target.value },
                                  t(`Ketersediaan mentor ${u.fullName} diperbarui.`, `Mentor availability updated.`)
                                )
                              }
                              className="h-7 px-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 text-[10px] font-semibold text-emerald-200"
                            >
                              {MENTOR_AVAILABILITIES.map((av) => (
                                <option key={av} value={av} className="bg-[#0F1B33] text-white">
                                  {av}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 space-y-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handlePatchUser(
                              u.id,
                              { emailVerified: !u.emailVerified },
                              t(
                                `Status verifikasi ${u.fullName} diperbarui.`,
                                `Email verification updated for ${u.fullName}.`
                              )
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border cursor-pointer disabled:opacity-50 ${
                            u.emailVerified
                              ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                              : "border-amber-400/30 bg-amber-500/15 text-amber-200"
                          }`}
                        >
                          {u.emailVerified ? (
                            <MailCheck className="w-3.5 h-3.5" />
                          ) : (
                            <MailWarning className="w-3.5 h-3.5" />
                          )}
                          {u.emailVerified ? t("Terverifikasi", "Verified") : t("Belum Verifikasi", "Unverified")}
                        </button>
                        <p className="text-[11px] text-white/60 font-mono">
                          {t("Sesi aktif", "Active sessions")}: {u.activeSessions}
                        </p>
                      </td>

                      <td className="py-3.5 px-3 space-y-1">
                        <div className="flex flex-wrap gap-1">
                          {u.careerMaturity && (
                            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-white/85">
                              {u.careerMaturity}
                            </span>
                          )}
                          {u.educationLevel && (
                            <span className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] text-[#93C5FD]">
                              {u.educationLevel}
                            </span>
                          )}
                        </div>
                        {u.institutions.length > 0 ? (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {u.institutions.map((inst) => (
                              <span
                                key={`${u.id}-${inst.institutionId}`}
                                className="text-[10px] text-white/65 rounded-md bg-white/5 px-1.5 py-0.5 border border-white/10"
                              >
                                {inst.institutionCode} ({inst.memberRole})
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] text-white/40">{t("Mandiri / Publik", "Independent")}</span>
                        )}
                      </td>

                      <td className="py-3.5 pl-3 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handlePatchUser(
                              u.id,
                              { revokeSessions: true },
                              t(`Semua sesi ${u.fullName} dicabut.`, `Revoked all sessions for ${u.fullName}.`)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-[11px] font-semibold text-rose-200 disabled:opacity-50 cursor-pointer"
                        >
                          {busy ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Lock className="w-3 h-3" />
                          )}
                          {t("Cabut Sesi", "Revoke Sessions")}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision Account Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-admin-user-title"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-white/18 bg-[#0F1B33] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 id="create-admin-user-title" className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#93C5FD]" />
                {t("Buat Akun Pengguna Baru", "Provision New Platform Account")}
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label={t("Tutup modal", "Close modal")}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="prov-fullname" className="block font-semibold text-white/80 mb-1">
                  {t("Nama Lengkap", "Full Name")}
                </label>
                <input
                  id="prov-fullname"
                  name="fullName"
                  required
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  placeholder="cth. Dr. Rina Kusuma"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prov-email" className="block font-semibold text-white/80 mb-1">
                    {t("Alamat Email", "Email Address")}
                  </label>
                  <input
                    id="prov-email"
                    name="email"
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                    placeholder="user@institusi.ac.id"
                  />
                </div>
                <div>
                  <label htmlFor="prov-password" className="block font-semibold text-white/80 mb-1">
                    {t("Kata Sandi Sementara", "Temporary Password")}
                  </label>
                  <input
                    id="prov-password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                    placeholder="Min. 8 karakter + huruf & angka"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prov-role" className="block font-semibold text-white/80 mb-1">
                    {t("Peran RBAC", "RBAC Role")}
                  </label>
                  <select
                    id="prov-role"
                    name="role"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as AdminUserRole)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {ADMIN_USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prov-edu" className="block font-semibold text-white/80 mb-1">
                    {t("Jenjang Pendidikan", "Education Level")}
                  </label>
                  <select
                    id="prov-edu"
                    name="educationLevel"
                    value={formEducation}
                    onChange={(e) => setFormEducation(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {PROFILE_EDUCATION_LEVELS.map((ed) => (
                      <option key={ed} value={ed}>
                        {ed}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="prov-inst" className="block font-semibold text-white/80 mb-1">
                  {t("Tautkan ke Institusi (Opsional)", "Assign Institution (Optional)")}
                </label>
                <select
                  id="prov-inst"
                  name="institutionId"
                  value={formInstitutionId}
                  onChange={(e) => setFormInstitutionId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                >
                  <option value="">{t("— Tidak Ditautkan —", "— Independent —")}</option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name} ({inst.code})
                    </option>
                  ))}
                </select>
              </div>

              {formRole === "MENTOR" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                  <div>
                    <label htmlFor="prov-mentor-cat" className="block font-semibold text-emerald-200 mb-1">
                      {t("Kategori Mentor", "Mentor Category")}
                    </label>
                    <select
                      id="prov-mentor-cat"
                      value={formMentorCategory}
                      onChange={(e) => setFormMentorCategory(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-xl border border-white/15 bg-[#09111F] text-white"
                    >
                      {MENTOR_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prov-mentor-headline" className="block font-semibold text-emerald-200 mb-1">
                      {t("Headline Jabatan", "Headline Role")}
                    </label>
                    <input
                      id="prov-mentor-headline"
                      value={formMentorHeadline}
                      onChange={(e) => setFormMentorHeadline(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-xl border border-white/15 bg-[#09111F] text-white"
                      placeholder="cth. Guru BK / Senior Engineer"
                    />
                  </div>
                </div>
              )}

              <label htmlFor="prov-verified" className="flex items-center gap-2 text-white/80 cursor-pointer pt-1">
                <input
                  id="prov-verified"
                  type="checkbox"
                  checked={formVerified}
                  onChange={(e) => setFormVerified(e.target.checked)}
                  className="rounded border-white/25"
                />
                {t("Tandai email langsung terverifikasi", "Mark email verified immediately")}
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-9 px-4 rounded-full border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  {t("Batal", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t("Simpan Akun", "Create Account")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
