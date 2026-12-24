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

  return (
    <div className="min-h-screen text-[#172033] font-sans pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9 space-y-8">
        {/* Centered Header + 5-Step Progress Indicator (Frame 12) */}
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#172554]">
            {t("Assessment RIASEC", "RIASEC Assessment")}
          </h1>
          <p className="text-sm text-[#64748B]">
            {t(
              "Temukan tipe kepribadian dan kecenderungan kariermu. Hasil terhubung langsung ke Peta Eksplorasi.",
              "Discover your Holland personality type and career inclinations connected to Career Map."
            )}
          </p>

          {/* 5-Step Horizontal Stepper matching Frame 12 */}
          <div className="pt-2 flex items-center justify-center gap-0 max-w-md mx-auto">
            {[1, 2, 3, 4, 5].map((num, idx) => {
              const completed = history.length > idx;
              const active = idx === Math.min(history.length, 4);
              return (
                <div key={num} className="flex items-center flex-1 last:flex-none">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#2563EB] text-white shadow-xs ring-4 ring-[#DBEAFE]"
                        : completed
                          ? "bg-[#0D9488] text-white"
                          : "bg-white border border-[#DCE7F7] text-[#64748B]"
                    }`}
                  >
                    {num}
                  </div>
                  {idx < 4 && (
                    <div
                      className={`h-0.5 flex-1 mx-1.5 rounded-full ${
                        completed ? "bg-[#0D9488]" : "bg-[#DCE7F7]"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </header>

        {/* Central Elevated RIASEC Highlight Card (Frame 12) */}
        <section className="kutub-card p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
          <div className="rounded-2xl bg-[#F4F8FF] border border-[#DCE7F7] p-4 sm:p-5 flex items-center justify-center">
            <IllustrationRiasecExploration className="w-full max-w-md h-52 sm:h-60" />
          </div>

          <div className="text-center space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#172554]">
              {t(
                "Pilih aktivitas yang paling menggambarkan dirimu",
                "Select activities that best represent you"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-lg mx-auto">
              {t(
                `${assessments.length} instrumen aktif · ${totalQuestions} butir pertanyaan terstandar Holland RIASEC & kesiapan kompetensi.`,
                `${assessments.length} active instruments · ${totalQuestions} standardized Holland RIASEC & readiness questions.`
              )}
            </p>
            <div className="pt-1">
              <Link
                href={primaryAssessment ? `/assessments/${primaryAssessment.slug}` : "#instruments"}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-7 py-3 text-sm font-semibold text-white shadow-xs transition-colors"
              >
                <span>{t("Lanjutkan", "Continue")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 6 Holland Dimensions Reference Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-4 border-t border-[#EDF3FC]">
            {riasecDimensions.map((dim) => (
              <div
                key={dim.code}
                className="flex items-center gap-2 rounded-xl bg-[#F4F8FF] border border-[#DCE7F7] p-2"
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${dim.badge}`}
                >
                  {dim.code}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#172554] truncate">{dim.name}</p>
                  <p className="text-[10px] text-[#64748B] truncate">{dim.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {error && (
          <div role="alert" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs font-medium text-[#DC2626]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Assessment Categories & Grid */}
        <div id="instruments" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE7F7] pb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#2563EB]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#172554]">
                {t("Pilih Instrumen Asesmen", "Select Assessment Instrument")} ({filteredAssessments.length})
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-[#2563EB] border-[#2563EB] text-white"
                      : "bg-white border-[#DCE7F7] text-[#475569] hover:border-[#2563EB] hover:text-[#172554]"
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
            <div className="kutub-card border-dashed p-10 text-center text-xs text-[#64748B]">
              {t("Tidak ada instrumen aktif pada kategori ini.", "No active instruments in this category.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssessments.map((a, idx) => (
                <div
                  key={a.id}
                  className="kutub-card p-6 hover:border-[#2563EB] transition-colors flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">
                        INSTRUMEN {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                        {a.assessmentType}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold tracking-tight text-[#172554] leading-snug">
                      {a.title}
                    </h2>

                    <p className="text-xs text-[#64748B] leading-relaxed">
                      {a.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] pt-1">
                      <span className="flex items-center gap-1.5 font-semibold text-[#172554]">
                        <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
                        {a.questionCount} {t("Pertanyaan", "Questions")}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-[#64748B]" />
                        ~{Math.max(5, Math.round(a.questionCount * 0.5))} {t("Menit", "Min")}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EDF3FC]">
                    <Link
                      href={`/assessments/${a.slug}`}
                      className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-[#2563EB] py-3 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                    >
                      <span>{t("Mulai Kerjakan", "Start Assessment")}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assessment History */}
        <section id="history" className="kutub-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#2563EB]" />
              <div>
                <h2 className="text-lg font-bold text-[#172033]">
                  {t("Riwayat Asesmen Saya", "Assessment History")}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {t("Daftar asesmen yang telah selesai dan terhubung ke profil MAP Anda.", "Completed assessment records linked to your MAP profile.")}
                </p>
              </div>
            </div>
            {isAuthenticated && (
              <span className="text-xs font-mono font-bold text-[#2563EB]">
                {history.length} {t("HASIL TERSIMPAN", "SAVED RESULTS")}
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
    </div>
  );
}