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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0EEFA] px-2.5 py-0.5 text-xs font-bold text-[#0F7680] border border-[#B0D8F9]">
        <TrendingUp className="h-3.5 w-3.5 text-[#0F7680]" />
        L3: DEVELOP
      </span>
    );
  }

  if (s === "PLAN" || s === "L2" || s === "L2: PLAN") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DEF3F5] px-2.5 py-0.5 text-xs font-bold text-[#0A2540] border border-[#8EC8F8]">
        <Target className="h-3.5 w-3.5 text-[#1480D8]" />
        L2: PLAN
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF4E0] px-2.5 py-0.5 text-xs font-bold text-[#9A4200] border border-[#F9CBAB]">
      <Compass className="h-3.5 w-3.5 text-[#C94E00]" />
      L1: EXPLORE
    </span>
  );
}
