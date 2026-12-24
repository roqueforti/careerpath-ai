"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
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
    <div className="space-y-8 text-[#172033]">
      {/* 1. Skill Gap Report Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#F1F5F9] pb-4">
          <div className="space-y-1">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">
              {isEn ? "REAL-TIME COMPETENCY GAP REPORT" : "ANALISIS KESENJANGAN KOMPETENSI NYATA"}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#172033] flex items-center gap-2">
              <Target className="h-5 w-5 text-[#2563EB]" />
              {gapAnalysis?.targetCareerTitle ||
                (isEn ? "No Target Career Selected in MAP" : "Belum Ada Target Karier dari MAP")}
            </h2>
          </div>

          {gapAnalysis?.targetCareerId ? (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="font-mono text-[10px] uppercase text-[#64748B] block">
                  {isEn ? "PROVEN READINESS" : "KESIAPAN TERBUKTI"}
                </span>
                <span className="text-2xl font-extrabold text-[#0D9488]">
                  {gapAnalysis.completionPercentage}%
                </span>
              </div>
              <Link
                href="/career-map"
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] transition-colors"
              >
                {isEn ? "Change Target" : "Ubah Target"}
              </Link>
            </div>
          ) : (
            <Link
              href="/career-map"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
            >
              {isEn ? "Select Career Goal in MAP" : "Pilih Target Karier di MAP"}{" "}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {gapAnalysis?.targetCareerId && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#99F6E4] bg-[#CCFBF1]/35 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F766E]">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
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
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-[#99F6E4] px-3 py-1 text-[11px] font-semibold text-[#172033]"
                      >
                        ✓ {s.name}{" "}
                        <span className="text-[9px] font-mono text-[#0D9488]">({s.tier})</span>
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-[#64748B]">
                      {isEn
                        ? "No verified competencies for this role yet."
                        : "Belum ada bukti terverifikasi untuk standar profesi ini."}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/45 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#B45309]">
                  <AlertCircle className="h-4 w-4 text-[#D97706]" />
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
                        className="rounded-full bg-white border border-[#FDE68A] px-3 py-1 text-[11px] font-semibold text-[#B45309]"
                      >
                        • {g.competencyName} ({g.expectedLevel})
                      </span>
                    ))
                  ) : (
                    <p className="text-xs font-bold text-[#0D9488]">
                      {isEn
                        ? "All target career competencies are satisfied!"
                        : "Seluruh prasyarat kompetensi target karier telah terpenuhi!"}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {gapAnalysis.gapRecommendations.length > 0 && (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#2563EB]" />
                  {isEn
                    ? "Actionable Development Recommendations & Training"
                    : "Rekomendasi Aktivitas & Materi Pelatihan Tertarget"}
                </h3>

                <div className="space-y-4">
                  {gapAnalysis.gapRecommendations.map((rec) => (
                    <div
                      key={rec.competencyId}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold text-[#2563EB]">
                              {rec.importance}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-[#D97706]">
                              TARGET LEVEL: {rec.expectedLevel}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-[#172033]">
                            {rec.competencyName}
                          </h4>
                          <p className="text-xs text-[#64748B]">
                            {rec.gapReason}
                          </p>
                        </div>

                        {hasActiveIdp && (
                          <button
                            type="button"
                            onClick={() => onQuickAddRecommendation(rec)}
                            disabled={addingCompetencyId === rec.competencyId}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            {addingCompetencyId === rec.competencyId
                              ? isEn ? "Adding..." : "Menambahkan..."
                              : isEn ? "Add to Active IDP" : "Tambah ke IDP Aktif"}
                          </button>
                        )}
                      </div>

                      {rec.resources.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
                          {rec.resources.map((lr) => (
                            <a
                              key={lr.id}
                              href={lr.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 hover:border-[#2563EB] transition-colors flex flex-col justify-between gap-2 group"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                                  <span className="font-bold text-[#2563EB]">{lr.resourceType}</span>
                                  <span className="text-[#64748B] flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> {lr.estimatedHours}h · {lr.difficultyLevel}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-[#172033] group-hover:text-[#2563EB]">
                                  {lr.title}
                                </p>
                                <p className="text-[11px] text-[#64748B] line-clamp-2">{lr.description}</p>
                              </div>
                              <div className="flex items-center justify-between text-[11px] font-semibold text-[#475569] pt-1">
                                <span>{lr.provider}</span>
                                <ExternalLink className="h-3 w-3 text-[#64748B] group-hover:text-[#2563EB]" />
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
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#F1F5F9] pb-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h3 className="text-base font-bold text-[#172033]">
                {isEn ? "Curated Learning Resources Library" : "Katalog Materi Pembelajaran & Pelatihan"}
              </h3>
              <p className="text-xs text-[#64748B]">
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
                className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  resourceFilter === type
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2563EB]"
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
              className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#2563EB] hover:bg-white transition-colors flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-bold text-[#2563EB]">
                    {lr.resourceType}
                  </span>
                  <span className="text-[#64748B]">
                    {lr.estimatedHours}h · {lr.difficultyLevel}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-[#2563EB] flex items-center gap-1">
                  <BookOpen className="h-3 w-3" /> {lr.competencyName}
                </p>
                <h4 className="text-sm font-bold text-[#172033] group-hover:text-[#2563EB]">
                  {lr.title}
                </h4>
                <p className="text-xs text-[#64748B] line-clamp-2">
                  {lr.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-[11px] font-bold text-[#475569]">
                <span>{lr.provider}</span>
                <span className="inline-flex items-center gap-1 text-[#2563EB]">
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
