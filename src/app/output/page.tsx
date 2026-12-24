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
      <div className="min-h-screen flex items-center justify-center bg-[#09111F]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6]" />
      </div>
    );
  }

  if (!hasResult) {
    return (
      <div className="min-h-screen bg-[#09111F] text-white font-sans flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-[24px] border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="h-14 w-14 rounded-2xl bg-[#0640E5]/25 border border-[#93C5FD]/30 text-[#93C5FD] flex items-center justify-center mx-auto">
            <Compass className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">Belum Ada Hasil Analisis</h1>
            <p className="text-xs text-white/65 leading-relaxed">
              Anda belum menjalankan analisis kecocokan karier. Silakan isi formulir asesmen minat dan keahlian untuk menghasilkan peta karier O*NET dan IDP Anda.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/input"
              className="w-full py-3 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-semibold text-xs transition-colors flex items-center justify-center gap-2"
            >
              <Target className="h-4 w-4" />
              <span>Mulai Asesmen Minat & Skill</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/assessments"
              className="w-full py-2.5 rounded-full border border-white/20 bg-white/8 text-white hover:bg-white/15 font-semibold text-xs transition-colors"
            >
              Lihat Katalog Asesmen Holland RIASEC
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09111F] text-white font-sans pb-12 selection:bg-[#0640E5] selection:text-white">
      <CareerSimulator initialTab="overview" />
    </div>
  );
}
