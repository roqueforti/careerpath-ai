"use client";

import React, { useState } from "react";
import { Calculator, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";

export interface MatchMethodologyInfo {
  formula: string;
  weights: {
    competencyEvidence: number;
    educationFit: number;
    careerGoalAlignment: number;
    portfolioReadiness: number;
  };
  tierCredits: {
    MENTOR_VALIDATED: number;
    EVIDENCE_BACKED: number;
    CLAIMED: number;
    NONE: number;
  };
  eligibilityThresholds: {
    ELIGIBLE: string;
    POTENTIAL_MATCH: string;
    NOT_ELIGIBLE: string;
  };
}

export default function MatchMethodologyBanner({
  methodology,
  isEn,
}: {
  methodology: MatchMethodologyInfo | null;
  isEn: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!methodology) return null;

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm text-[#172033]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB]">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2563EB]">
              {isEn ? "DOCUMENTED MATCHING METHODOLOGY" : "METODOLOGI PERHITUNGAN KECOCOKAN"}
            </p>
            <p className="text-xs font-semibold text-[#172033] font-mono mt-0.5">
              {methodology.formula}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 px-3.5 py-1.5 text-[11px] font-semibold text-[#172033] transition-colors cursor-pointer shrink-0 self-start sm:self-center"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
          {expanded
            ? isEn ? "Hide Rules" : "Tutup Rincian"
            : isEn ? "Inspect Weights & Rules" : "Lihat Bobot & Aturan"}
          {expanded ? <ChevronUp className="h-3.5 w-3.5 text-[#64748B]" /> : <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
              {isEn ? "COMPONENT WEIGHTS" : "BOBOT KOMPONEN"}
            </p>
            <ul className="space-y-1 text-[11px] text-[#475569]">
              <li>• Competency &amp; PROVE Evidence: <strong className="text-[#172033]">{methodology.weights.competencyEvidence * 100}%</strong></li>
              <li>• Educational Background Fit: <strong className="text-[#172033]">{methodology.weights.educationFit * 100}%</strong></li>
              <li>• Career Goal &amp; Profile Fit: <strong className="text-[#172033]">{methodology.weights.careerGoalAlignment * 100}%</strong></li>
              <li>• Portfolio Evidence Readiness: <strong className="text-[#172033]">{methodology.weights.portfolioReadiness * 100}%</strong></li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
              {isEn ? "PROVE PASSPORT CREDITS" : "KREDIT BUKTI PROVE"}
            </p>
            <ul className="space-y-1 text-[11px] text-[#475569]">
              <li>• Mentor Validated (Tier 3): <strong className="text-[#0D9488]">{methodology.tierCredits.MENTOR_VALIDATED * 100}%</strong></li>
              <li>• Evidence-Backed (Tier 2): <strong className="text-[#2563EB]">{methodology.tierCredits.EVIDENCE_BACKED * 100}%</strong></li>
              <li>• Self-Claimed (Tier 1): <strong className="text-[#172033]">{methodology.tierCredits.CLAIMED * 100}%</strong></li>
              <li>• Unrecorded: <strong className="text-[#64748B]">0%</strong></li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
              {isEn ? "ELIGIBILITY THRESHOLDS" : "AMBANG BATAS KELAYAKAN"}
            </p>
            <ul className="space-y-1 text-[11px] text-[#475569]">
              <li><strong className="text-[#0D9488]">ELIGIBLE:</strong> {methodology.eligibilityThresholds.ELIGIBLE}</li>
              <li><strong className="text-[#D97706]">POTENTIAL:</strong> {methodology.eligibilityThresholds.POTENTIAL_MATCH}</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
