import React from "react";
import { Compass, Layers, ShieldCheck, TrendingUp } from "lucide-react";

export function MaturityBadge({ stage }: { stage: string }) {
  const normalized = (stage || "L1").toUpperCase();

  if (normalized.includes("L4") || normalized.includes("READY")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1]/80 border border-[#99F6E4] px-3 py-0.5 text-xs font-semibold text-[#0F766E]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        L4: READY
      </span>
    );
  }
  if (normalized.includes("L3") || normalized.includes("DEVELOP")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-0.5 text-xs font-semibold text-[#1E40AF]">
        <TrendingUp className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
        L3: DEVELOP
      </span>
    );
  }
  if (normalized.includes("L2") || normalized.includes("PLAN")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7]/85 border border-[#FDE68A] px-3 py-0.5 text-xs font-semibold text-[#B45309]">
        <Layers className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
        L2: PLAN
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] px-3 py-0.5 text-xs font-semibold text-[#475569]">
      <Compass className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
      L1: EXPLORE
    </span>
  );
}
