"use client";

import React from "react";
import CareerSimulator from "@/components/CareerSimulator";

export default function InputPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans pb-12 selection:bg-[#2563EB] selection:text-white">
      <CareerSimulator initialTab="assess" />
    </div>
  );
}
