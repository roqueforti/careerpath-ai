"use client";

import React, { Suspense } from "react";
import { ScreenHasilAsesmen } from "@/components/MockupScreens";

export default function OutputPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#eef0fb] p-8 flex items-center justify-center font-bold text-slate-500">
          Memuat Hasil Rekomendasi Karier...
        </div>
      }
    >
      <ScreenHasilAsesmen />
    </Suspense>
  );
}
