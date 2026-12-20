"use client";

import React from "react";
import CareerSimulator from "@/components/CareerSimulator";

export default function InputPage() {
  return (
    <div className="min-h-screen bg-[#09111F] text-white font-sans pb-12 selection:bg-[#0640E5] selection:text-white">
      <CareerSimulator initialTab="assess" />
    </div>
  );
}
