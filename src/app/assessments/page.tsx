"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
    { code: "E", name: "Enterprising", label: "Kepemimpinan & Bisnis", color: "bg-[#F26D0F] text-[#0A2540]" },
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
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#09090b] text-[#24262D] dark:text-[#fafafa] font-sans pb-24 lg:pb-12 selection:bg-[#0F7680] selection:text-white">
      {/* 1. Telemetry Status Strip */}
      <div className="w-full bg-[#0A2540] text-white border-b border-[#163554] px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex items-center gap-6 whitespace-nowrap text-[11px] font-mono tracking-wider">
          <span className="inline-flex items-center gap-1.5 text-[#5EEAD4] font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20A4B0] animate-pulse" />
            PSYCHOMETRIC ENGINE
          </span>
          <span>MINAT · POTENSI · KOMPETENSI</span>
          <span>DETERMINISTIC SCORING</span>
          <span>TOTAL INSTRUMENTS: {assessments.length}</span>
          <span>TOTAL ITEMS: {totalQuestions}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-12">
        {/* 2. Editorial Split Masthead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F7680] bg-[#E0EEFA] dark:bg-[#0F7680]/20 dark:text-[#5EEAD4] px-2.5 py-1 rounded-full border border-[#B0D8F9] dark:border-[#0F7680]/40">
                  MODUL 01 // ASSESS
                </span>
                <span className="text-[11px] font-mono text-stone-400">·</span>
                <span className="text-xs font-semibold text-stone-500">
                  {t("Evaluasi Minat, Potensi & Kompetensi", "Interest, Potential & Competency Evaluation")}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-stone-950 dark:text-white leading-[0.98]">
                DECODE YOUR <br />
                <span className="text-[#0F7680]">CAREER DNA.</span>
              </h1>

              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl leading-relaxed">
                {t(
                  "Selesaikan asesmen minat Holland RIASEC, kesiapan kompetensi, dan nilai kerja secara objektif. Hasil asesmen langsung tersimpan dan terhubung ke rekomendasi profesi pada modul MAP.",
                  "Complete standardized Holland RIASEC interest, competency, and work values assessments. Outcomes feed directly into MAP career recommendations."
                )}
              </p>
            </div>

            {/* 6 RIASEC Dimension Badge Clusters */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400">
                6 DIMENSI RIASEC HOLLAND CODE
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {riasecDimensions.map((dim) => (
                  <div
                    key={dim.code}
                    className="flex items-center gap-2.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 p-2.5 shadow-2xs"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-black ${dim.color}`}
                    >
                      {dim.code}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-stone-950 dark:text-white truncate">
                        {dim.name}
                      </p>
                      <p className="text-[10px] text-stone-400 truncate">{dim.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-[32px] border border-stone-200/90 bg-white p-3 shadow-xs dark:border-stone-800 dark:bg-stone-900 h-full flex flex-col">
              <div className="relative flex-1 min-h-[360px] lg:min-h-[420px] rounded-[24px] overflow-hidden border border-stone-100 dark:border-stone-800">
                <Image
                  src="/hero_editorial_overhead.jpg"
                  alt="Students Exploring Career Assessments"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
                <div className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-white/95 text-stone-900 backdrop-blur-md px-3.5 py-1 text-xs font-semibold shadow-xs border border-stone-200/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0F7680] animate-pulse" />
                  <span>Server-Verified Scoring</span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-stone-100 dark:border-stone-700 shadow-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase text-stone-400">
                      STANDAR PSIKOMETRIK
                    </span>
                    <span className="font-mono text-xs font-bold text-[#0F7680]">
                      {assessments.length} INSTRUMEN · {totalQuestions} SOAL
                    </span>
                  </div>
                  <p className="text-xs font-bold text-stone-950 dark:text-white">
                    {t("Skoring Deterministik & Terhubung ke MAP", "Deterministic Scoring Connected to MAP")}
                  </p>
                  <p className="text-[11px] text-stone-500 leading-relaxed">
                    {t(
                      "Jawaban divalidasi di server, mendukung simpan draf sementara, tinjauan akhir sebelum submit, dan riwayat hasil lengkap.",
                      "Answers are validated server-side with draft saving, final review before submit, and persistent attempt history."
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 3. Assessment Categories & Launch Pad */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/90 pb-4 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#0F7680]" />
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-[#0F7680] border-[#0F7680] text-white"
                      : "bg-white dark:bg-stone-900 border-[#E4E7EC] dark:border-stone-700 text-[#2C313A] dark:text-stone-300 hover:border-[#0F7680]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E4E7EC] border-t-[#0F7680] mx-auto mb-3" />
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
                  className="rounded-[24px] border border-[#E4E7EC] bg-white p-6 sm:p-7 hover:border-[#0F7680] transition-all dark:border-stone-800 dark:bg-stone-900 flex flex-col justify-between space-y-6 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-black text-stone-400 group-hover:text-[#0F7680] transition-colors">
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
                        <BookOpen className="h-3.5 w-3.5 text-[#0F7680]" />
                        {a.questionCount} {t("Pertanyaan", "Questions")}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1.5 font-bold text-stone-700 dark:text-stone-300 font-sans">
                        <Clock className="h-3.5 w-3.5 text-stone-400" />
                        ~{Math.max(5, Math.round(a.questionCount * 0.5))} {t("Menit", "Min")}
                      </span>
                      <span>·</span>
                      <span className="text-[11px] text-stone-400 font-sans">
                        Min: {a.minEducationLevel}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100 dark:border-stone-800">
                    <Link
                      href={`/assessments/${a.slug}`}
                      className="inline-flex items-center justify-center gap-2 w-full rounded-full bg-[#0F7680] py-3 text-xs font-bold text-white hover:bg-[#0A5A62] active:scale-95 transition-all cursor-pointer"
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
              <History className="h-5 w-5 text-[#0F7680]" />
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
                className="inline-flex items-center gap-2 rounded-full bg-[#0F7680] hover:bg-[#0A5A62] px-5 py-2.5 text-xs font-bold text-white"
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
                      <span className="text-[11px] font-mono text-stone-400">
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
                    <p className="text-xs font-semibold text-[#0F7680]">{item.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 dark:border-stone-700 text-xs">
                    <span className="text-stone-500">
                      Dimensi Utama: <strong>{item.primaryDimension}</strong>
                    </span>
                    <Link
                      href={`/assessment-results/${item.attemptId}`}
                      className="inline-flex items-center gap-1 font-bold text-[#0F7680] hover:underline"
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
