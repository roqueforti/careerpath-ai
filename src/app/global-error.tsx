"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="bg-[#F8FAFC] text-[#172033] font-sans antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-sm max-w-md w-full space-y-4">
            <h2 className="text-xl font-bold text-[#172033]">Terjadi Kesalahan Sistem</h2>
            <p className="text-xs text-[#64748B]">
              Sistem mendeteksi kendala operasional tak terduga. Silakan coba muat ulang halaman.
            </p>
            {error?.digest && (
              <p className="font-mono text-[10px] text-[#94A3B8]">Digest: {error.digest}</p>
            )}
            <button
              onClick={() => reset()}
              className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}