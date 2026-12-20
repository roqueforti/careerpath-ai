"use client";

import React from "react";
import CareerSimulator from "@/components/CareerSimulator";

export default function InputPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#111827] text-[#111827] dark:text-zinc-100 font-sans pb-12 selection:bg-[#115E3F] selection:text-white">
      <CareerSimulator initialTab="assess" />
    </div>
  );
}
