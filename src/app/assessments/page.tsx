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
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
        {/* Header Hero */}
        <div className="rounded-3xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F8FAFC] p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DBEAFE] px-3 py-1 text-xs font-bold text-[#2563EB]">
                <span>01 ASSESS · {assessments.length} {t("Instrumen", "Instruments")} · {totalQuestions} {t("Soal", "Items")}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#172554]">
                {t("Asesmen Minat RIASEC & Potensi", "RIASEC Interest & Readiness Assessment")}
              </h1>

              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-xl">
                {t(
                  "Temukan tipe kepribadian karier Holland RIASEC, kesiapan kompetensi, dan nilai kerjamu. Hasil asesmen langsung terhubung ke rekomendasi profesi di Peta Eksplorasi.",
                  "Discover your Holland RIASEC trait code, baseline skills, and work values. Results connect automatically to career recommendations."
                )}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {riasecDimensions.map((dim) => (
                  <div
                    key={dim.code}
                    className="flex items-center gap-2.5 rounded-xl bg-white border border-[#E2E8F0] p-2.5 shadow-2xs"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${dim.badge}`}
                    >
                      {dim.code}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172033] truncate">{dim.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{dim.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <IllustrationRiasecExploration className="w-full h-56 rounded-2xl border border-[#DBEAFE] bg-white p-2 shadow-2xs" />
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs font-medium text-[#DC2626]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <KoriCompanionBanner
          badge="Kori · ASSESS"
          step={3}
          message={t(
            "Jawab setiap pernyataan sesuai kebiasaan aslimu supaya Kori bisa membaca kecenderungan minat RIASEC-mu secara akurat.",
            "Answer each item honestly based on your habits so Kori can map your RIASEC profile accurately."
          )}
        />

        {/* Assessment Categories & Grid */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#2563EB]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">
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
                      : "bg-white border-[#E2E8F0] text-[#475569] hover:border-[#2563EB] hover:text-[#172033]"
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
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center text-xs text-[#64748B]">
              {t("Tidak ada instrumen aktif pada kategori ini.", "No active instruments in this category.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssessments.map((a, idx) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 hover:border-[#2563EB] transition-colors flex flex-col justify-between space-y-5 shadow-2xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">
                        INSTRUMENT // {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                        {a.assessmentType}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold tracking-tight text-[#172033] leading-snug">
                      {a.title}
                    </h2>

                    <p className="text-xs text-[#64748B] leading-relaxed">
                      {a.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] pt-1">
                      <span className="flex items-center gap-1.5 font-semibold text-[#172033]">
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

                  <div className="pt-4 border-t border-[#F1F5F9]">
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
        <section id="history" className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs space-y-5">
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