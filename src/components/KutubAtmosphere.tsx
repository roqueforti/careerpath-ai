"use client";

import React from "react";

export type KutubMotifKind =
  | "meridian-compass"
  | "riasec-crystal"
  | "polar-isobars"
  | "orbital-trajectory"
  | "ice-prisms"
  | "aurora-ribbons";

/**
 * Calm daylight educational background treatment.
 * Keeps workspace surfaces high-contrast, clean, and uncluttered without
 * distracting dark-mode overlays.
 */
export function KutubAtmosphere({
  withSidebarOffset = false,
}: {
  forcedKind?: KutubMotifKind;
  labelOverride?: string;
  withSidebarOffset?: boolean;
}) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 ${
        withSidebarOffset ? "lg:left-64" : ""
      } overflow-hidden select-none z-0`}
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 top-0 h-56"
        style={{
          background:
            "linear-gradient(180deg, rgba(239, 246, 255, 0.72) 0%, rgba(248, 250, 252, 0) 100%)",
        }}
      />
    </div>
  );
}

export function KutubKineticHeadline({
  text,
  accentWord,
  className = "",
}: {
  text: string;
  accentWord?: string;
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((word, idx) => {
        const isAccent =
          accentWord && word.toLowerCase().replace(/[.,!?]/g, "") === accentWord.toLowerCase();
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span className={isAccent ? "text-[#2563EB]" : undefined}>{word}</span>
            {idx < words.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </span>
  );
}
