"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  History,
  CheckCircle2,
  Filter,
  Award,
  AlertCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface AssessmentItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  assessmentType: "INTEREST_RIASEC" | "COMPETENCY_GENERAL" | "WORK_VALUES";
  instruction: string;
  minEducationLevel: string;
  questionCount: number;
}

interface HistoryItem {
  id: string;
  attemptId: string;
  assessmentTitle: string;
  assessmentType: string;
  summary: string;
  primaryDimension: string;
  completedAt: string;
}

export default function AssessmentsPage() {
  const { t } = useLanguage();
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCatalogAndHistory() {
      try {
        const [catalogRes, historyRes] = await Promise.all([
          fetch("/api/assessments"),
          fetch("/api/assessments/history"),
        ]);

        if (catalogRes.ok) {
          const data = await catalogRes.json();
          setAssessments(data.assessments || []);
        } else {
          setError(t("Gagal memuat katalog instrumen asesmen.", "Failed to load assessment catalog."));
        }

        if (historyRes.ok) {
          const hData = await historyRes.json();
          setIsAuthenticated(true);
          setHistory(hData.history || []);
        } else if (historyRes.status === 401) {
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error("Failed to load assessments:", err);
        setError(t("Terjadi gangguan koneksi.", "Connection error."));
      } finally {
        setLoading(false);
      }
    }
    loadCatalogAndHistory();
  }, [t]);

  const riasecDimensions = [
    { code: "R", name: "Realistic", label: "Praktis & Fisik", color: "bg-stone-900 text-white" },
    { code: "I", name: "Investigative", label: "Analitis & Riset", color: "bg-blue-600 text-white" },
    { code: "A", name: "Artistic", label: "Kreatif & Ekspresif", color: "bg-purple-600 text-white" },
    { code: "S", name: "Social", label: "Edukasi & Relasi", color: "bg-emerald-600 text-white" },
    { code: "E", name: "Enterprising", label: "Kepemimpinan & Bisnis", color: "bg-[#115E3F] text-white" },
    { code: "C", name: "Conventional", label: "Struktur & Data", color: "bg-stone-700 text-white" },
  ];

  const categories = [
    { id: "ALL", label: t("Semua Kategori", "All Categories") },
    { id: "INTEREST_RIASEC", label: t("Minat (Holland RIASEC)", "Interests (RIASEC)") },
    { id: "COMPETENCY_GENERAL", label: t("Kompetensi (SKKNI)", "Competencies") },
    { id: "WORK_VALUES", label: t("Potensi & Nilai Kerja", "Potential & Values") },
  ];

  const filteredAssessments =
    selectedCategory === "ALL"
      ? assessments
      : assessments.filter((a) => a.assessmentType === selectedCategory);

  const totalQuestions = assessments.reduce((sum, item) => sum + item.questionCount, 0);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#111827] font-sans pb-24 lg:pb-12 selection:bg-[#115E3F] selection:text-white">
      <div className="w-full bg-white text-[#111827] border-b border-[#E5E8EF] px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex items-center gap-5 whitespace-nowrap text-xs font-semibold text-[#4B5565]">
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#ECF5F0] px-2.5 py-0.5 text-[11px] font-bold text-[#0E4D34] border border-[#A7F3D0]">
            MODUL 01 · ASSESS
          </span>
          <span>Minat, Potensi &amp; Kompetensi</span>
          <span className="text-[#CBD5E1]">|</span>
          <span>Skoring Deterministik</span>
          <span className="text-[#CBD5E1]">|</span>
          <span>{assessments.length} Instrumen · {totalQuestions} Soal</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E4D34] bg-[#ECF5F0] px-2.5 py-1 rounded-[8px] border border-[#A7F3D0]">
                  MODUL 01 · ASSESS
                </span>
                <span className="text-xs text-[#4B5565]" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-[#4B5565]">
                  {t("Evaluasi Minat, Potensi & Kompetensi", "Interest, Potential & Competency Evaluation")}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#111827] leading-[0.98]">
                DECODE YOUR <br />
                <span className="text-[#115E3F]">CAREER DNA.</span>
              </h1>

              <p className="text-xs sm:text-sm text-[#4B5565] max-w-xl leading-relaxed">
                {t(
                  "Selesaikan asesmen minat Holland RIASEC, kesiapan kompetensi, dan nilai kerja secara objektif. Hasil asesmen langsung tersimpan dan terhubung ke rekomendasi profesi pada modul MAP.",
                  "Complete standardized Holland RIASEC interest, competency, and work values assessments. Outcomes feed directly into MAP career recommendations."
                )}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#4B5565]">
                6 DIMENSI RIASEC HOLLAND CODE
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {riasecDimensions.map((dim) => (
                  <div
                    key={dim.code}
                    className="flex items-center gap-2.5 rounded-xl bg-white border border-[#E5E8EF] p-2.5 shadow-2xs"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-black ${dim.color}`}
                    >
                      {dim.code}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {dim.name}
                      </p>
                      <p className="text-[11px] text-[#4B5565] truncate">{dim.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-2xl border border-[#E5E8EF] bg-white p-6 space-y-5 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E4D34]">
                    STANDAR PSIKOMETRIK
                  </span>
                  <span className="rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                    Server-Verified Scoring
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F5F7FA] border border-[#E5E8EF] p-3.5">
                    <div className="text-[11px] font-semibold text-[#4B5565]">
                      {t("Instrumen Tersedia", "Available Suites")}
                    </div>
                    <div className="text-2xl font-extrabold text-[#115E3F] tabular-nums mt-0.5">
                      {assessments.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F5F7FA] border border-[#E5E8EF] p-3.5">
                    <div className="text-[11px] font-semibold text-[#4B5565]">
                      {t("Total Butir Soal", "Total Questions")}
                    </div>
                    <div className="text-2xl font-extrabold text-[#111827] tabular-nums mt-0.5">
                      {totalQuestions}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#111827]">
                    {t("Skoring Deterministik & Terhubung ke MAP", "Deterministic Scoring Connected to MAP")}
                  </p>
                  <p className="text-xs text-[#4B5565] leading-relaxed">
                    {t(
                      "Jawaban divalidasi di server, mendukung simpan draf sementara, tinjauan akhir sebelum submit, dan riwayat hasil lengkap.",
                      "Answers are validated server-side with draft saving, final review before submit, and persistent attempt history."
                    )}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E5E8EF] border-t border-[#E5E8EF] pt-2 text-[11px]">
                <div className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-[#4B5565]">Holland Code (RIASEC)</span>
                  <span className="font-bold text-[#115E3F]">6 Dimensi Baku</span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-[#4B5565]">Integrasi Modul Berikutnya</span>
                  <span className="font-bold text-[#047857]">Otomatis ke MAP &amp; IDP</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" aria-live="polite" className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 3. Assessment Categories & Launch Pad */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/90 pb-4 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#115E3F]" />
              <span className="text-xs font-black uppercase tracking-wider text-stone-900 dark:text-white">
                {t("Pilih Kategori & Instrumen Asesmen", "Select Assessment Category")} ({filteredAssessments.length})
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-[#115E3F] border-[#115E3F] text-white"
                      : "bg-white dark:bg-stone-900 border-[#E5E8EF] dark:border-stone-700 text-[#111827] dark:text-stone-300 hover:border-[#115E3F]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E5E8EF] border-t-[#115E3F] mx-auto mb-3" />
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                {t("Memuat Instrumen Asesmen...", "Loading Assessment Instruments...")}
              </p>
            </div>
          ) : filteredAssessments.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-200 dark:border-stone-800 p-10 text-center text-xs text-stone-500">
              {t("Tidak ada instrumen aktif pada kategori ini.", "No active instruments in this category.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssessments.map((a, idx) => (
                <div
                  key={a.id}
                  className="rounded-[24px] border border-[#E5E8EF] bg-white p-6 sm:p-7 hover:border-[#115E3F] transition-colors dark:border-stone-800 dark:bg-stone-900 flex flex-col justify-between space-y-6 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-black text-[#4B5565] group-hover:text-[#115E3F] transition-colors">
                        INSTRUMENT // {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-[10px] font-bold text-stone-800 dark:text-stone-200">
                        {a.assessmentType}
                      </span>
                    </div>

                    <h2 className="text-xl font-black tracking-tight text-stone-950 dark:text-white leading-tight">
                      {a.title}
                    </h2>

                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {a.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-stone-500 pt-1">
                      <span className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-stone-200 font-sans">
                        <BookOpen className="h-3.5 w-3.5 text-[#115E3F]" />
                        {a.questionCount} {t("Pertanyaan", "Questions")}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1.5 font-bold text-stone-700 dark:text-stone-300 font-sans">
                        <Clock className="h-3.5 w-3.5 text-[#4B5565]" />
                        ~{Math.max(5, Math.round(a.questionCount * 0.5))} {t("Menit", "Min")}
                      </span>
                      <span>·</span>
                      <span className="text-[11px] text-[#4B5565] font-sans">
                        Min: {a.minEducationLevel}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100 dark:border-stone-800">
                    <Link
                      href={`/assessments/${a.slug}`}
                      className="inline-flex items-center justify-center gap-2 w-full rounded-full bg-[#115E3F] py-3 text-xs font-bold text-white hover:bg-[#0E4D34] active:scale-95 transition-colors cursor-pointer"
                    >
                      <span>{t("Buka & Kerjakan Asesmen", "Start Assessment")}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Assessment History */}
        <section id="history" className="rounded-[28px] border border-stone-200/90 bg-white dark:border-stone-800 dark:bg-stone-900 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-4">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#115E3F]" />
              <div>
                <h2 className="text-lg font-black text-stone-950 dark:text-white">
                  {t("Riwayat Asesmen Saya", "Assessment History")}
                </h2>
                <p className="text-xs text-stone-500">
                  {t("Daftar percobaan asesmen yang telah selesai dan terhubung ke profil MAP Anda.", "Completed assessment records linked to your MAP profile.")}
                </p>
              </div>
            </div>
            {isAuthenticated && (
              <span className="text-xs font-mono font-bold text-stone-500">
                {history.length} {t("HASIL TERSIMPAN", "SAVED RESULTS")}
              </span>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 p-6 text-center space-y-3">
              <p className="text-xs text-stone-600 dark:text-stone-400">
                {t(
                  "Masuk ke akun Anda untuk menyimpan progres jawaban, melihat riwayat hasil asesmen, dan menyinkronkannya ke modul MAP.",
                  "Sign in to persist assessment progress, view past results, and sync outcomes with MAP."
                )}
              </p>
              <Link
                href="/login?next=/assessments"
                className="inline-flex items-center gap-2 rounded-full bg-[#115E3F] hover:bg-[#0E4D34] px-5 py-2.5 text-xs font-bold text-white"
              >
                <span>{t("Masuk untuk Akses Riwayat", "Login to View History")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 p-6 text-center text-xs text-stone-500">
              <Award className="h-6 w-6 text-stone-300 mx-auto mb-2" />
              {t(
                "Anda belum memiliki hasil asesmen yang selesai. Pilih instrumen di atas untuk memulai.",
                "No completed assessments yet. Pick an instrument above to begin."
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((item) => (
                <div
                  key={item.attemptId}
                  className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/40 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> {item.assessmentType}
                      </span>
                      <span className="text-[11px] font-mono text-[#4B5565]">
                        {new Date(item.completedAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-stone-950 dark:text-white">
                      {item.assessmentTitle}
                    </h3>
                    <p className="text-xs font-semibold text-[#115E3F]">{item.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 dark:border-stone-700 text-xs">
                    <span className="text-stone-500">
                      Dimensi Utama: <strong>{item.primaryDimension}</strong>
                    </span>
                    <Link
                      href={`/assessment-results/${item.attemptId}`}
                      className="inline-flex items-center gap-1 font-bold text-[#115E3F] hover:underline"
                    >
                      <span>{t("Lihat Hasil", "View Report")}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
