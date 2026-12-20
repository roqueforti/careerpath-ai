"use client";

import React from "react";
import CareerSimulator from "@/components/CareerSimulator";

export default function InputPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#0B1220] text-[#0B1220] dark:text-zinc-100 font-sans pb-12 selection:bg-[#0640E5] selection:text-white">
      <CareerSimulator initialTab="assess" />
    </div>
  );
}
