import React from "react";
import { Compass, Target, TrendingUp, CheckCircle2 } from "lucide-react";

export function MaturityBadge({ stage }: { stage: string }) {
  const s = stage?.toUpperCase() || "EXPLORE";

  if (s === "READY" || s === "L4" || s === "L4: READY") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-800">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        L4: READY
      </span>
    );
  }

  if (s === "DEVELOP" || s === "L3" || s === "L3: DEVELOP") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF5F0] px-2.5 py-0.5 text-xs font-bold text-[#115E3F] border border-[#A7F3D0]">
        <TrendingUp className="h-3.5 w-3.5 text-[#115E3F]" />
        L3: DEVELOP
      </span>
    );
  }

  if (s === "PLAN" || s === "L2" || s === "L2: PLAN") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF5F0] px-2.5 py-0.5 text-xs font-bold text-[#111827] border border-[#6EE7B7]">
        <Target className="h-3.5 w-3.5 text-[#115E3F]" />
        L2: PLAN
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E] border border-[#FDE68A]">
      <Compass className="h-3.5 w-3.5 text-[#115E3F]" />
      L1: EXPLORE
    </span>
  );
}
