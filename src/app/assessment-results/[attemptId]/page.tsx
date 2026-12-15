import React, { Suspense } from "react";
import AssessmentResultClient from "./AssessmentResultClient";

export default async function AssessmentResultPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E4E7EC] border-t-[#0F7680] mx-auto mb-3" />
          <p className="text-xs font-semibold tracking-tight text-stone-500">
            Menyusun laporan hasil asesmen...
          </p>
        </div>
      }
    >
      <AssessmentResultClient attemptId={attemptId} />
    </Suspense>
  );
}
