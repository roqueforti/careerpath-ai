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
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 90% 10%, rgba(191, 219, 254, 0.55) 0%, rgba(238, 245, 254, 0) 45%), radial-gradient(circle at 12% 88%, rgba(219, 234, 254, 0.5) 0%, rgba(238, 245, 254, 0) 40%), linear-gradient(to right, rgba(37, 99, 235, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.045) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 28px 28px, 28px 28px",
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
