"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Scale,
  Check,
  Target,
  Bookmark,
  BookmarkCheck,
  GraduationCap,
  TrendingUp,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

export interface CompareOccupationEntry {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  hollandCode: string;
  educationPaths: string;
  salaryRange?: string | null;
  outlook: string;
  onetCode?: string | null;
  kbjiCode?: string | null;
  growthRate?: string | null;
  industrySector?: string | null;
  competencies: Array<{
    id: string;
    name: string;
    expectedLevel: string;
    importance: string;
  }>;
  skillGap?: {
    completionPercentage: number;
    acquiredSkills: Array<{ name: string; tier: string }>;
    gapSkills: Array<{ name: string; expectedLevel: string; importance: string }>;
  } | null;
  matchScore?: number | null;
  breakdown?: {
    riasecSimilarity: number;
    skillCoverage: number;
    academicAlignment: number;
    experienceAlignment: number;
  } | null;
}

interface CareerCompareModalProps {
  open: boolean;
  slugs: string[];
  matchHints: Record<
    string,
    {
      matchScore: number;
      breakdown?: CompareOccupationEntry["breakdown"];
    }
  >;
  savedIds: Set<string>;
  targetCareerId: string | null;
  isEn: boolean;
  onClose: () => void;
  onRemoveSlug: (slug: string) => void;
  onToggleSave: (occupationId: string) => void;
  onSetTarget: (occupationId: string) => void;
}

export default function CareerCompareModal({
  open,
  slugs,
  matchHints,
  savedIds,
  targetCareerId,
  isEn,
  onClose,
  onRemoveSlug,
  onToggleSave,
  onSetTarget,
}: CareerCompareModalProps) {
  const [entries, setEntries] = useState<CompareOccupationEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || slugs.length === 0) return;

    let cancelled = false;

    async function fetchDetails() {
      setLoading(true);
      try {
        const results = await Promise.all(
          slugs.map(async (slug) => {
            const res = await fetch(`/api/careers/${encodeURIComponent(slug)}`);
            if (!res.ok) return null;
            const json = await res.json();
            const occ = json.occupation;
            if (!occ) return null;

            let skillGap: CompareOccupationEntry["skillGap"] = null;
            const gapRes = await fetch(
              `/api/careers/skill-gap?occupationId=${encodeURIComponent(occ.id)}`
            );
            if (gapRes.ok) {
              const gapJson = await gapRes.json();
              skillGap = gapJson.analysis ?? null;
            }

            const hint = matchHints[occ.id];
            return {
              ...occ,
              skillGap,
              matchScore: hint?.matchScore ?? null,
              breakdown: hint?.breakdown ?? null,
            } as CompareOccupationEntry;
          })
        );

        if (!cancelled) {
          setEntries(results.filter((x): x is CompareOccupationEntry => x !== null));
        }
      } catch (err) {
        console.error("Failed to compare careers:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchDetails();
    return () => {
      cancelled = true;
    };
  }, [open, slugs, matchHints]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-[24px] border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-2xl dark:border-stone-800 dark:bg-stone-950 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4 dark:border-stone-800">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#1D4ED8]">
              <Scale className="h-3.5 w-3.5" />
              {isEn ? "SIDE-BY-SIDE CAREER COMPARISON" : "PERBANDINGAN JALUR KARIER"}
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white">
              {isEn
                ? `Comparing ${entries.length} Career Options`
                : `Membandingkan ${entries.length} Opsi Profesi`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-200 p-2 text-stone-500 hover:border-stone-950 hover:text-stone-950 dark:border-stone-800 dark:text-[#475569] cursor-pointer"
            aria-label="Close comparison"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#1D4ED8] mx-auto" />
            <p className="text-xs font-semibold text-stone-500">
              {isEn
                ? "Loading competencies, study pathways & skill gap metrics..."
                : "Memuat matriks kompetensi, jalur studi & kesenjangan skill..."}
            </p>
          </div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <AlertCircle className="h-6 w-6 text-[#475569] mx-auto" />
            <p className="text-xs text-stone-500">
              {isEn
                ? "Select 2 to 3 careers to compare side-by-side."
                : "Pilih 2 hingga 3 profesi untuk dibandingkan."}
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 ${
              entries.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
            }`}
          >
            {entries.map((item) => {
              const isSaved = savedIds.has(item.id);
              const isTarget = targetCareerId === item.id;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-stone-200 bg-stone-50/50 p-5 dark:border-stone-800 dark:bg-stone-900 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                          {item.category}
                        </span>
                        <h3 className="text-lg font-black text-stone-950 dark:text-white leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSlug(item.slug)}
                        className="text-[#475569] hover:text-red-600 p-1 cursor-pointer"
                        title={isEn ? "Remove from comparison" : "Hapus dari perbandingan"}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Score & Metadata Strip */}
                    <div className="rounded-xl bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-stone-500">
                          {isEn ? "Fit Score" : "Skor Kecocokan"}
                        </span>
                        <span className="font-black text-[#1D4ED8]">
                          {item.matchScore !== null && item.matchScore !== undefined
                            ? `${item.matchScore}%`
                            : isEn ? "Catalog View" : "Login untuk Skor"}
                        </span>
                      </div>

                      {item.breakdown && (
                        <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px] text-stone-600 dark:text-[#475569] border-t border-stone-100 dark:border-stone-800">
                          <span>RIASEC (40%): <strong>{item.breakdown.riasecSimilarity}%</strong></span>
                          <span>Skill (30%): <strong>{item.breakdown.skillCoverage}%</strong></span>
                          <span>Akademik (20%): <strong>{item.breakdown.academicAlignment}%</strong></span>
                          <span>Pengalaman (10%): <strong>{item.breakdown.experienceAlignment}%</strong></span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-stone-100 dark:border-stone-800">
                        <span className="text-stone-500">Holland Code</span>
                        <span className="font-mono font-bold text-stone-900 dark:text-white">
                          {item.hollandCode}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-500">Outlook</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" /> {item.outlook}
                        </span>
                      </div>
                      {item.salaryRange && (
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="text-stone-500 shrink-0">
                            {isEn ? "Salary Est." : "Kisaran Gaji"}
                          </span>
                          <span className="font-semibold text-stone-900 dark:text-white text-right">
                            {item.salaryRange}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Study Pathway */}
                    <div className="space-y-1">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-stone-800 dark:text-stone-200">
                        <GraduationCap className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {isEn ? "Relevant Study Pathways" : "Jalur Pendidikan Relevan"}
                      </p>
                      <p className="text-[11px] text-stone-600 dark:text-[#475569] leading-relaxed">
                        {item.educationPaths}
                      </p>
                    </div>

                    {/* Skill Readiness & Core Competencies */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-stone-800 dark:text-stone-200">
                          {isEn ? "Required Competencies" : "Kompetensi Prasyarat"} ({item.competencies.length})
                        </span>
                        {item.skillGap && (
                          <span className="font-bold text-emerald-700 dark:text-emerald-300">
                            {item.skillGap.completionPercentage}% Ready
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {item.competencies.slice(0, 6).map((c) => {
                          const mastered = item.skillGap?.acquiredSkills.some((a) => a.name === c.name);
                          return (
                            <span
                              key={c.id}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                                mastered
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                                  : "border-stone-200 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300"
                              }`}
                            >
                              {mastered ? "✓ " : ""}
                              {c.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="space-y-2 pt-3 border-t border-stone-200 dark:border-stone-800">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSetTarget(item.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                          isTarget
                            ? "bg-emerald-600 text-white"
                            : "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                        }`}
                      >
                        {isTarget ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> {isEn ? "Active Target" : "Target Aktif"}
                          </>
                        ) : (
                          <>
                            <Target className="h-3.5 w-3.5" /> {isEn ? "Set Target" : "Jadikan Target"}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id)}
                        className={`inline-flex items-center justify-center rounded-full border p-2 text-xs transition-colors cursor-pointer ${
                          isSaved
                            ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                            : "border-stone-200 bg-white text-stone-700 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                        }`}
                        title={isSaved ? (isEn ? "Saved" : "Tersimpan") : isEn ? "Save pathway" : "Simpan jalur"}
                      >
                        {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    <Link
                      href={`/career-map/${item.slug}`}
                      onClick={onClose}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-bold text-stone-800 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                    >
                      {isEn ? "Open Full Profile & Pathways" : "Buka Detail & Jalur Studi"}{" "}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
