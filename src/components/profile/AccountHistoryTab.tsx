"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Target,
  Map,
  GraduationCap,
  FileCheck,
  MessageSquare,
  Briefcase,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import type { UnifiedAccountHistory } from "@/lib/services/account.service";

function formatIdDate(value?: string | null): string {
  if (!value) return "-";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value.slice(0, 10);
  return new Date(parsed).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AccountHistoryTab() {
  const [history, setHistory] = useState<UnifiedAccountHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      try {
        const res = await fetch("/api/auth/history");
        const data = await res.json();
        if (!active) return;
        if (!res.ok || !data.success) {
          setError(data.error || "Gagal memuat riwayat aktivitas 6 modul.");
        } else {
          setHistory(data.history);
        }
      } catch {
        if (active) setError("Terjadi gangguan jaringan saat memuat riwayat akun.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center dark:border-stone-800 dark:bg-stone-900">
        <div className="inline-flex h-8 w-8 animate-spin rounded-full border-2 border-[#0F7680] border-t-transparent" />
        <p className="mt-3 text-xs font-semibold text-stone-600 dark:text-stone-300">
          Memuat riwayat lintas modul CareerPath...
        </p>
      </div>
    );
  }

  if (error || !history) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 flex items-center gap-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
        <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
        <span>{error || "Riwayat tidak tersedia."}</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* 1. Assessment History */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[#0F7680] shrink-0" />
            <h3 className="text-sm font-bold text-stone-950 dark:text-white">
              Riwayat Asesmen ({history.assessments.length})
            </h3>
          </div>
          <Link href="/assessments" className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1">
            <span>Buka ASSESS</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {history.assessments.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Belum ada asesmen yang diselesaikan.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {history.assessments.map((item) => (
              <li key={item.attemptId} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <Link
                    href={`/assessment-results/${item.attemptId}`}
                    className="font-bold text-stone-900 hover:text-[#0F7680] dark:text-stone-100 block truncate"
                  >
                    {item.assessmentTitle}
                  </Link>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    Dominan: {item.primaryDimension}
                    {item.secondaryDimension ? ` / ${item.secondaryDimension}` : ""}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-stone-600 dark:text-stone-400 shrink-0">
                  {formatIdDate(item.completedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 2. Career Recommendation History */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <Map className="h-4 w-4 text-[#0F7680] shrink-0" />
            <h3 className="text-sm font-bold text-stone-950 dark:text-white">
              Riwayat Peta &amp; Rekomendasi Karier ({history.careerRecommendations.length})
            </h3>
          </div>
          <Link href="/career-map" className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1">
            <span>Buka MAP</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {history.careerRecommendations.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Belum ada rekomendasi karier tersimpan. Selesaikan asesmen untuk memetakan kecocokan O*NET.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {history.careerRecommendations.map((rec) => (
              <li key={rec.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <Link
                    href={`/career-map/${rec.slug}`}
                    className="font-bold text-stone-900 hover:text-[#0F7680] dark:text-stone-100 block truncate"
                  >
                    {rec.title}
                  </Link>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    {rec.category}
                    {rec.isTarget ? " · Target Utama" : rec.isSaved ? " · Tersimpan" : ""}
                  </p>
                </div>
                <span className="text-xs font-black text-[#0F7680] shrink-0">
                  {rec.matchScore}% Fit
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. IDP History */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[#0F7680] shrink-0" />
            <h3 className="text-sm font-bold text-stone-950 dark:text-white">
              Riwayat Rencana Aksi IDP ({history.idps.length})
            </h3>
          </div>
          <Link href="/development-plans" className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1">
            <span>Buka DEVELOP</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {history.idps.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Belum ada Individual Development Plan yang dibuat.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {history.idps.map((plan) => (
              <li key={plan.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-stone-900 dark:text-stone-100 truncate">
                    {plan.title}
                  </p>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    Status: {plan.status} · Aktivitas: {plan.completedActivityCount}/{plan.activityCount}
                  </p>
                </div>
                <span className="text-xs font-bold text-stone-800 dark:text-stone-200 shrink-0">
                  {plan.progressPercentage}%
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Portfolio History */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-[#0F7680] shrink-0" />
            <h3 className="text-sm font-bold text-stone-950 dark:text-white">
              Riwayat Portofolio &amp; Bukti ({history.portfolio.length})
            </h3>
          </div>
          <Link href="/portfolio" className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1">
            <span>Buka PROVE</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {history.portfolio.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Belum ada karya atau sertifikat di Skill Passport Anda.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {history.portfolio.map((entry) => (
              <li key={entry.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-stone-900 dark:text-stone-100 truncate">
                    {entry.title}
                  </p>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    {entry.category} · {entry.evidenceCount} bukti ({entry.validatedCount} tervalidasi)
                  </p>
                </div>
                <span className="text-[11px] font-mono text-stone-600 dark:text-stone-400 shrink-0">
                  {formatIdDate(entry.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 5. Mentoring History */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#0F7680] shrink-0" />
            <h3 className="text-sm font-bold text-stone-950 dark:text-white">
              Riwayat Mentoring ({history.mentoring.length})
            </h3>
          </div>
          <Link href="/mentoring" className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1">
            <span>Buka Portal</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {history.mentoring.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Belum ada riwayat permintaan, tugas, atau umpan balik mentoring.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {history.mentoring.map((m) => (
              <li key={m.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-stone-900 dark:text-stone-100 truncate">
                    {m.title}
                  </p>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    {m.recordType} · {m.status}
                    {m.counterpartName ? ` · ${m.counterpartName}` : ""}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-stone-600 dark:text-stone-400 shrink-0">
                  {formatIdDate(m.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 6. Opportunity History */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#0F7680] shrink-0" />
            <h3 className="text-sm font-bold text-stone-950 dark:text-white">
              Riwayat Peluang Tersimpan ({history.opportunities.length})
            </h3>
          </div>
          <Link href="/opportunities" className="text-xs font-bold text-[#0F7680] hover:underline inline-flex items-center gap-1">
            <span>Buka MATCH</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {history.opportunities.length === 0 ? (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Belum ada peluang magang, beasiswa, atau lowongan yang disimpan.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {history.opportunities.map((opp) => (
              <li key={opp.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <Link
                    href={`/opportunities/${opp.opportunityId}`}
                    className="font-bold text-stone-900 hover:text-[#0F7680] dark:text-stone-100 block truncate"
                  >
                    {opp.title}
                  </Link>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    {opp.type} · {opp.organization}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-stone-600 dark:text-stone-400 shrink-0">
                  {formatIdDate(opp.savedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

