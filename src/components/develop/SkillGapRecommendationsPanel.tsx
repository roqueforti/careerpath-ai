"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ExternalLink,
  Plus,
  Clock,
  Target,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

export interface LearningResourceItem {
  id: string;
  competencyId: string;
  competencyName: string;
  title: string;
  resourceType: "COURSE" | "ARTICLE" | "PROJECT_LAB" | "CERTIFICATION" | "VIDEO";
  provider: string;
  url: string;
  estimatedHours: number;
  difficultyLevel: "BASIC" | "INTERMEDIATE" | "ADVANCED";
  description: string;
}

export interface DevelopmentRecommendation {
  competencyId: string;
  competencyName: string;
  expectedLevel: string;
  importance: string;
  gapReason: string;
  suggestedActivityTitle: string;
  suggestedSuccessIndicator: string;
  resources: LearningResourceItem[];
}

export interface GapAnalysisPayload {
  targetCareerId: string | null;
  targetCareerTitle: string | null;
  completionPercentage: number;
  acquiredSkills: Array<{ competencyId: string; name: string; tier: string }>;
  gapRecommendations: DevelopmentRecommendation[];
}

interface SkillGapRecommendationsPanelProps {
  gapAnalysis: GapAnalysisPayload | null;
  learningResources: LearningResourceItem[];
  hasActiveIdp: boolean;
  isEn: boolean;
  addingCompetencyId: string | null;
  onQuickAddRecommendation: (rec: DevelopmentRecommendation) => void;
}

export default function SkillGapRecommendationsPanel({
  gapAnalysis,
  learningResources,
  hasActiveIdp,
  isEn,
  addingCompetencyId,
  onQuickAddRecommendation,
}: SkillGapRecommendationsPanelProps) {
  const [resourceFilter, setResourceFilter] = useState<string>("ALL");

  const filteredResources =
    resourceFilter === "ALL"
      ? learningResources
      : learningResources.filter((r) => r.resourceType === resourceFilter);

  return (
    <div className="space-y-8">
      {/* 1. Skill Gap Report Card */}
      <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100 pb-4 dark:border-stone-800">
          <div className="space-y-1">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F7680]">
              {isEn ? "REAL-TIME COMPETENCY GAP REPORT" : "ANALISIS KESENJANGAN KOMPETENSI NYATA"}
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-[#0F7680]" />
              {gapAnalysis?.targetCareerTitle ||
                (isEn ? "No Target Career Selected in MAP" : "Belum Ada Target Karier dari MAP")}
            </h2>
          </div>

          {gapAnalysis?.targetCareerId ? (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="font-mono text-[10px] uppercase text-stone-400 block">
                  {isEn ? "PROVEN READINESS" : "KESIAPAN TERBUKTI"}
                </span>
                <span className="text-2xl font-black text-emerald-600">
                  {gapAnalysis.completionPercentage}%
                </span>
              </div>
              <Link
                href="/career-map"
                className="rounded-full border border-stone-200 px-4 py-2 text-xs font-bold text-stone-700 hover:border-stone-950 dark:border-stone-700 dark:text-stone-200"
              >
                {isEn ? "Change Target" : "Ubah Target"}
              </Link>
            </div>
          ) : (
            <Link
              href="/career-map"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F7680] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0A5A62]"
            >
              {isEn ? "Select Career Goal in MAP" : "Pilih Target Karier di MAP"}{" "}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {gapAnalysis?.targetCareerId && (
          <>
            {/* Acquired vs Remaining Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    {isEn ? "Verified / Evidence-Backed Skills" : "Kompetensi Terpenuhi"} (
                    {gapAnalysis.acquiredSkills.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {gapAnalysis.acquiredSkills.length > 0 ? (
                    gapAnalysis.acquiredSkills.map((s) => (
                      <span
                        key={s.competencyId}
                        className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-[11px] font-semibold text-stone-800 dark:text-stone-200"
                      >
                        ✓ {s.name}{" "}
                        <span className="text-[9px] font-mono text-emerald-600">({s.tier})</span>
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-stone-500">
                      {isEn
                        ? "No verified competencies for this role yet."
                        : "Belum ada bukti terverifikasi untuk standar profesi ini."}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#F0DC9B] bg-[#FAF4E0]/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/20 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7A5200] dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 text-[#C94E00]" />
                  <span>
                    {isEn ? "Development Priorities (Gaps)" : "Prioritas Pengembangan (Gap)"} (
                    {gapAnalysis.gapRecommendations.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {gapAnalysis.gapRecommendations.length > 0 ? (
                    gapAnalysis.gapRecommendations.map((g) => (
                      <span
                        key={g.competencyId}
                        className="rounded-full bg-white dark:bg-stone-900 border border-[#F0DC9B] dark:border-amber-800 px-3 py-1 text-[11px] font-semibold text-[#7A5200] dark:text-amber-300"
                      >
                        • {g.competencyName} ({g.expectedLevel})
                      </span>
                    ))
                  ) : (
                    <p className="text-xs font-bold text-emerald-700">
                      {isEn
                        ? "All target career competencies are satisfied!"
                        : "Seluruh prasyarat kompetensi target karier telah terpenuhi!"}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Development Recommendations mapped to Skill Gaps */}
            {gapAnalysis.gapRecommendations.length > 0 && (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-mono font-black uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#0F7680]" />
                  {isEn
                    ? "Actionable Development Recommendations & Training"
                    : "Rekomendasi Aktivitas & Materi Pelatihan Tertarget"}
                </h3>

                <div className="space-y-4">
                  {gapAnalysis.gapRecommendations.map((rec) => (
                    <div
                      key={rec.competencyId}
                      className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5 dark:border-stone-800 dark:bg-stone-950/50 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="rounded-full bg-[#0F7680] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              {rec.importance}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-stone-500">
                              TARGET LEVEL: {rec.expectedLevel}
                            </span>
                          </div>
                          <h4 className="text-base font-black text-stone-950 dark:text-white">
                            {rec.competencyName}
                          </h4>
                          <p className="text-xs text-stone-600 dark:text-stone-400">
                            {rec.gapReason}
                          </p>
                        </div>

                        {hasActiveIdp && (
                          <button
                            type="button"
                            onClick={() => onQuickAddRecommendation(rec)}
                            disabled={addingCompetencyId === rec.competencyId}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0A2540] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F7680] disabled:opacity-50 transition-colors cursor-pointer dark:bg-white dark:text-[#0A2540]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            {addingCompetencyId === rec.competencyId
                              ? isEn ? "Adding..." : "Menambahkan..."
                              : isEn ? "Add to Active IDP" : "Tambah ke IDP Aktif"}
                          </button>
                        )}
                      </div>

                      {/* Curated Resources for this competency */}
                      {rec.resources.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-stone-200/70 dark:border-stone-800">
                          {rec.resources.map((lr) => (
                            <a
                              key={lr.id}
                              href={lr.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-xl border border-[#E4E7EC] bg-white p-3.5 hover:border-[#0F7680] transition-colors dark:border-stone-800 dark:bg-stone-900 flex flex-col justify-between gap-2 group"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                                  <span className="font-bold text-[#0F7680]">{lr.resourceType}</span>
                                  <span className="text-stone-400 flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> {lr.estimatedHours}h · {lr.difficultyLevel}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-stone-950 dark:text-white group-hover:text-[#0F7680]">
                                  {lr.title}
                                </p>
                                <p className="text-[11px] text-stone-500 line-clamp-2">{lr.description}</p>
                              </div>
                              <div className="flex items-center justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300 pt-1">
                                <span>{lr.provider}</span>
                                <ExternalLink className="h-3 w-3 text-stone-400 group-hover:text-[#0F7680]" />
                              </div>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* 2. Full Learning Resources Catalog */}
      <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-stone-100 pb-4 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#0F7680]" />
            <div>
              <h3 className="text-base font-black text-stone-950 dark:text-white">
                {isEn ? "Curated Learning Resources Library" : "Katalog Materi Pembelajaran & Pelatihan"}
              </h3>
              <p className="text-xs text-stone-500">
                {isEn
                  ? "Structured modules mapped directly to national & industry competency standards."
                  : "Sumber belajar terkurasi yang dipetakan langsung ke standar kompetensi."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {["ALL", "COURSE", "PROJECT_LAB", "CERTIFICATION", "ARTICLE", "VIDEO"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setResourceFilter(type)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  resourceFilter === type
                    ? "border-[#0A2540] bg-[#0A2540] text-white dark:border-white dark:bg-white dark:text-[#0A2540]"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
                }`}
              >
                {type === "ALL" ? (isEn ? "All Types" : "Semua Tipe") : type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((lr) => (
            <a
              key={lr.id}
              href={lr.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-[#E4E7EC] bg-stone-50/50 p-4 hover:border-[#0F7680] transition-colors dark:border-stone-800 dark:bg-stone-950/50 flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="rounded-full bg-[#E0EEFA] dark:bg-[#0F7680]/20 px-2 py-0.5 font-bold text-[#0F7680]">
                    {lr.resourceType}
                  </span>
                  <span className="text-stone-500">
                    {lr.estimatedHours}h · {lr.difficultyLevel}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-stone-500 flex items-center gap-1">
                  <BookOpen className="h-3 w-3 text-[#0F7680]" /> {lr.competencyName}
                </p>
                <h4 className="text-sm font-black text-stone-950 dark:text-white group-hover:text-[#0F7680]">
                  {lr.title}
                </h4>
                <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2">
                  {lr.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 dark:border-stone-800 text-[11px] font-bold text-stone-700 dark:text-stone-300">
                <span>{lr.provider}</span>
                <span className="inline-flex items-center gap-1 text-[#0F7680]">
                  {isEn ? "Open" : "Buka"} <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
