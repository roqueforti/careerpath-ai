"use client";

import React, { useState } from "react";
import { X, Award, CheckCircle2, ExternalLink, Lock, Globe, Calendar, FileText } from "lucide-react";

interface PreviewPortfolioProps {
  open: boolean;
  portfolio: {
    ownerName: string;
    ownerEducationLevel: string;
    ownerSchoolName?: string | null;
    ownerStudyProgram?: string | null;
    ownerTargetCareerTitle?: string | null;
    title: string;
    summary: string;
    isPublic: boolean;
    items: Array<{
      id: string;
      title: string;
      description: string;
      category: string;
      role?: string | null;
      projectUrl?: string | null;
      startDate?: string | null;
      endDate?: string | null;
      toolsUsed: string[];
      isPublic: boolean;
      competencies: Array<{ id: string; name: string; code: string; tier: string }>;
      evidence: Array<{
        id: string;
        title: string;
        fileUrl: string;
        validationStatus: string;
        evidenceCategory: string;
        hasStoredFile: boolean;
      }>;
    }>;
  } | null;
  passport: {
    claimedCompetencies: Array<{ id: string; name: string; code: string; category: string }>;
    evidenceBackedCompetencies: Array<{ id: string; name: string; evidenceTitle: string }>;
    mentorValidatedCompetencies: Array<{ id: string; name: string; mentorName?: string; validatedAt: string }>;
  } | null;
  isEn: boolean;
  onClose: () => void;
}

export default function PortfolioPreviewModal({
  open,
  portfolio,
  passport,
  isEn,
  onClose,
}: PreviewPortfolioProps) {
  const [publicOnlyMode, setPublicOnlyMode] = useState(true);

  if (!open || !portfolio) return null;

  const visibleItems = publicOnlyMode
    ? portfolio.items.filter((i) => i.isPublic)
    : portfolio.items;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/75" role="dialog" aria-modal="true" aria-label="Pratinjau Portofolio Resmi">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-[24px] border border-[#E5E8EF] bg-white p-7 sm:p-10 shadow-2xl dark:border-stone-800 dark:bg-stone-950 space-y-8">
        {/* Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0640E5] bg-[#EFF6FF] px-2.5 py-1 rounded-full">
              {isEn ? "PORTFOLIO PREVIEW SHEET" : "PRATINJAU PORTOFOLIO RESMI"}
            </span>
            <button
              type="button"
              onClick={() => setPublicOnlyMode(!publicOnlyMode)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1 text-[11px] font-bold text-stone-700 dark:border-stone-700 dark:text-stone-300 cursor-pointer"
            >
              {publicOnlyMode ? (
                <>
                  <Globe className="h-3 w-3 text-emerald-600" />
                  {isEn ? "Public Showcase Filter" : "Filter Publik Aktif"}
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3 text-amber-600" />
                  {isEn ? "All Items (Owner View)" : "Semua Item (Termasuk Privat)"}
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-200 p-2 text-stone-500 hover:text-stone-950 dark:border-stone-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Portfolio Candidate Header */}
        <div className="space-y-2">
          <p className="text-xs font-mono font-bold text-stone-500 uppercase">
            {portfolio.ownerEducationLevel}
            {portfolio.ownerSchoolName ? ` · ${portfolio.ownerSchoolName}` : ""}
            {portfolio.ownerStudyProgram ? ` · ${portfolio.ownerStudyProgram}` : ""}
          </p>
          <h2 className="text-3xl font-black tracking-tight text-stone-950 dark:text-white">
            {portfolio.ownerName}
          </h2>
          <p className="text-sm font-bold text-[#0640E5]">{portfolio.title}</p>
          <p className="text-xs text-stone-600 dark:text-[#475569] leading-relaxed max-w-2xl">
            {portfolio.summary}
          </p>
          {portfolio.ownerTargetCareerTitle && (
            <p className="text-xs font-semibold text-stone-700 dark:text-stone-300 pt-1">
              {isEn ? "Target Profession:" : "Fokus Karier:"} {portfolio.ownerTargetCareerTitle}
            </p>
          )}
        </div>

        {/* Skill Passport Summary Block */}
        {passport && (
          <div className="rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
            <h3 className="text-xs font-mono font-black uppercase tracking-wider text-stone-950 dark:text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-[#0640E5]" />
              {isEn ? "VERIFIED SKILL PASSPORT CREDENTIALS" : "RINGKASAN PASPOR KOMPETENSI TERVERIFIKASI"}
            </h3>

            <div className="flex flex-wrap gap-2">
              {passport.mentorValidatedCompetencies.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-800"
                >
                  <CheckCircle2 className="h-3 w-3" /> {c.name} (Mentor Validated)
                </span>
              ))}
              {passport.evidenceBackedCompetencies.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-stone-300 px-3 py-1 text-[11px] font-bold text-stone-800"
                >
                  <FileText className="h-3 w-3 text-[#0640E5]" /> {c.name} (Evidence-Backed)
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio Items */}
        <div className="space-y-4">
          <h3 className="text-xs font-mono font-black uppercase tracking-wider text-stone-500">
            {isEn ? `EXHIBITS (${visibleItems.length})` : `DAFTAR KARYA & PENGALAMAN (${visibleItems.length})`}
          </h3>

          {visibleItems.length === 0 ? (
            <p className="text-xs text-stone-500 italic">
              {isEn ? "No public items visible in this preview mode." : "Belum ada item publik pada mode pratinjau ini."}
            </p>
          ) : (
            <div className="space-y-4">
              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-stone-200 p-5 dark:border-stone-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#0640E5]">
                      {item.category}
                      {item.role ? ` · ${item.role}` : ""}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#475569]">
                      {(item.startDate || item.endDate) && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {item.startDate || "?"} - {item.endDate || "Sekarang"}
                        </span>
                      )}
                      {!item.isPublic && (
                        <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                          PRIVATE
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-base font-black text-stone-950 dark:text-white">{item.title}</h4>
                  <p className="text-xs text-stone-600 dark:text-[#475569] leading-relaxed">
                    {item.description}
                  </p>

                  {item.toolsUsed.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.toolsUsed.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-mono text-stone-600 dark:text-stone-300"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.evidence.length > 0 && (
                    <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex flex-wrap gap-2">
                      {item.evidence.map((ev) => (
                        <a
                          key={ev.id}
                          href={ev.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0640E5] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {ev.title} ({ev.validationStatus})
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
