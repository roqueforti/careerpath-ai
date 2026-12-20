import React, { Suspense } from "react";
import CareerDetailClient from "./CareerDetailClient";

export default async function OccupationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-20 text-center text-white">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6] mx-auto mb-3" />
          <p className="text-xs font-semibold tracking-tight text-white/65">
            Memuat rincian peta profesi...
          </p>
        </div>
      }
    >
      <CareerDetailClient slug={slug} />
    </Suspense>
  );
}
