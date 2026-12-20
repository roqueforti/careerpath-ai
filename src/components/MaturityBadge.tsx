import React from "react";
import { Compass, Layers, ShieldCheck, TrendingUp } from "lucide-react";

export function MaturityBadge({ stage }: { stage: string }) {
  const normalized = (stage || "L1").toUpperCase();

  if (normalized.includes("L4") || normalized.includes("READY")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 text-xs font-semibold text-[#047857]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        L4: READY
      </span>
    );
  }
  if (normalized.includes("L3") || normalized.includes("DEVELOP")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 text-xs font-semibold text-[#0640E5]">
        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
        L3: DEVELOP
      </span>
    );
  }
  if (normalized.includes("L2") || normalized.includes("PLAN")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EAEEF6] border border-[#CBD5E1] px-2.5 py-0.5 text-xs font-semibold text-[#081C54]">
        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
        L2: PLAN
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] border border-[#BAE6FD] px-2.5 py-0.5 text-xs font-semibold text-[#0369A1]">
      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
      L1: EXPLORE
    </span>
  );
}
