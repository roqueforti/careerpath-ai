"use client";

import React from "react";
import CareerSimulator from "@/components/CareerSimulator";

export default function InputPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0F172A] text-[#0F172A] dark:text-zinc-100 font-sans pb-12 selection:bg-[#0640E5] selection:text-white">
      <CareerSimulator initialTab="assess" />
    </div>
  );
}
