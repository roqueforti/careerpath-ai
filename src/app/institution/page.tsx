"use client";

import React, { useState, useEffect } from "react";
import {
  Target,
  TrendingUp,
  BarChart2,
  ShieldCheck,
} from "lucide-react";

interface AnalyticsData {
  totalStudents: number;
  totalMentors: number;
  maturityDistribution: {
    EXPLORE: number;
    PLAN: number;
    DEVELOP: number;
    READY: number;
  };
  averageIdpCompletion: number;
  topCareerTargets: Array<{ title: string; count: number }>;
  commonSkillGaps: Array<{ name: string; count: number }>;
  privacySuppressed?: boolean;
  privacyMinCohort?: number;
}

export default function InstitutionPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/institution/analytics");
        if (res.ok) {
          const json = await res.json();
          setData(json.analytics);
        } else {
          setErrorMsg("Gagal memuat data analitik institusi terotorisasi.");
        }
      } catch (err) {
        console.error("Institution analytics error:", err);
        setErrorMsg("Gangguan jaringan saat memuat analitik institusi.");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09111F] text-white mx-auto px-4 py-20 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#5B83F6] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-white/60">Memuat data analitik agregat institusi...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#09111F] text-white mx-auto px-4 py-20 text-center max-w-md space-y-3">
        <ShieldCheck className="mx-auto h-10 w-10 text-[#93C5FD]" />
        <h2 className="text-base font-bold text-white">Analitik Institusi Belum Tersedia</h2>
        <p className="text-xs text-white/65 leading-relaxed">
          {errorMsg || "Akun Anda belum terhubung dengan data kohort institusi atau sesi telah berakhir."}
        </p>
      </div>
    );
  }

  const d = data;

  const totalMaturity =
    (d.maturityDistribution.EXPLORE || 0) +
    (d.maturityDistribution.PLAN || 0) +
    (d.maturityDistribution.DEVELOP || 0) +
    (d.maturityDistribution.READY || 0) || 1;

  return (
    <div className="min-h-screen bg-[#09111F] text-white py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="border-b border-white/12 pb-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/28 px-3.5 py-1 text-xs font-semibold text-[#DBEAFE] mb-3">
          <span className="h-1.5 w-1.5 rounded-full bg-[#93C5FD]" />
          Dashboard Institusi Pendidikan · Mitra
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          Analitik Agregat Kesiapan Karier Siswa &amp; Mahasiswa
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-white/70 max-w-2xl leading-relaxed">
          Pemantauan terpadu untuk pimpinan sekolah dan perguruan tinggi mitra. Menampilkan distribusi kematangan karier,
          tren profesi yang diminati, serta kesenjangan kurikulum untuk penyelarasan industri.
        </p>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">Total Anggota Siswa</span>
          <p className="text-3xl font-black text-white mt-1.5">{d.totalStudents}</p>
          <p className="text-[11px] text-white/60 mt-1">Terdaftar aktif di sistem institusi</p>
        </div>

        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">Mentor Pembimbing</span>
          <p className="text-3xl font-black text-white mt-1.5">{d.totalMentors}</p>
          <p className="text-[11px] text-white/60 mt-1">Guru BK, Dosen &amp; Konselor aktif</p>
        </div>

        <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-6 shadow-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DBEAFE]">Rata-Rata Progres IDP</span>
          <p className="text-3xl font-black text-white mt-1.5">{d.averageIdpCompletion}%</p>
          <p className="text-[11px] text-white/75 mt-1">Penyelesaian aktivitas rencana mandiri</p>
        </div>

        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">Tingkat Privasi Data</span>
          <p className="text-3xl font-black text-emerald-300 mt-1.5">k-Anonymity</p>
          <p className="text-[11px] text-white/60 mt-1">Diagregasi tanpa membocorkan privasi individu</p>
        </div>
      </div>

      {/* Career Maturity Distribution Across L1-L4 */}
      {d.privacySuppressed && (
        <div className="rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-xs text-emerald-100 leading-relaxed flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-white text-sm">
              Proteksi Privasi Kohort Aktif (k-Anonymity &lt; {d.privacyMinCohort || 5} Siswa)
            </p>
            <p className="mt-1 text-emerald-100/80">
              Distribusi tahap karier, rata-rata progres IDP, target profesi, dan skill gap disembunyikan sementara karena jumlah peserta didik terdaftar pada kohort ini kurang dari {d.privacyMinCohort || 5} orang untuk mencegah identifikasi data pribadi siswa.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-white/12 pb-4">
          <h2 className="text-base font-black tracking-tight text-white flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-[#93C5FD]" />
            Distribusi Tahap Kematangan Karier Kohort (L1 - L4)
          </h2>
          <span className="text-xs text-white/60">Kohort 2026/2027</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 pt-1">
          <div className="rounded-2xl border border-white/12 bg-white/5 p-5 text-center">
            <span className="rounded-full border border-white/18 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white/85">
              L1: EXPLORE
            </span>
            <p className="text-3xl font-black text-white mt-2.5">
              {d.maturityDistribution.EXPLORE}
            </p>
            <p className="text-[11px] text-white/60 mt-1">
              {Math.round((d.maturityDistribution.EXPLORE / totalMaturity) * 100)}% dari total
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-white/5 p-5 text-center">
            <span className="rounded-full border border-white/18 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white/85">
              L2: PLAN
            </span>
            <p className="text-3xl font-black text-white mt-2.5">
              {d.maturityDistribution.PLAN}
            </p>
            <p className="text-[11px] text-white/60 mt-1">
              {Math.round((d.maturityDistribution.PLAN / totalMaturity) * 100)}% dari total
            </p>
          </div>

          <div className="rounded-2xl border border-[#93C5FD]/30 bg-[#0640E5]/20 p-5 text-center">
            <span className="rounded-full border border-[#93C5FD]/35 bg-[#0640E5]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#DBEAFE]">
              L3: DEVELOP
            </span>
            <p className="text-3xl font-black text-[#93C5FD] mt-2.5">
              {d.maturityDistribution.DEVELOP}
            </p>
            <p className="text-[11px] text-white/70 mt-1">
              {Math.round((d.maturityDistribution.DEVELOP / totalMaturity) * 100)}% dari total
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-5 text-center">
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
              L4: READY
            </span>
            <p className="text-3xl font-black text-emerald-300 mt-2.5">
              {d.maturityDistribution.READY}
            </p>
            <p className="text-[11px] text-emerald-100/75 mt-1">
              {Math.round((d.maturityDistribution.READY / totalMaturity) * 100)}% dari total
            </p>
          </div>
        </div>
      </div>

      {/* Top Targets & Common Skill Gaps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Career Targets */}
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 shadow-xl">
          <h3 className="text-base font-black tracking-tight text-white mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-[#93C5FD]" /> Profesi Paling Diminati Mahasiswa
          </h3>

          <div className="space-y-3">
            {d.topCareerTargets.map((item, idx) => (
              <div key={item.title} className="flex items-center justify-between text-xs p-3.5 rounded-2xl bg-white/5 border border-white/12">
                <span className="font-bold text-white">
                  {idx + 1}. {item.title}
                </span>
                <span className="font-black text-[#93C5FD]">
                  {item.count} Mahasiswa
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Systemic Skill Gaps */}
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 shadow-xl">
          <h3 className="text-base font-black tracking-tight text-white mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#93C5FD]" /> Kesenjangan Kompetensi Terbanyak (Skill Gaps)
          </h3>

          <div className="space-y-3">
            {d.commonSkillGaps.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs p-3.5 rounded-2xl bg-white/5 border border-white/12">
                <span className="font-bold text-white">
                  {idx + 1}. {item.name}
                </span>
                <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                  {item.count} Butuh Pelatihan
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
