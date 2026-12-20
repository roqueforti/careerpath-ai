"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  ArrowRight,
  Award,
  BarChart3,
  ArrowLeft,
  Compass as TargetIcon,
  AlertCircle,
} from "lucide-react";

interface AssessmentResult {
  id: string;
  attemptId: string;
  assessmentTitle: string;
  assessmentType: string;
  summary: string;
  primaryDimension: string;
  secondaryDimension?: string | null;
  dimensions: Record<string, number>;
  dimensionMaxScores?: Record<string, number>;
  interpretation: string;
  nextSteps: string;
  createdAt: string;
}

export default function AssessmentResultClient({ attemptId }: { attemptId: string }) {
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResult() {
      try {
        const res = await fetch(`/api/assessments/results/${attemptId}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setResult(data.result);
        } else {
          setErrorMsg(
            data.error ||
              "Hasil asesmen tidak ditemukan atau Anda tidak memiliki akses ke hasil ini."
          );
        }
      } catch (err) {
        console.error("Error fetching result:", err);
        setErrorMsg("Terjadi gangguan koneksi saat mengambil hasil asesmen.");
      } finally {
        setLoading(false);
      }
    }
    fetchResult();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E4E7EC] border-t-[#0F7680] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-stone-500">
          Menyusun laporan hasil asesmen...
        </p>
      </div>
    );
  }

  if (errorMsg || !result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-red-600 mx-auto" />
        <p className="text-sm text-red-600 font-bold">
          {errorMsg || "Hasil asesmen tidak ditemukan."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/assessments"
            className="rounded-full bg-[#0F7680] hover:bg-[#0A5A62] px-5 py-2.5 text-xs font-bold text-white"
          >
            Kembali ke Katalog Asesmen
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-stone-200 px-5 py-2.5 text-xs font-bold text-stone-700"
          >
            Masuk Akun
          </Link>
        </div>
      </div>
    );
  }

  const dimensionsList = Object.entries(result.dimensions || {});

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 pb-24 lg:pb-12 space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/assessments"
          className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-stone-900 hover:text-stone-950 transition-colors dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Katalog &amp; Riwayat
        </Link>
        <Link
          href="/dashboard"
          className="text-xs font-bold text-[#5E677B] hover:text-[#0F7680] transition-colors"
        >
          Lihat Dampak di Dashboard →
        </Link>
      </div>

      {/* Top Header Card */}
      <div className="rounded-[24px] border border-[#163554] bg-[#0A2540] p-7 sm:p-9 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#DEF3F5]">
              <Award className="h-3.5 w-3.5 text-[#5EEAD4]" /> Hasil Asesmen Terverifikasi (
              {result.assessmentType})
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{result.summary}</h1>
            <p className="text-xs text-slate-300">
              Instrumen: <span className="font-semibold text-white">{result.assessmentTitle}</span> • Selesai:{" "}
              {new Date(result.createdAt).toLocaleDateString("id-ID")}
            </p>
          </div>

          <div className="flex shrink-0">
            <Link
              href="/career-map"
              className="inline-flex items-center gap-2 rounded-full bg-[#F26D0F] px-6 py-3 text-xs font-bold text-[#0A2540] hover:bg-[#FF852F] transition-colors"
            >
              Buka Rekomendasi MAP <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Dimensions Bar Breakdown */}
      <div className="rounded-[28px] border border-stone-200/90 bg-white p-7 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#0F7680]" />
            <h2 className="text-base font-black tracking-tight text-stone-950 dark:text-white">
              Distribusi Skor Dimensi Asesmen
            </h2>
          </div>
          <span className="text-xs text-[#4A5568]">Skoring Deterministik Server</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dimensionsList.map(([dim, score]) => {
            const dimMax = result.dimensionMaxScores?.[dim] || 15;
            const percent = Math.min(100, Math.round((Number(score) / dimMax) * 100));
            const isPrimary = dim === result.primaryDimension;
            const isSecondary = dim === result.secondaryDimension;

            return (
              <div
                key={dim}
                className={`rounded-2xl border p-4.5 transition-colors ${
                  isPrimary
                    ? "border-stone-950/30 bg-stone-50/80 dark:border-stone-700 dark:bg-stone-800/40"
                    : isSecondary
                    ? "border-stone-200 bg-stone-50/50 dark:border-stone-800"
                    : "border-stone-200/80 bg-white dark:border-stone-800 dark:bg-stone-900"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-900 dark:text-white">{dim}</span>
                    {isPrimary && (
                      <span className="rounded-full bg-[#0F7680] px-2 py-0.5 text-[9px] font-bold text-white">
                        PRIMER
                      </span>
                    )}
                    {isSecondary && (
                      <span className="rounded-full bg-[#0A2540] px-2 py-0.5 text-[9px] font-bold text-white dark:bg-stone-700">
                        SEKUNDER
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-black text-stone-950 dark:text-white">
                    {score} / {dimMax} ({percent}%)
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${
                      isPrimary
                        ? "bg-[#0F7680]"
                        : isSecondary
                        ? "bg-[#0A2540] dark:bg-stone-400"
                        : "bg-stone-300 dark:bg-stone-600"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interpretive Analysis & Next Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-[28px] border border-stone-200/90 bg-white p-7 shadow-xs dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="h-4 w-4 text-[#0F7680]" />
            <h3 className="text-base font-black tracking-tight text-stone-950 dark:text-white">
              Interpretasi Hasil Asesmen
            </h3>
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed whitespace-pre-line">
            {result.interpretation}
          </p>
        </div>

        <div className="rounded-[28px] border border-stone-200/90 bg-white p-7 shadow-xs dark:border-stone-800 dark:bg-stone-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TargetIcon className="h-4 w-4 text-[#0C7790]" />
              <h3 className="text-base font-black tracking-tight text-[#182230]">
                Rekomendasi Langkah Aksi
              </h3>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed whitespace-pre-line">
              {result.nextSteps}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/career-map"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F7680] px-5 py-3 text-xs font-bold text-white hover:bg-[#0A5A62] transition-colors"
            >
              Lanjutkan ke MAP <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ai-mentor"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-200 dark:border-stone-700 px-4 py-3 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 transition-colors"
            >
              Diskusi AI Mentor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
