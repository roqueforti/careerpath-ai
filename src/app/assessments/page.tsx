"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Filter,
  History,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KoriLoadingView } from "@/components/KoriMascot";
import { IllustrationRiasecExploration } from "@/components/ui/KutubIllustrations";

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
    { code: "R", name: "Realistic", label: "Praktis & Fisik", badge: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]" },
    { code: "I", name: "Investigative", label: "Analitis & Riset", badge: "bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]" },
    { code: "A", name: "Artistic", label: "Kreatif & Ekspresif", badge: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]" },
    { code: "S", name: "Social", label: "Edukasi & Relasi", badge: "bg-[#CCFBF1] text-[#0D9488] border-[#99F6E4]" },
    { code: "E", name: "Enterprising", label: "Kepemimpinan & Bisnis", badge: "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]" },
    { code: "C", name: "Conventional", label: "Struktur & Data", badge: "bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]" },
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

  const primaryAssessment = assessments[0];
  const latestResult = history[0] || null;

  return (
    <div className="min-h-screen text-[#172033] font-sans pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-5">
        {/* Compact Header + 5-Step Progress Indicator */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172554]">
              {t("Asesmen Minat RIASEC & Potensi", "RIASEC Interest & Readiness Assessment")}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl">
              {t(
                `${assessments.length} instrumen aktif (${totalQuestions} butir soal) terhubung langsung ke pencocokan karier Peta Eksplorasi.`,
                `${assessments.length} active instruments (${totalQuestions} questions) linked directly to Career Map recommendations.`
              )}
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white border border-[#DCE7F7] rounded-2xl px-4 py-2.5 shadow-2xs shrink-0">
            <span className="text-xs font-bold text-[#172554]">Progres:</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((num, idx) => {
                const completed = history.length > idx;
                const active = idx === Math.min(history.length, 4);
                return (
                  <div
                    key={num}
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      active
                        ? "bg-[#2563EB] text-white"
                        : completed
                          ? "bg-[#0D9488] text-white"
                          : "bg-[#F4F8FF] border border-[#DCE7F7] text-[#64748B]"
                    }`}
                  >
                    {num}
                  </div>
                );
              })}
            </div>
            <Link
              href={primaryAssessment ? `/assessments/${primaryAssessment.slug}` : "#instruments"}
              className="ml-2 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <span>{t("Lanjutkan", "Continue")}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {error && (
          <div role="alert" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs font-medium text-[#DC2626]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Asymmetric 12-Col Assessment Workspace Above the Fold */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT (7 cols): Assessment Instruments & History */}
          <div id="instruments" className="lg:col-span-7 space-y-5">
            <div className="kutub-card p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EDF3FC] pb-3.5">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-base font-bold text-[#172554]">
                    {t("Instrumen Asesmen Aktif", "Active Assessment Instruments")} ({filteredAssessments.length})
                  </h2>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedCategory === cat.id
                          ? "bg-[#2563EB] border-[#2563EB] text-white"
                          : "bg-[#F4F8FF] border-[#DCE7F7] text-[#475569] hover:border-[#2563EB] hover:text-[#172554]"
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
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F8FF] p-8 text-center text-xs text-[#64748B]">
                  {t("Tidak ada instrumen aktif pada kategori ini.", "No active instruments in this category.")}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredAssessments.map((a, idx) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-[#DCE7F7] bg-[#F4F8FF] hover:bg-white hover:border-[#2563EB] transition-colors p-4 flex flex-col justify-between space-y-3.5"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#2563EB]">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="rounded-full bg-white border border-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-bold text-[#1E40AF]">
                            {a.assessmentType}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#172554] leading-snug">
                          {a.title}
                        </h3>

                        <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                          {a.description}
                        </p>

                        <div className="flex items-center gap-3 text-xs text-[#475569] font-medium pt-1">
                          <span className="flex items-center gap-1 font-semibold text-[#172554]">
                            <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
                            {a.questionCount} {t("Soal", "Questions")}
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#64748B]" />
                            ~{Math.max(5, Math.round(a.questionCount * 0.5))} {t("Menit", "Min")}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/assessments/${a.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-[#2563EB] py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
                      >
                        <span>{t("Mulai Kerjakan", "Start Assessment")}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assessment History Section */}
            <section id="history" className="kutub-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#EDF3FC] pb-3">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-base font-bold text-[#172554]">
                    {t("Riwayat Asesmen Saya", "Assessment History")}
                  </h2>
                </div>
                {isAuthenticated && (
                  <span className="text-xs font-mono font-bold text-[#2563EB]">
                    {history.length} {t("HASIL", "SAVED")}
                  </span>
                )}
              </div>

          {!isAuthenticated ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center space-y-3">
              <p className="text-xs text-[#64748B]">
                {t(
                  "Masuk ke akun Anda untuk menyimpan progres jawaban dan melihat riwayat hasil asesmen.",
                  "Sign in to persist assessment progress and view past results."
                )}
              </p>
              <Link
                href="/login?next=/assessments"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <span>{t("Masuk untuk Akses Riwayat", "Login to View History")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-xs text-[#64748B]">
              <Award className="h-6 w-6 text-[#94A3B8] mx-auto mb-2" />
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
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#CCFBF1] text-[#0D9488] inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> {item.assessmentType}
                      </span>
                      <span className="text-[11px] font-mono text-[#64748B]">
                        {new Date(item.completedAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#172033]">
                      {item.assessmentTitle}
                    </h3>
                    <p className="text-xs font-semibold text-[#2563EB]">{item.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
                    <span className="text-[#64748B]">
                      Dimensi Utama: <strong className="text-[#172033]">{item.primaryDimension}</strong>
                    </span>
                    <Link
                      href={`/assessment-results/${item.attemptId}`}
                      className="inline-flex items-center gap-1 font-bold text-[#2563EB] hover:underline"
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

          {/* RIGHT (5 cols): Personality Visualization + Interpretation + Related Careers */}
          <aside className="lg:col-span-5 space-y-5">
            <section className="kutub-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#EDF3FC] pb-3">
                <h2 className="text-base font-bold text-[#172554]">
                  {t("Visualisasi 6 Dimensi Holland RIASEC", "Holland RIASEC Trait Model")}
                </h2>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                  O*NET · 40% Fit
                </span>
              </div>

              <div className="rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-3 flex items-center justify-center">
                <IllustrationRiasecExploration className="w-full max-w-[280px] h-40" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {riasecDimensions.map((dim) => (
                  <div
                    key={dim.code}
                    className="flex items-center gap-2 rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-2.5"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${dim.badge}`}
                    >
                      {dim.code}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172554] truncate">{dim.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{dim.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="kutub-card p-5 space-y-3">
              <h2 className="text-base font-bold text-[#172554]">
                {latestResult
                  ? t(`Interpretasi Terkini: ${latestResult.primaryDimension}`, `Latest Trait: ${latestResult.primaryDimension}`)
                  : t("Keterkaitan ke Rekomendasi Karier", "Career Recommendation Connection")}
              </h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {latestResult
                  ? latestResult.summary
                  : t(
                      "Skor vektor RIASEC digunakan sebagai bobot utama (40%) dalam menghitung kecocokan kosinus dengan 12+ okupasi O*NET & KBJI pada Peta Eksplorasi.",
                      "Your RIASEC vector contributes 40% weight to deterministic cosine-similarity matching across O*NET & KBJI occupations."
                    )}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/career-map"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] hover:bg-[#DBEAFE] px-4 py-2 text-xs font-semibold text-[#1E40AF] transition-colors"
                >
                  <span>{t("Buka Peta Eksplorasi", "Open Career Map")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {latestResult && (
                  <Link
                    href={`/assessment-results/${latestResult.attemptId}`}
                    className="text-xs font-bold text-[#2563EB] hover:underline"
                  >
                    {t("Lihat Detail Hasil →", "View Full Report →")}
                  </Link>
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}