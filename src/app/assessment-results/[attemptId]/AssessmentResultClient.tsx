"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Compass,
  Compass as TargetIcon,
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
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-[#172033]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-[#64748B]">
          Menyusun laporan hasil asesmen...
        </p>
      </div>
    );
  }

  if (errorMsg || !result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4 text-[#172033]">
        <AlertCircle className="h-10 w-10 text-[#DC2626] mx-auto" />
        <p className="text-sm text-[#DC2626] font-bold">
          {errorMsg || "Hasil asesmen tidak ditemukan."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/assessments"
            className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            Kembali ke Katalog Asesmen
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          >
            Masuk Akun
          </Link>
        </div>
      </div>
    );
  }

  const dimensionsList = Object.entries(result.dimensions || {});

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 pb-24 lg:pb-12 space-y-6 text-[#172033]">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/assessments"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#2563EB]" /> Kembali ke Katalog &amp; Riwayat
        </Link>
        <Link
          href="/dashboard"
          className="text-xs font-bold text-[#2563EB] hover:underline transition-colors"
        >
          Lihat Dampak di Dashboard →
        </Link>
      </div>

      {/* Top Header Card */}
      <div className="rounded-3xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F8FAFC] p-7 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DBEAFE] bg-white px-3.5 py-1 text-xs font-bold text-[#2563EB]">
              <Award className="h-3.5 w-3.5 text-[#0D9488]" /> Hasil Asesmen Terverifikasi (
              {result.assessmentType})
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172554]">{result.summary}</h1>
            <p className="text-xs text-[#64748B]">
              Instrumen: <span className="font-semibold text-[#172033]">{result.assessmentTitle}</span> • Selesai:{" "}
              {new Date(result.createdAt).toLocaleDateString("id-ID")}
            </p>
          </div>

          <div className="flex shrink-0">
            <Link
              href="/career-map"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
            >
              Buka Peta Eksplorasi <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Dimensions Bar Breakdown */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-bold tracking-tight text-[#172033]">
              Distribusi Skor Dimensi Asesmen
            </h2>
          </div>
          <span className="text-xs text-[#64748B]">Skoring Deterministik Server</span>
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
                className={`rounded-2xl border p-4 transition-colors ${
                  isPrimary
                    ? "border-[#2563EB] bg-[#EFF6FF]"
                    : isSecondary
                    ? "border-[#DBEAFE] bg-[#F8FAFC]"
                    : "border-[#E2E8F0] bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#172033]">{dim}</span>
                    {isPrimary && (
                      <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[9px] font-bold text-white">
                        PRIMER
                      </span>
                    )}
                    {isSecondary && (
                      <span className="rounded-full bg-[#DBEAFE] px-2 py-0.5 text-[9px] font-bold text-[#1E40AF]">
                        SEKUNDER
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-[#172554]">
                    {score} / {dimMax} ({percent}%)
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${
                      isPrimary
                        ? "bg-[#2563EB]"
                        : isSecondary
                        ? "bg-[#60A5FA]"
                        : "bg-[#94A3B8]"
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
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="h-4 w-4 text-[#2563EB]" />
            <h3 className="text-base font-bold tracking-tight text-[#172033]">
              Interpretasi Hasil Asesmen
            </h3>
          </div>
          <p className="text-xs text-[#475569] leading-relaxed whitespace-pre-line">
            {result.interpretation}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TargetIcon className="h-4 w-4 text-[#0D9488]" />
              <h3 className="text-base font-bold tracking-tight text-[#172033]">
                Rekomendasi Langkah Aksi
              </h3>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed whitespace-pre-line">
              {result.nextSteps}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#F1F5F9] flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/career-map"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
            >
              Lanjutkan ke MAP <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ai-mentor"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] transition-colors"
            >
              Diskusi dengan Kori
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}