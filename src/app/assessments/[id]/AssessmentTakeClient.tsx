"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Save,
  Eye,
  Pencil,
  Lock,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface QuestionOption {
  label: string;
  value: string;
  score: number;
}

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  dimension: string;
  orderNum: number;
  options: QuestionOption[];
}

interface AssessmentData {
  id: string;
  title: string;
  assessmentType: string;
  instruction: string;
  questionCount: number;
}

const QUESTIONS_PER_PAGE = 6;

export default function AssessmentTakeClient({ id }: { id: string }) {
  const router = useRouter();
  const { t } = useLanguage();
  const assessmentId = id;

  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [authenticated, setAuthenticated] = useState<boolean>(true);
  const [draftAttemptId, setDraftAttemptId] = useState<string | undefined>(undefined);
  const [answers, setAnswers] = useState<Record<string, { value: string; score: number }>>({});

  const [currentPage, setCurrentPage] = useState(0);
  const [reviewMode, setReviewMode] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const res = await fetch(`/api/assessments/${assessmentId}`);
        if (res.ok) {
          const data = await res.json();
          setAssessment(data.assessment);
          setQuestions(data.questions || []);
          setAuthenticated(Boolean(data.authenticated));
          if (data.draft?.attemptId) {
            setDraftAttemptId(data.draft.attemptId);
            setAnswers(data.draft.answers || {});
          }
        } else {
          setErrorMsg("Gagal memuat pertanyaan asesmen.");
        }
      } catch (err) {
        console.error("Error loading assessment:", err);
        setErrorMsg("Terjadi kesalahan koneksi.");
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [assessmentId]);

  function handleSelectOption(questionId: string, value: string, score: number) {
    setErrorMsg(null);
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { value, score },
    }));
  }

  async function persistDraft(quiet = false): Promise<void> {
    if (!authenticated) return;
    const payloadAnswers = Object.entries(answers).map(([qId, ans]) => ({
      questionId: qId,
      selectedValue: ans.value,
    }));
    if (payloadAnswers.length === 0) return;

    if (!quiet) setSavingDraft(true);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payloadAnswers }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.attemptId) setDraftAttemptId(data.attemptId);
        if (!quiet) {
          setDraftNotice(t("Draf jawaban tersimpan di server.", "Draft answers saved to server."));
          setTimeout(() => setDraftNotice(null), 2500);
        }
      }
    } catch {
      // keep silent in background save
    } finally {
      if (!quiet) setSavingDraft(false);
    }
  }

  async function handleGoToPage(nextPage: number) {
    await persistDraft(true);
    setReviewMode(false);
    setCurrentPage(nextPage);
  }

  async function handleEnterReview() {
    const unanswered = questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      setErrorMsg(
        t(
          `Masih ada ${unanswered.length} pertanyaan yang belum dijawab (contoh: No. ${unanswered[0].orderNum}). Harap lengkapi semua soal terlebih dahulu.`,
          `${unanswered.length} questions remain unanswered (e.g. #${unanswered[0].orderNum}). Please complete all questions before reviewing.`
        )
      );
      return;
    }
    await persistDraft(true);
    setErrorMsg(null);
    setReviewMode(true);
  }

  async function handleSubmit() {
    if (questions.length === 0 || submitting) return;

    if (!authenticated) {
      router.push(`/login?next=/assessments/${assessmentId}`);
      return;
    }

    const unansweredCount = questions.filter((q) => !answers[q.id]).length;
    if (unansweredCount > 0) {
      setErrorMsg(
        `Masih ada ${unansweredCount} pertanyaan yang belum dijawab. Harap lengkapi semua nomor.`
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const payloadAnswers = Object.entries(answers).map(([qId, ans]) => ({
        questionId: qId,
        selectedValue: ans.value,
      }));

      const res = await fetch(`/api/assessments/${assessmentId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: draftAttemptId,
          answers: payloadAnswers,
        }),
      });

      const data = await res.json();
      if (res.status === 401) {
        router.push(`/login?next=/assessments/${assessmentId}`);
        return;
      }

      if (res.ok && data.success && data.attemptId) {
        router.push(`/assessment-results/${data.attemptId}`);
      } else {
        setErrorMsg(data.error || "Gagal menyimpan jawaban.");
        setSubmitting(false);
      }
    } catch (err) {
      console.error("Submission error:", err);
      setErrorMsg("Terjadi kegagalan jaringan saat mengirim hasil.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-white/65">
          Menyiapkan instrumen asesmen...
        </p>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(questions.length / QUESTIONS_PER_PAGE));
  const pageStart = currentPage * QUESTIONS_PER_PAGE;
  const visibleQuestions = questions.slice(pageStart, pageStart + QUESTIONS_PER_PAGE);

  const answeredCount = Object.keys(answers).length;
  const progressPercent =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 pb-24 lg:pb-12 space-y-6 text-white">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <Link
          href="/assessments"
          className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Katalog Asesmen
        </Link>
        <span className="text-xs font-bold text-[#FDE68A]">
          Progres: {answeredCount} dari {questions.length} Soal ({progressPercent}%)
        </span>
      </div>

      {/* Authentication Notice for Guests */}
      {!authenticated && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/15 p-4 text-xs text-amber-200">
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
            <span>
              {t(
                "Anda sedang melihat mode pratinjau tamu. Untuk menyimpan jawaban dan memproses hasil asesmen ke profil Anda, silakan masuk terlebih dahulu.",
                "You are viewing guest preview. Please sign in to save answers and record assessment results to your profile."
              )}
            </span>
          </div>
          <Link
            href={`/login?next=/assessments/${assessmentId}`}
            className="shrink-0 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 font-semibold text-[#09111F] text-center transition-colors"
          >
            {t("Masuk Akun", "Login")}
          </Link>
        </div>
      )}

      {/* Title & Instructions */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#0640E5]/30 text-[#DBEAFE] border border-[#93C5FD]/30">
            {assessment?.assessmentType || "ASSESSMENT"}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {assessment?.title || "Instrumen Asesmen"}
        </h1>
        <div className="flex items-start gap-3 rounded-2xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-4 text-xs font-medium text-white/80">
          <HelpCircle className="h-4 w-4 shrink-0 text-[#93C5FD] mt-0.5" />
          <div>
            <span className="font-bold text-white">Petunjuk Pengisian: </span>
            {assessment?.instruction}
          </div>
        </div>
      </div>

      {/* Sticky Progress Bar + Question Navigator Pills */}
      <div className="sticky top-16 z-20 bg-[#0B1426]/95 backdrop-blur-xl p-3.5 rounded-2xl border border-white/14 shadow-lg space-y-2.5">
        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#5B83F6] transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {questions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]);
            const targetPage = Math.floor(idx / QUESTIONS_PER_PAGE);
            const isCurrentSlice = !reviewMode && targetPage === currentPage;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleGoToPage(targetPage)}
                className={`h-6 w-6 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                  isAnswered
                    ? "bg-emerald-500/80 text-[#09111F]"
                    : isCurrentSlice
                    ? "bg-[#EFF6FF] text-[#09111F]"
                    : "bg-white/8 text-white/70 hover:bg-white/18"
                }`}
                title={`Soal ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleEnterReview}
            className={`ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              reviewMode
                ? "bg-[#EFF6FF] text-[#09111F]"
                : "bg-white/10 text-white hover:bg-white/18"
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>{t("Tinjau Jawaban", "Review")}</span>
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-400/35 bg-red-500/15 p-4 text-xs font-medium text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
          <span>{errorMsg}</span>
        </div>
      )}

      {draftNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
          <span>{draftNotice}</span>
        </div>
      )}

      {/* Questionnaire Mode vs Review Mode */}
      {!reviewMode ? (
        <div className="space-y-5">
          {visibleQuestions.map((q) => {
            const selected = answers[q.id]?.value;
            return (
              <div
                key={q.id}
                className={`rounded-3xl border p-6 sm:p-7 transition-colors bg-[#0F1B33]/85 backdrop-blur-xl ${
                  selected
                    ? "border-[#93C5FD]/45 shadow-lg"
                    : "border-white/14 shadow-md"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black transition-colors ${
                      selected
                        ? "bg-[#EFF6FF] text-[#09111F]"
                        : "bg-white/10 text-white/80"
                    }`}
                  >
                    {q.orderNum}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white leading-relaxed">
                      {q.questionText}
                    </p>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-2.5">
                      {q.options.map((opt) => {
                        const isSelected = selected === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectOption(q.id, opt.value, opt.score)}
                            className={`flex flex-row sm:flex-col items-center justify-between sm:justify-center rounded-2xl px-4 py-2.5 sm:p-3 text-left sm:text-center text-xs font-medium border transition-colors cursor-pointer ${
                              isSelected
                                ? "border-[#93C5FD] bg-[#0640E5] text-white font-bold shadow-md"
                                : "border-white/14 bg-white/5 text-white/75 hover:border-white/35 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            <span className="text-sm sm:text-base font-black sm:mb-0.5">
                              {opt.score}
                            </span>
                            <span className="text-[11px] sm:text-[10px] leading-tight sm:line-clamp-1">
                              {opt.label.split("-")[1]?.trim() || opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Review Answers Screen before Submit */
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-5">
          <div className="border-b border-white/10 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">
                {t("Tinjau Jawaban Sebelum Pengolahan Hasil", "Review Your Answers Before Submitting")}
              </h2>
              <p className="text-xs text-white/60 mt-0.5">
                {t("Pastikan seluruh pilihan sesuai sebelum sistem menghitung profil asesmen Anda.", "Confirm your selections before submitting for scoring.")}
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-300">
              {answeredCount}/{questions.length} TERJAWAB
            </span>
          </div>

          <div className="divide-y divide-white/10">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const matchedOpt = q.options.find((o) => o.value === ans?.value);
              return (
                <div key={q.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-white">
                      {q.orderNum}. {q.questionText}
                    </span>
                    <div className="text-white/60">
                      Jawaban:{" "}
                      <strong className="text-[#93C5FD]">
                        {matchedOpt ? matchedOpt.label : ans?.value || "-"}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGoToPage(Math.floor(idx / QUESTIONS_PER_PAGE))}
                    className="inline-flex items-center gap-1 self-start sm:self-center text-xs font-bold text-[#93C5FD] hover:text-white cursor-pointer shrink-0"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Navigation & Submit Controls */}
      <div className="pt-6 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {!reviewMode && currentPage > 0 && (
            <button
              type="button"
              onClick={() => handleGoToPage(currentPage - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> {t("Sebelumnya", "Previous")}
            </button>
          )}
          {reviewMode && (
            <button
              type="button"
              onClick={() => setReviewMode(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> {t("Kembali ke Kuesioner", "Back to Questions")}
            </button>
          )}
          {authenticated && (
            <button
              type="button"
              onClick={() => persistDraft(false)}
              disabled={savingDraft}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer transition-colors"
            >
              <Save className="h-3.5 w-3.5 text-[#93C5FD]" />
              <span>{savingDraft ? t("Menyimpan...", "Saving...") : t("Simpan Progres", "Save Draft")}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!reviewMode && currentPage < totalPages - 1 ? (
            <button
              type="button"
              onClick={() => handleGoToPage(currentPage + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-3 text-xs font-semibold text-[#09111F] cursor-pointer transition-colors"
            >
              <span>{t("Halaman Berikutnya", "Next Page")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : !reviewMode ? (
            <button
              type="button"
              onClick={handleEnterReview}
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-7 py-3 text-xs font-semibold text-[#09111F] cursor-pointer transition-colors"
            >
              <Eye className="h-4 w-4" />
              <span>{t("Tinjau Jawaban", "Review Answers")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || answeredCount < questions.length}
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-8 py-3 text-xs font-semibold text-[#09111F] hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>
                {submitting
                  ? t("Menghitung Skor...", "Scoring Answers...")
                  : t("Kirim Jawaban & Lihat Laporan", "Submit & View Report")}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
