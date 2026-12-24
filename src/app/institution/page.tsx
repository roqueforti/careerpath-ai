"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Users,
  Target,
  TrendingUp,
  Award,
  BarChart2,
  ShieldCheck,
  CheckCircle2,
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
}

export default function InstitutionPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/institution/analytics");
        if (res.ok) {
          const json = await res.json();
          setData(json.analytics);
        }
      } catch (err) {
        console.error("Institution analytics error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#172033] mx-auto px-4 py-20 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-[#64748B]">Memuat data analitik agregat institusi...</p>
      </div>
    );
  }

  const d = data || {
    totalStudents: 3,
    totalMentors: 1,
    maturityDistribution: { EXPLORE: 1, PLAN: 1, DEVELOP: 1, READY: 1 },
    averageIdpCompletion: 68,
    topCareerTargets: [
      { title: "Data Scientist", count: 2 },
      { title: "Software Engineer", count: 1 },
    ],
    commonSkillGaps: [
      { name: "Machine Learning Fundamentals", count: 3 },
      { name: "SQL & Relational Database", count: 2 },
    ],
  };

  const totalMaturity =
    (d.maturityDistribution.EXPLORE || 0) +
    (d.maturityDistribution.PLAN || 0) +
    (d.maturityDistribution.DEVELOP || 0) +
    (d.maturityDistribution.READY || 0) || 1;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="border-b border-[#E2E8F0] pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#2563EB] mb-3">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
          Dashboard Institusi Pendidikan · Mitra
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172033]">
          Analitik Agregat Kesiapan Karier Siswa &amp; Mahasiswa
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] max-w-2xl leading-relaxed">
          Pemantauan terpadu untuk pimpinan sekolah dan perguruan tinggi mitra. Menampilkan distribusi kematangan karier,
          tren profesi yang diminati, serta kesenjangan kurikulum untuk penyelarasan industri.
        </p>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Total Anggota Siswa</span>
          <p className="text-3xl font-extrabold text-[#172033] mt-1.5">{d.totalStudents}</p>
          <p className="text-[11px] text-[#64748B] mt-1">Terdaftar aktif di sistem institusi</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Mentor Pembimbing</span>
          <p className="text-3xl font-extrabold text-[#172033] mt-1.5">{d.totalMentors}</p>
          <p className="text-[11px] text-[#64748B] mt-1">Guru BK, Dosen &amp; Konselor aktif</p>
        </div>

        <div className="rounded-2xl border border-[#2563EB]/25 bg-[#EFF6FF] p-6 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">Rata-Rata Progres IDP</span>
          <p className="text-3xl font-extrabold text-[#1E40AF] mt-1.5">{d.averageIdpCompletion}%</p>
          <p className="text-[11px] text-[#475569] mt-1">Penyelesaian aktivitas rencana mandiri</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Tingkat Privasi Data</span>
          <p className="text-3xl font-extrabold text-[#0D9488] mt-1.5">k-Anonymity</p>
          <p className="text-[11px] text-[#64748B] mt-1">Diagregasi tanpa membocorkan privasi individu</p>
        </div>
      </div>

      {/* Career Maturity Distribution Across L1-L4 */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <h2 className="text-base font-bold tracking-tight text-[#172033] flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-[#2563EB]" />
            Distribusi Tahap Kematangan Karier Kohort (L1 - L4)
          </h2>
          <span className="text-xs font-medium text-[#64748B]">Kohort 2026/2027</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 pt-1">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center">
            <span className="rounded-full border border-[#CBD5E1] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#475569]">
              L1: EXPLORE
            </span>
            <p className="text-3xl font-extrabold text-[#172033] mt-2.5">
              {d.maturityDistribution.EXPLORE}
            </p>
            <p className="text-[11px] text-[#64748B] mt-1">
              {Math.round((d.maturityDistribution.EXPLORE / totalMaturity) * 100)}% dari total
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center">
            <span className="rounded-full border border-[#CBD5E1] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#475569]">
              L2: PLAN
            </span>
            <p className="text-3xl font-extrabold text-[#172033] mt-2.5">
              {d.maturityDistribution.PLAN}
            </p>
            <p className="text-[11px] text-[#64748B] mt-1">
              {Math.round((d.maturityDistribution.PLAN / totalMaturity) * 100)}% dari total
            </p>
          </div>

          <div className="rounded-2xl border border-[#2563EB]/25 bg-[#EFF6FF] p-5 text-center">
            <span className="rounded-full border border-[#2563EB]/25 bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#2563EB]">
              L3: DEVELOP
            </span>
            <p className="text-3xl font-extrabold text-[#2563EB] mt-2.5">
              {d.maturityDistribution.DEVELOP}
            </p>
            <p className="text-[11px] text-[#475569] mt-1">
              {Math.round((d.maturityDistribution.DEVELOP / totalMaturity) * 100)}% dari total
            </p>
          </div>

          <div className="rounded-2xl border border-[#0D9488]/25 bg-[#CCFBF1]/45 p-5 text-center">
            <span className="rounded-full border border-[#0D9488]/25 bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
              L4: READY
            </span>
            <p className="text-3xl font-extrabold text-[#0D9488] mt-2.5">
              {d.maturityDistribution.READY}
            </p>
            <p className="text-[11px] text-[#0F766E] mt-1">
              {Math.round((d.maturityDistribution.READY / totalMaturity) * 100)}% dari total
            </p>
          </div>
        </div>
      </div>

      {/* Top Targets & Common Skill Gaps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Career Targets */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold tracking-tight text-[#172033] mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-[#2563EB]" /> Profesi Paling Diminati Mahasiswa
          </h3>

          <div className="space-y-3">
            {d.topCareerTargets.map((item, idx) => (
              <div key={item.title} className="flex items-center justify-between text-xs p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="font-semibold text-[#172033]">
                  {idx + 1}. {item.title}
                </span>
                <span className="font-bold text-[#2563EB]">
                  {item.count} Mahasiswa
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Systemic Skill Gaps */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold tracking-tight text-[#172033] mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#2563EB]" /> Kesenjangan Kompetensi Terbanyak (Skill Gaps)
          </h3>

          <div className="space-y-3">
            {d.commonSkillGaps.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="font-semibold text-[#172033]">
                  {idx + 1}. {item.name}
                </span>
                <span className="rounded-full border border-[#D97706]/25 bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-bold text-[#B45309]">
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
