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
    <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0640E5] dark:bg-[#0640E5]/20">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0640E5]">
              {isEn ? "DOCUMENTED MATCHING METHODOLOGY" : "METODOLOGI PERHITUNGAN KECOCOKAN"}
            </p>
            <p className="text-xs font-bold text-stone-950 dark:text-white font-mono mt-0.5">
              {methodology.formula}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-[11px] font-bold text-stone-800 hover:border-stone-950 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 cursor-pointer shrink-0 self-start sm:self-center"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          {expanded
            ? isEn ? "Hide Rules" : "Tutup Rincian"
            : isEn ? "Inspect Weights & Rules" : "Lihat Bobot & Aturan"}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-stone-100 dark:border-stone-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3.5 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-stone-500">
              {isEn ? "COMPONENT WEIGHTS" : "BOBOT KOMPONEN"}
            </p>
            <ul className="space-y-1 text-[11px] text-stone-700 dark:text-stone-300">
              <li>• Competency & PROVE Evidence: <strong>{methodology.weights.competencyEvidence * 100}%</strong></li>
              <li>• Educational Background Fit: <strong>{methodology.weights.educationFit * 100}%</strong></li>
              <li>• Career Goal & Profile Fit: <strong>{methodology.weights.careerGoalAlignment * 100}%</strong></li>
              <li>• Portfolio Evidence Readiness: <strong>{methodology.weights.portfolioReadiness * 100}%</strong></li>
            </ul>
          </div>

          <div className="rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3.5 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-stone-500">
              {isEn ? "PROVE PASSPORT CREDITS" : "KREDIT BUKTI PROVE"}
            </p>
            <ul className="space-y-1 text-[11px] text-stone-700 dark:text-stone-300">
              <li>• Mentor Validated (Tier 3): <strong>{methodology.tierCredits.MENTOR_VALIDATED * 100}%</strong></li>
              <li>• Evidence-Backed (Tier 2): <strong>{methodology.tierCredits.EVIDENCE_BACKED * 100}%</strong></li>
              <li>• Self-Claimed (Tier 1): <strong>{methodology.tierCredits.CLAIMED * 100}%</strong></li>
              <li>• Unrecorded: <strong>0%</strong></li>
            </ul>
          </div>

          <div className="rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3.5 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-stone-500">
              {isEn ? "ELIGIBILITY THRESHOLDS" : "AMBANG BATAS KELAYAKAN"}
            </p>
            <ul className="space-y-1 text-[11px] text-stone-700 dark:text-stone-300">
              <li><strong className="text-emerald-700">ELIGIBLE:</strong> {methodology.eligibilityThresholds.ELIGIBLE}</li>
              <li><strong className="text-amber-700">POTENTIAL:</strong> {methodology.eligibilityThresholds.POTENTIAL_MATCH}</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
