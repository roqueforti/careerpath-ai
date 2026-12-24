import React from "react";
import { Compass, Layers, ShieldCheck, TrendingUp } from "lucide-react";

export function MaturityBadge({ stage }: { stage: string }) {
  const normalized = (stage || "L1").toUpperCase();

  if (normalized.includes("L4") || normalized.includes("READY")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3 py-0.5 text-xs font-semibold text-emerald-300">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        L4: READY
      </span>
    );
  }
  if (normalized.includes("L3") || normalized.includes("DEVELOP")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/30 border border-[#93C5FD]/35 px-3 py-0.5 text-xs font-semibold text-[#EFF6FF]">
        <TrendingUp className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
        L3: DEVELOP
      </span>
    );
  }
  if (normalized.includes("L2") || normalized.includes("PLAN")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/25 px-3 py-0.5 text-xs font-semibold text-[#DBEAFE]">
        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
        L2: PLAN
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 border border-white/20 px-3 py-0.5 text-xs font-semibold text-white/85">
      <Compass className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
      L1: EXPLORE
    </span>
  );
}
