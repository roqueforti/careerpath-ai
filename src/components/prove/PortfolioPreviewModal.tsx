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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172554]/35 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Pratinjau Portofolio Resmi">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-10 shadow-2xl text-[#172033] space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest bg-[#EFF6FF] text-[#2563EB] px-3 py-1 rounded-full">
              {isEn ? "PORTFOLIO PREVIEW SHEET" : "PRATINJAU PORTOFOLIO RESMI"}
            </span>
            <button
              type="button"
              onClick={() => setPublicOnlyMode(!publicOnlyMode)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-bold text-[#172033] transition-colors cursor-pointer"
            >
              {publicOnlyMode ? (
                <>
                  <Globe className="h-3 w-3 text-[#0D9488]" />
                  {isEn ? "Public Showcase Filter" : "Filter Publik Aktif"}
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3 text-[#D97706]" />
                  {isEn ? "All Items (Owner View)" : "Semua Item (Termasuk Privat)"}
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#172033] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono font-bold text-[#64748B] uppercase">
            {portfolio.ownerEducationLevel}
            {portfolio.ownerSchoolName ? ` · ${portfolio.ownerSchoolName}` : ""}
            {portfolio.ownerStudyProgram ? ` · ${portfolio.ownerStudyProgram}` : ""}
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#172554]">
            {portfolio.ownerName}
          </h2>
          <p className="text-sm font-bold text-[#2563EB]">{portfolio.title}</p>
          <p className="text-xs text-[#475569] leading-relaxed max-w-2xl">
            {portfolio.summary}
          </p>
          {portfolio.ownerTargetCareerTitle && (
            <p className="text-xs font-semibold text-[#172033] pt-1">
              {isEn ? "Target Profession:" : "Fokus Karier:"} {portfolio.ownerTargetCareerTitle}
            </p>
          )}
        </div>

        {passport && (
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#172033] flex items-center gap-2">
              <Award className="h-4 w-4 text-[#2563EB]" />
              {isEn ? "VERIFIED SKILL PASSPORT CREDENTIALS" : "RINGKASAN PASPOR KOMPETENSI TERVERIFIKASI"}
            </h3>

            <div className="flex flex-wrap gap-2">
              {passport.mentorValidatedCompetencies.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-3 py-1 text-[11px] font-bold text-[#0F766E]"
                >
                  <CheckCircle2 className="h-3 w-3 text-[#0D9488]" /> {c.name} (Mentor Validated)
                </span>
              ))}
              {passport.evidenceBackedCompetencies.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-bold text-[#1E40AF]"
                >
                  <FileText className="h-3 w-3 text-[#2563EB]" /> {c.name} (Evidence-Backed)
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B]">
            {isEn ? `EXHIBITS (${visibleItems.length})` : `DAFTAR KARYA & PENGALAMAN (${visibleItems.length})`}
          </h3>

          {visibleItems.length === 0 ? (
            <p className="text-xs text-[#64748B] italic">
              {isEn ? "No public items visible in this preview mode." : "Belum ada item publik pada mode pratinjau ini."}
            </p>
          ) : (
            <div className="space-y-4">
              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#2563EB]">
                      {item.category}
                      {item.role ? ` · ${item.role}` : ""}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#64748B]">
                      {(item.startDate || item.endDate) && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {item.startDate || "?"} - {item.endDate || "Sekarang"}
                        </span>
                      )}
                      {!item.isPublic && (
                        <span className="rounded-full bg-[#FEF3C7] text-[#D97706] px-2.5 py-0.5 text-[10px] font-bold">
                          PRIVATE
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-[#172033]">{item.title}</h4>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {item.description}
                  </p>

                  {item.toolsUsed.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.toolsUsed.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-white border border-[#E2E8F0] px-2.5 py-0.5 text-[10px] font-mono text-[#475569]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.evidence.length > 0 && (
                    <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap gap-2">
                      {item.evidence.map((ev) => (
                        <a
                          key={ev.id}
                          href={ev.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] hover:underline"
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
