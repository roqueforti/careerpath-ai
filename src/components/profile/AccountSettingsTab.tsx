"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Shield,
  Sliders,
  KeyRound,
  Save,
  Lock,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from "lucide-react";
import type { AccountSettingsData } from "@/lib/services/account.service";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface AccountSettingsTabProps {
  onRequestLogout: () => void;
  onPublicVisibilitySynced?: (isPublic: boolean) => void;
}

export default function AccountSettingsTab({
  onRequestLogout,
  onPublicVisibilitySynced,
}: AccountSettingsTabProps) {
  const { setLanguage } = useLanguage();
  const [settings, setSettings] = useState<AccountSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      try {
        const res = await fetch("/api/auth/settings");
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.success) {
          setSettings(data.settings);
        } else {
          setFeedback({ text: data.error || "Gagal memuat pengaturan akun.", isError: true });
        }
      } catch {
        if (active) setFeedback({ text: "Gagal menghubungi server pengaturan.", isError: true });
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/auth/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferredLanguage: settings.preferredLanguage,
          dashboardCompact: settings.dashboardCompact,
          isPublicProfile: settings.isPublicProfile,
          aiContextEnabled: settings.aiContextEnabled,
          mentorAccessEnabled: settings.mentorAccessEnabled,
          notifyAssessment: settings.notifyAssessment,
          notifyIdpDeadline: settings.notifyIdpDeadline,
          notifyMentorFeedback: settings.notifyMentorFeedback,
          notifyEvidence: settings.notifyEvidence,
          notifyOpportunity: settings.notifyOpportunity,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.settings);
        setLanguage(data.settings.preferredLanguage);
        onPublicVisibilitySynced?.(Boolean(data.settings.isPublicProfile));
        setFeedback({ text: "Pengaturan akun, privasi, dan notifikasi berhasil disimpan.", isError: false });
      } else {
        setFeedback({ text: data.error || "Gagal menyimpan pengaturan.", isError: true });
      }
    } catch {
      setFeedback({ text: "Gangguan jaringan saat menyimpan pengaturan.", isError: true });
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ text: "Konfirmasi kata sandi baru tidak sesuai.", isError: true });
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordMsg({
        text: "Kata sandi baru minimal 8 karakter dan wajib memadukan huruf serta angka.",
        isError: true,
      });
      return;
    }
    setPasswordSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordMsg({ text: "Kata sandi diperbarui. Sesi lain yang aktif telah dicabut.", isError: false });
        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setPasswordMsg({ text: data.error || "Gagal memperbarui kata sandi.", isError: true });
      }
    } catch {
      setPasswordMsg({ text: "Terjadi gangguan jaringan saat mengganti kata sandi.", isError: true });
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading || !settings) {
    return (
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-10 text-center text-white">
        <div className="inline-flex h-8 w-8 animate-spin rounded-full border-2 border-[#5B83F6] border-t-transparent" />
        <p className="mt-3 text-xs font-semibold text-white/70">
          Memuat pengaturan privasi dan notifikasi...
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-white">
      {/* Left 7 cols: Preferences, Privacy & Notifications */}
      <form onSubmit={handleSaveSettings} className="lg:col-span-7 space-y-6">
        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2.5 rounded-2xl border p-4 text-xs font-semibold ${
              feedback.isError
                ? "border-red-400/35 bg-red-500/15 text-red-200"
                : "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {feedback.isError ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Account Preferences */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/12 pb-3">
            <Sliders className="h-4 w-4 text-[#93C5FD] shrink-0" />
            <h3 className="text-sm font-bold text-white">
              Preferensi Akun &amp; Antarmuka
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pref-language" className="block text-xs font-bold text-white/85 mb-1.5">
                Bahasa Default Antarmuka
              </label>
              <select
                id="pref-language"
                value={settings.preferredLanguage}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    preferredLanguage: e.target.value === "en" ? "en" : "id",
                  })
                }
                className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3.5 text-xs text-white focus:border-[#5B83F6] focus:outline-none"
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="flex items-start gap-3 pt-1 sm:pt-6">
              <input
                id="pref-compact"
                type="checkbox"
                checked={settings.dashboardCompact}
                onChange={(e) =>
                  setSettings({ ...settings, dashboardCompact: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
              />
              <label htmlFor="pref-compact" className="text-xs text-white/75 cursor-pointer leading-snug">
                Gunakan tampilan metrik ringkas pada dashboard pribadi.
              </label>
            </div>
          </div>
        </section>

        {/* Privacy Settings */}
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/12 pb-3">
            <Shield className="h-4 w-4 text-[#93C5FD] shrink-0" />
            <h3 className="text-sm font-bold text-white">
              Pengaturan Privasi &amp; Otorisasi Konteks
            </h3>
          </div>

          <div className="space-y-3.5">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.isPublicProfile}
                onChange={(e) =>
                  setSettings({ ...settings, isPublicProfile: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
              />
              <span className="text-xs text-white/70 leading-relaxed">
                <strong className="text-white block">Visibilitas Portofolio &amp; Skill Passport</strong>
                Izinkan ringkasan lencana kompetensi tervalidasi dilihat saat dibagikan untuk verifikasi peluang.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.aiContextEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, aiContextEnabled: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
              />
              <span className="text-xs text-white/70 leading-relaxed">
                <strong className="text-white block">Otorisasi Konteks AI Career Mentor</strong>
                Izinkan AI Mentor membaca profil pendidikan, asesmen RIASEC, IDP, dan portofolio Anda untuk bimbingan personal.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.mentorAccessEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, mentorAccessEnabled: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
              />
              <span className="text-xs text-white/70 leading-relaxed">
                <strong className="text-white block">Akses Mentor Manusia Terotorisasi</strong>
                Izinkan mentor yang telah disetujui mengakses progres IDP dan dokumen bukti untuk memberi umpan balik.
              </span>
            </label>
          </div>
        </section>

        {/* Notification Preferences */}
        <section id="notifications" className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4 scroll-mt-20">
          <div className="flex items-center gap-2 border-b border-white/12 pb-3">
            <Bell className="h-4 w-4 text-[#93C5FD] shrink-0" />
            <h3 className="text-sm font-bold text-white">
              Preferensi Notifikasi Alur Kerja
            </h3>
          </div>

          <div className="space-y-3">
            {[
              {
                key: "notifyAssessment" as const,
                title: "Aktivitas & Hasil Asesmen",
                desc: "Pemberitahuan saat evaluasi asesmen selesai dan pemetaan karier MAP diperbarui.",
              },
              {
                key: "notifyIdpDeadline" as const,
                title: "Tenggat IDP & Progres Pengembangan",
                desc: "Pengingat otomatis untuk tenggat aktivitas IDP dan tugas mentor yang mendekati jatuh tempo.",
              },
              {
                key: "notifyMentorFeedback" as const,
                title: "Umpan Balik & Permintaan Mentoring",
                desc: "Notifikasi respons permintaan bimbingan, tugas baru, dan catatan evaluasi dari mentor.",
              },
              {
                key: "notifyEvidence" as const,
                title: "Validasi Bukti Skill Passport",
                desc: "Pemberitahuan saat bukti portofolio divalidasi atau ditinjau oleh mentor/admin.",
              },
              {
                key: "notifyOpportunity" as const,
                title: "Pembaruan Peluang MATCH",
                desc: "Informasi peluang tersimpan dan tenggat pendaftaran magang, beasiswa, atau lowongan.",
              },
            ].map((item) => (
              <label key={item.key} className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) =>
                    setSettings({ ...settings, [item.key]: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#09111F] text-[#5B83F6]"
                />
                <span className="text-xs text-white/70 leading-relaxed">
                  <strong className="text-white block">{item.title}</strong>
                  {item.desc}
                </span>
              </label>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-2.5 text-xs font-semibold text-[#09111F] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Menyimpan..." : "Simpan Pengaturan Akun"}</span>
            </button>
          </div>
        </section>
      </form>

      {/* Right 5 cols: Password & Session Actions */}
      <div className="lg:col-span-5 space-y-6">
        <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/12 pb-3">
            <KeyRound className="h-4 w-4 text-[#93C5FD] shrink-0" />
            <h3 className="text-sm font-bold text-white">
              Manajemen Kata Sandi
            </h3>
          </div>

          {passwordMsg && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
                passwordMsg.isError
                  ? "border-red-400/35 bg-red-500/15 text-red-200"
                  : "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              {passwordMsg.isError ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              )}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="settings-old-pw" className="block text-xs font-bold text-white/85 mb-1">
                Kata Sandi Saat Ini
              </label>
              <input
                id="settings-old-pw"
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3.5 text-xs text-white focus:border-[#5B83F6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="settings-new-pw" className="block text-xs font-bold text-white/85 mb-1">
                Kata Sandi Baru
              </label>
              <input
                id="settings-new-pw"
                type="password"
                required
                placeholder="Min. 8 karakter (huruf & angka)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3.5 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="settings-confirm-pw" className="block text-xs font-bold text-white/85 mb-1">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                id="settings-confirm-pw"
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/75 px-3.5 text-xs text-white focus:border-[#5B83F6] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={passwordSaving}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2.5 text-xs font-semibold text-[#09111F] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{passwordSaving ? "Memperbarui..." : "Perbarui Kata Sandi"}</span>
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-red-400/30 bg-red-500/12 p-6 space-y-3">
          <h3 className="text-sm font-bold text-white">
            Keamanan Sesi &amp; Keluar Akun
          </h3>
          <p className="text-xs text-red-100/80 leading-relaxed">
            Mengakhiri sesi akan mencabut token login di server dan mengarahkan Anda kembali ke halaman beranda publik.
          </p>
          <button
            type="button"
            onClick={onRequestLogout}
            className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-red-500/25 border border-red-400/40 hover:bg-red-500/35 px-4 py-2.5 text-xs font-bold text-red-100 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar dari Akun Sekarang</span>
          </button>
        </section>
      </div>
    </div>
  );
}

