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
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-white/65">
          Menyusun laporan hasil asesmen...
        </p>
      </div>
    );
  }

  if (errorMsg || !result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4 text-white">
        <AlertCircle className="h-10 w-10 text-red-300 mx-auto" />
        <p className="text-sm text-red-200 font-bold">
          {errorMsg || "Hasil asesmen tidak ditemukan."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/assessments"
            className="rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F] transition-colors"
          >
            Kembali ke Katalog Asesmen
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
          >
            Masuk Akun
          </Link>
        </div>
      </div>
    );
  }

  const dimensionsList = Object.entries(result.dimensions || {});

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 pb-24 lg:pb-12 space-y-8 text-white">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/assessments"
          className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Katalog &amp; Riwayat
        </Link>
        <Link
          href="/dashboard"
          className="text-xs font-bold text-[#93C5FD] hover:text-white transition-colors"
        >
          Lihat Dampak di Dashboard →
        </Link>
      </div>

      {/* Top Header Card */}
      <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/32 via-[#1B4CE2]/28 to-[#0B1736]/75 backdrop-blur-2xl p-7 sm:p-9 text-white shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#DBEAFE]">
              <Award className="h-3.5 w-3.5 text-[#FDE68A]" /> Hasil Asesmen Terverifikasi (
              {result.assessmentType})
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">{result.summary}</h1>
            <p className="text-xs text-white/75">
              Instrumen: <span className="font-semibold text-white">{result.assessmentTitle}</span> • Selesai:{" "}
              {new Date(result.createdAt).toLocaleDateString("id-ID")}
            </p>
          </div>

          <div className="flex shrink-0">
            <Link
              href="/career-map"
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-6 py-3 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors"
            >
              Buka Rekomendasi MAP <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Dimensions Bar Breakdown */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#93C5FD]" />
            <h2 className="text-base font-bold tracking-tight text-white">
              Distribusi Skor Dimensi Asesmen
            </h2>
          </div>
          <span className="text-xs text-white/55">Skoring Deterministik Server</span>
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
                    ? "border-[#93C5FD]/45 bg-[#0640E5]/25"
                    : isSecondary
                    ? "border-white/20 bg-white/8"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{dim}</span>
                    {isPrimary && (
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[9px] font-bold text-[#09111F]">
                        PRIMER
                      </span>
                    )}
                    {isSecondary && (
                      <span className="rounded-full bg-[#0640E5]/40 border border-[#93C5FD]/35 px-2 py-0.5 text-[9px] font-bold text-[#DBEAFE]">
                        SEKUNDER
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-black text-[#FDE68A]">
                    {score} / {dimMax} ({percent}%)
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${
                      isPrimary
                        ? "bg-[#5B83F6]"
                        : isSecondary
                        ? "bg-[#93C5FD]"
                        : "bg-white/35"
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
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="h-4 w-4 text-[#93C5FD]" />
            <h3 className="text-base font-bold tracking-tight text-white">
              Interpretasi Hasil Asesmen
            </h3>
          </div>
          <p className="text-xs text-white/75 leading-relaxed whitespace-pre-line">
            {result.interpretation}
          </p>
        </div>

        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TargetIcon className="h-4 w-4 text-[#93C5FD]" />
              <h3 className="text-base font-bold tracking-tight text-white">
                Rekomendasi Langkah Aksi
              </h3>
            </div>
            <p className="text-xs text-white/75 leading-relaxed whitespace-pre-line">
              {result.nextSteps}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/career-map"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors"
            >
              Lanjutkan ke MAP <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ai-mentor"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 py-3 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
            >
              Diskusi AI Mentor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
