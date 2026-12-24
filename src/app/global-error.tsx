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
      <body className="bg-[#09111F] text-white font-sans antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
          <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-2xl p-8 shadow-2xl max-w-md w-full space-y-4">
            <h2 className="text-xl font-bold text-white">Terjadi Kesalahan Sistem</h2>
            <p className="text-xs text-white/65">
              Sistem mendeteksi kendala operasional tak terduga. Silakan coba muat ulang halaman.
            </p>
            {error?.digest && (
              <p className="font-mono text-[10px] text-white/40">Digest: {error.digest}</p>
            )}
            <button
              onClick={() => reset()}
              className="w-full rounded-full bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
