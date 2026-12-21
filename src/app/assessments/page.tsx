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
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";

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
    { code: "R", name: "Realistic", label: "Praktis & Fisik", color: "bg-slate-600/40 text-white border border-white/15" },
    { code: "I", name: "Investigative", label: "Analitis & Riset", color: "bg-[#0640E5]/55 text-white border border-[#93C5FD]/30" },
    { code: "A", name: "Artistic", label: "Kreatif & Ekspresif", color: "bg-indigo-500/40 text-indigo-100 border border-indigo-400/30" },
    { code: "S", name: "Social", label: "Edukasi & Relasi", color: "bg-emerald-500/30 text-emerald-200 border border-emerald-400/30" },
    { code: "E", name: "Enterprising", label: "Kepemimpinan & Bisnis", color: "bg-amber-500/30 text-[#FDE68A] border border-amber-400/30" },
    { code: "C", name: "Conventional", label: "Struktur & Data", color: "bg-cyan-500/30 text-cyan-200 border border-cyan-400/30" },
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
    <div className="min-h-screen bg-[#09111F] text-white font-sans pb-24 lg:pb-12 selection:bg-[#0640E5] selection:text-white">
      <div className="w-full bg-[#0B1426]/90 text-white border-b border-white/10 px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex items-center gap-5 whitespace-nowrap text-xs font-semibold text-white/65">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#DBEAFE] border border-[#93C5FD]/30">
            MODUL 01 · ASSESS
          </span>
          <span>Minat, Potensi &amp; Kompetensi</span>
          <span className="text-white/25">|</span>
          <span>Skoring Deterministik</span>
          <span className="text-white/25">|</span>
          <span className="text-[#FDE68A]">{assessments.length} Instrumen · {totalQuestions} Soal</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#DBEAFE] bg-[#0640E5]/30 px-3 py-1 rounded-full border border-[#93C5FD]/30">
                  MODUL 01 · ASSESS
                </span>
                <span className="text-xs text-white/40" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-white/70">
                  {t("Evaluasi Minat, Potensi & Kompetensi", "Interest, Potential & Competency Evaluation")}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[0.98]">
                DECODE YOUR <br />
                <span className="text-[#93C5FD]">CAREER DNA.</span>
              </h1>

              <p className="text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed">
                {t(
                  "Selesaikan asesmen minat Holland RIASEC, kesiapan kompetensi, dan nilai kerja secara objektif. Hasil asesmen langsung tersimpan dan terhubung ke rekomendasi profesi pada modul MAP.",
                  "Complete standardized Holland RIASEC interest, competency, and work values assessments. Outcomes feed directly into MAP career recommendations."
                )}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">
                6 DIMENSI RIASEC HOLLAND CODE
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {riasecDimensions.map((dim) => (
                  <div
                    key={dim.code}
                    className="flex items-center gap-2.5 rounded-2xl bg-[#0F1B33]/85 backdrop-blur-xl border border-white/14 p-2.5"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-black ${dim.color}`}
                    >
                      {dim.code}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {dim.name}
                      </p>
                      <p className="text-[11px] text-white/60 truncate">{dim.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-6 space-y-5 h-full flex flex-col justify-between shadow-2xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                    STANDAR PSIKOMETRIK
                  </span>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    Server-Verified Scoring
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/8 border border-white/14 p-3.5">
                    <div className="text-[11px] font-semibold text-white/65">
                      {t("Instrumen Tersedia", "Available Suites")}
                    </div>
                    <div className="text-2xl font-extrabold text-[#93C5FD] tabular-nums mt-0.5">
                      {assessments.length}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/8 border border-white/14 p-3.5">
                    <div className="text-[11px] font-semibold text-white/65">
                      {t("Total Butir Soal", "Total Questions")}
                    </div>
                    <div className="text-2xl font-extrabold text-[#FDE68A] tabular-nums mt-0.5">
                      {totalQuestions}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-white">
                    {t("Skoring Deterministik & Terhubung ke MAP", "Deterministic Scoring Connected to MAP")}
                  </p>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {t(
                      "Jawaban divalidasi di server, mendukung simpan draf sementara, tinjauan akhir sebelum submit, dan riwayat hasil lengkap.",
                      "Answers are validated server-side with draft saving, final review before submit, and persistent attempt history."
                    )}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-white/12 border-t border-white/12 pt-2 text-[11px]">
                <div className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-white/65">Holland Code (RIASEC)</span>
                  <span className="font-bold text-[#93C5FD]">6 Dimensi Baku</span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-white/65">Integrasi Modul Berikutnya</span>
                  <span className="font-bold text-emerald-300">Otomatis ke MAP &amp; IDP</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" aria-live="polite" className="flex items-center gap-2 rounded-2xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200">
            <AlertCircle className="h-4 w-4 text-red-300 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 3. Assessment Categories & Launch Pad */}
        <KoriCompanionBanner
          badge="Kori · ASSESS"
          step={3}
          message={t(
            "Jawab setiap pernyataan sesuai kebiasaan aslimu supaya Kori bisa membaca kecenderungan minat RIASEC-mu secara akurat.",
            "Answer each item honestly based on your habits so Kori can map your RIASEC profile accurately."
          )}
        />

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#93C5FD]" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                {t("Pilih Kategori & Instrumen Asesmen", "Select Assessment Category")} ({filteredAssessments.length})
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-[#EFF6FF] border-[#EFF6FF] text-[#09111F]"
                      : "bg-white/6 border-white/14 text-white/75 hover:border-white/35 hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <KoriLoadingView
              compact
              title={t("Kori sedang memuat instrumen asesmen…", "Kori is loading assessment instruments…")}
              subtitle={t("Menyiapkan butir soal terstandar.", "Preparing standardized questions.")}
            />
          ) : filteredAssessments.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/18 p-10 text-center text-xs text-white/60">
              {t("Tidak ada instrumen aktif pada kategori ini.", "No active instruments in this category.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssessments.map((a, idx) => (
                <div
                  key={a.id}
                  className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-7 hover:border-[#93C5FD]/50 transition-colors flex flex-col justify-between space-y-6 group shadow-xl"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#93C5FD] transition-colors">
                        INSTRUMENT // {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-white/10 border border-white/12 px-2.5 py-0.5 text-[10px] font-bold text-white/85">
                        {a.assessmentType}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold tracking-tight text-white leading-tight">
                      {a.title}
                    </h2>

                    <p className="text-xs text-white/70 leading-relaxed">
                      {a.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-white/55 pt-1">
                      <span className="flex items-center gap-1.5 font-bold text-white font-sans">
                        <BookOpen className="h-3.5 w-3.5 text-[#93C5FD]" />
                        {a.questionCount} {t("Pertanyaan", "Questions")}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1.5 font-bold text-white/80 font-sans">
                        <Clock className="h-3.5 w-3.5 text-white/55" />
                        ~{Math.max(5, Math.round(a.questionCount * 0.5))} {t("Menit", "Min")}
                      </span>
                      <span>·</span>
                      <span className="text-[11px] text-white/60 font-sans">
                        Min: {a.minEducationLevel}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <Link
                      href={`/assessments/${a.slug}`}
                      className="inline-flex items-center justify-center gap-2 w-full rounded-full bg-[#EFF6FF] py-3 text-xs font-semibold text-[#09111F] hover:bg-white active:scale-95 transition-colors cursor-pointer"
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
        <section id="history" className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#93C5FD]" />
              <div>
                <h2 className="text-lg font-bold text-white">
                  {t("Riwayat Asesmen Saya", "Assessment History")}
                </h2>
                <p className="text-xs text-white/60">
                  {t("Daftar percobaan asesmen yang telah selesai dan terhubung ke profil MAP Anda.", "Completed assessment records linked to your MAP profile.")}
                </p>
              </div>
            </div>
            {isAuthenticated && (
              <span className="text-xs font-mono font-bold text-white/60">
                {history.length} {t("HASIL TERSIMPAN", "SAVED RESULTS")}
              </span>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="rounded-2xl border border-dashed border-white/18 p-6 text-center space-y-3">
              <p className="text-xs text-white/70">
                {t(
                  "Masuk ke akun Anda untuk menyimpan progres jawaban, melihat riwayat hasil asesmen, dan menyinkronkannya ke modul MAP.",
                  "Sign in to persist assessment progress, view past results, and sync outcomes with MAP."
                )}
              </p>
              <Link
                href="/login?next=/assessments"
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2.5 text-xs font-semibold text-[#09111F] transition-colors"
              >
                <span>{t("Masuk untuk Akses Riwayat", "Login to View History")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/18 p-6 text-center text-xs text-white/60">
              <Award className="h-6 w-6 text-white/35 mx-auto mb-2" />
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
                  className="rounded-2xl border border-white/12 bg-white/6 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> {item.assessmentType}
                      </span>
                      <span className="text-[11px] font-mono text-white/55">
                        {new Date(item.completedAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">
                      {item.assessmentTitle}
                    </h3>
                    <p className="text-xs font-semibold text-[#93C5FD]">{item.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <span className="text-white/65">
                      Dimensi Utama: <strong className="text-[#FDE68A]">{item.primaryDimension}</strong>
                    </span>
                    <Link
                      href={`/assessment-results/${item.attemptId}`}
                      className="inline-flex items-center gap-1 font-bold text-[#93C5FD] hover:text-white hover:underline"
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
