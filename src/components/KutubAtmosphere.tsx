"use client";

import React, { useMemo } from "react";
import { usePathname } from "next/navigation";

export type KutubMotifKind =
  | "meridian-compass"
  | "riasec-crystal"
  | "polar-isobars"
  | "orbital-trajectory"
  | "ice-prisms"
  | "aurora-ribbons";

interface MotifProfile {
  kind: KutubMotifKind;
  coordLabel: string;
}

export function resolveMotifForPath(pathname: string): MotifProfile {
  if (pathname === "/" || pathname.startsWith("/dashboard") || pathname.startsWith("/institution")) {
    return { kind: "meridian-compass", coordLabel: "90°00'N · KUTUB COMPASS" };
  }
  if (pathname.startsWith("/assessments") || pathname.startsWith("/assessment-results")) {
    return { kind: "riasec-crystal", coordLabel: "01 ASSESS · HOLLAND HEX" };
  }
  if (pathname.startsWith("/career-map") || pathname.startsWith("/input") || pathname.startsWith("/output")) {
    return { kind: "polar-isobars", coordLabel: "02 MAP · O*NET & KBJI" };
  }
  if (pathname.startsWith("/development-plans") || pathname.startsWith("/onboarding") || pathname.startsWith("/register")) {
    return { kind: "orbital-trajectory", coordLabel: "03 DEVELOP · ORBIT L1–L4" };
  }
  if (pathname.startsWith("/portfolio") || pathname.startsWith("/mentoring") || pathname.startsWith("/opportunities") || pathname.startsWith("/architecture")) {
    return { kind: "ice-prisms", coordLabel: "04 PROVE & 05 MATCH · POLAR PRISM" };
  }
  return { kind: "aurora-ribbons", coordLabel: "KORI NAVIGATOR · POLAR AURORA" };
}

/**
 * Non-repetitive, route-aware polar atmospheric backdrop & vector motifs.
 * Renders distinct Kutub geometry per module instead of uniform grids/orbs.
 */
export function KutubAtmosphere({
  forcedKind,
  labelOverride,
}: {
  forcedKind?: KutubMotifKind;
  labelOverride?: string;
}) {
  const pathname = usePathname() || "/";
  const profile = useMemo(() => resolveMotifForPath(pathname), [pathname]);
  const kind = forcedKind ?? profile.kind;
  const label = labelOverride ?? profile.coordLabel;

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      {/* Subtle Polar Coordinate Watermark Stamp */}
      <div className="hidden xl:flex items-center gap-2 fixed bottom-5 right-6 text-[10px] font-mono tracking-[0.22em] text-[#93C5FD]/30 uppercase">
        <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[#FDE68A]/55" />
        <span>{label}</span>
      </div>

      {kind === "meridian-compass" && (
        <svg
          className="absolute -top-24 -right-24 h-[520px] w-[520px] opacity-35 kutub-drift-slow"
          viewBox="0 0 520 520"
          fill="none"
        >
          <circle cx="280" cy="240" r="210" stroke="#93C5FD" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="8 10" />
          <circle cx="280" cy="240" r="154" stroke="#3B82F6" strokeOpacity="0.28" strokeWidth="1.4" />
          <circle cx="280" cy="240" r="96" stroke="#93C5FD" strokeOpacity="0.16" strokeWidth="1" />
          <path d="M 280 18 L 292 224 L 280 240 L 268 224 Z" fill="#FDE68A" fillOpacity="0.32" />
          <path d="M 280 240 L 420 240" stroke="#93C5FD" strokeOpacity="0.18" strokeWidth="1" />
          <path d="M 280 70 L 280 410" stroke="#93C5FD" strokeOpacity="0.14" strokeWidth="1" />
          <polygon points="280,228 292,240 280,252 268,240" stroke="#FDE68A" strokeOpacity="0.5" strokeWidth="1.2" />
        </svg>
      )}

      {kind === "riasec-crystal" && (
        <svg
          className="absolute -bottom-16 -right-12 h-[480px] w-[480px] opacity-35 kutub-float-gentle"
          viewBox="0 0 480 480"
          fill="none"
        >
          <polygon points="260,48 410,134 410,308 260,394 110,308 110,134" stroke="#93C5FD" strokeOpacity="0.25" strokeWidth="1.3" />
          <polygon points="260,96 368,158 368,284 260,346 152,284 152,158" stroke="#0640E5" strokeOpacity="0.45" strokeWidth="1.5" />
          <polygon points="260,144 328,184 328,258 260,298 192,258 192,184" fill="#0640E5" fillOpacity="0.09" stroke="#FDE68A" strokeOpacity="0.28" strokeWidth="1.1" />
          <line x1="260" y1="48" x2="260" y2="394" stroke="#93C5FD" strokeOpacity="0.16" />
          <line x1="110" y1="134" x2="410" y2="308" stroke="#93C5FD" strokeOpacity="0.16" />
          <line x1="410" y1="134" x2="110" y2="308" stroke="#93C5FD" strokeOpacity="0.16" />
          <circle cx="260" cy="48" r="4" fill="#FDE68A" fillOpacity="0.7" />
          <circle cx="410" cy="134" r="3.5" fill="#93C5FD" fillOpacity="0.6" />
          <circle cx="110" cy="308" r="3.5" fill="#93C5FD" fillOpacity="0.6" />
        </svg>
      )}

      {kind === "polar-isobars" && (
        <svg
          className="absolute inset-y-0 right-0 h-full w-[580px] opacity-32"
          viewBox="0 0 580 800"
          preserveAspectRatio="xMaxYMid slice"
          fill="none"
        >
          <path d="M 580 60 C 420 120, 380 280, 490 410 C 570 500, 460 660, 580 760" stroke="#93C5FD" strokeOpacity="0.24" strokeWidth="1.2" />
          <path d="M 580 120 C 455 180, 430 315, 515 415 C 580 495, 500 630, 580 710" stroke="#3B82F6" strokeOpacity="0.32" strokeWidth="1.4" />
          <path d="M 580 190 C 495 235, 480 340, 540 420 C 585 480, 535 595, 580 650" stroke="#FDE68A" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="6 8" />
          <path d="M 140 800 Q 320 670 580 740" stroke="#93C5FD" strokeOpacity="0.14" strokeWidth="1" />
        </svg>
      )}

      {kind === "orbital-trajectory" && (
        <svg
          className="absolute -top-10 -right-10 h-[500px] w-[580px] opacity-36 kutub-float-gentle"
          viewBox="0 0 580 500"
          fill="none"
        >
          <ellipse cx="360" cy="210" rx="280" ry="120" transform="rotate(-18 360 210)" stroke="#93C5FD" strokeOpacity="0.24" strokeWidth="1.4" />
          <ellipse cx="360" cy="210" rx="210" ry="86" transform="rotate(-18 360 210)" stroke="#0640E5" strokeOpacity="0.38" strokeWidth="1.4" strokeDasharray="10 8" />
          <polygon points="180,152 190,162 180,172 170,162" fill="#FDE68A" fillOpacity="0.72" />
          <polygon points="292,108 300,116 292,124 284,116" fill="#93C5FD" fillOpacity="0.7" />
          <polygon points="440,128 450,138 440,148 430,138" fill="#EFF6FF" fillOpacity="0.75" />
          <polygon points="494,218 502,226 494,234 486,226" fill="#FDE68A" fillOpacity="0.65" />
        </svg>
      )}

      {kind === "ice-prisms" && (
        <>
          <svg
            className="absolute -top-8 -right-8 h-[420px] w-[420px] opacity-32"
            viewBox="0 0 420 420"
            fill="none"
          >
            <polygon points="280,20 400,90 360,230 220,170" fill="#0640E5" fillOpacity="0.12" stroke="#93C5FD" strokeOpacity="0.28" strokeWidth="1.2" />
            <polygon points="220,170 360,230 290,340 160,260" fill="#93C5FD" fillOpacity="0.06" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
            <polygon points="280,20 315,75 280,130 245,75" fill="#FDE68A" fillOpacity="0.24" />
          </svg>
          <svg
            className="hidden lg:block absolute -bottom-10 left-60 h-[260px] w-[260px] opacity-25"
            viewBox="0 0 260 260"
            fill="none"
          >
            <polygon points="20,240 110,120 190,190 95,250" stroke="#93C5FD" strokeOpacity="0.26" strokeWidth="1.2" />
            <polygon points="110,120 175,90 190,190" stroke="#FDE68A" strokeOpacity="0.24" strokeWidth="1" />
          </svg>
        </>
      )}

      {kind === "aurora-ribbons" && (
        <svg
          className="absolute top-0 inset-x-0 h-[360px] w-full opacity-35"
          viewBox="0 0 1280 360"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="kutubAuroraGrad" x1="0" y1="0" x2="1280" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0640E5" stopOpacity="0" />
              <stop offset="38%" stopColor="#3B82F6" stopOpacity="0.32" />
              <stop offset="68%" stopColor="#93C5FD" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M 0 180 Q 320 40 660 150 T 1280 90" stroke="url(#kutubAuroraGrad)" strokeWidth="2.5" />
          <path d="M 120 220 Q 460 85 780 185 T 1280 140" stroke="#93C5FD" strokeOpacity="0.18" strokeWidth="1.2" />
          <path d="M 0 110 Q 380 190 740 70 T 1280 165" stroke="#FDE68A" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="8 12" />
        </svg>
      )}
    </div>
  );
}

/**
 * Staggered kinetic word-by-word text reveal for flagship Kutub headlines.
 */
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
            <span
              className={`inline-block kutub-word-reveal ${isAccent ? "kutub-text-shimmer" : ""}`}
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              {word}
            </span>
            {idx < words.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </span>
  );
}
