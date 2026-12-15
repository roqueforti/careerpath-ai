"use client";

import React from "react";
import CareerSimulator from "@/components/CareerSimulator";

export default function InputPage() {
  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#09090b] text-[#24262D] dark:text-zinc-100 font-sans pb-12 selection:bg-[#0F7680] selection:text-white">
      <CareerSimulator initialTab="assess" />
    </div>
  );
}
