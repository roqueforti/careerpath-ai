"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { Compass, ArrowRight, Target } from "lucide-react";
import CareerSimulator from "@/components/CareerSimulator";

function subscribeNoop() {
  return () => {};
}

function getStoredResultSnapshot(): boolean {
  try {
    const stored = localStorage.getItem("careerpath_grand_design_result");
    if (stored) {
      const parsed = JSON.parse(stored);
      return Boolean(parsed?.success && parsed?.modules?.map?.primaryCareer);
    }
  } catch {
    return false;
  }
  return false;
}

export default function OutputPage() {
  const hasResult = useSyncExternalStore(subscribeNoop, getStoredResultSnapshot, () => null);

  if (hasResult === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB]" />
      </div>
    );
  }

  if (!hasResult) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center space-y-5 shadow-sm">
          <div className="h-14 w-14 rounded-2xl bg-[#EFF6FF] border border-[#2563EB]/20 text-[#2563EB] flex items-center justify-center mx-auto">
            <Compass className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#172033]">Belum Ada Hasil Analisis</h1>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Anda belum menjalankan analisis kecocokan karier. Silakan isi formulir asesmen minat dan keahlian untuk menghasilkan peta karier O*NET dan IDP Anda.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/input"
              className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white font-semibold text-xs shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Target className="h-4 w-4" />
              <span>Mulai Asesmen Minat &amp; Skill</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/assessments"
              className="w-full py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] hover:bg-[#EFF6FF] font-semibold text-xs transition-colors"
            >
              Lihat Katalog Asesmen Holland RIASEC
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans pb-12 selection:bg-[#2563EB] selection:text-white">
      <CareerSimulator initialTab="overview" />
    </div>
  );
}
