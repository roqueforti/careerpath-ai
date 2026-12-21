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
  if (
    pathname.startsWith("/portfolio") ||
    pathname.startsWith("/mentoring") ||
    pathname.startsWith("/opportunities") ||
    pathname.startsWith("/architecture")
  ) {
    return { kind: "ice-prisms", coordLabel: "04 PROVE & 05 MATCH · POLAR PRISM" };
  }
  return { kind: "aurora-ribbons", coordLabel: "KORI NAVIGATOR · POLAR AURORA" };
}

/**
 * Non-repetitive, route-aware polar atmospheric backdrop & vector motifs.
 * Renders distinct two-corner Kutub vector compositions per module above the
 * dark canvas and behind translucent workspace surfaces.
 */
export function KutubAtmosphere({
  forcedKind,
  labelOverride,
  withSidebarOffset = false,
}: {
  forcedKind?: KutubMotifKind;
  labelOverride?: string;
  withSidebarOffset?: boolean;
}) {
  const pathname = usePathname() || "/";
  const profile = useMemo(() => resolveMotifForPath(pathname), [pathname]);
  const kind = forcedKind ?? profile.kind;
  const label = labelOverride ?? profile.coordLabel;

  return (
    <div
      className={`pointer-events-none fixed inset-0 ${
        withSidebarOffset ? "lg:left-64" : ""
      } overflow-hidden select-none z-[1]`}
      aria-hidden="true"
    >
      {/* Subtle Polar Coordinate Stamp */}
      <div className="hidden lg:flex items-center gap-2 fixed bottom-5 right-6 text-[10px] font-mono tracking-[0.22em] text-[#93C5FD]/55 uppercase">
        <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[#FDE68A]/80" />
        <span>{label}</span>
      </div>

      {kind === "meridian-compass" && (
        <>
          <svg
            className="absolute -top-20 -right-20 h-[500px] w-[500px] opacity-65 kutub-drift-slow"
            viewBox="0 0 520 520"
            fill="none"
          >
            <circle cx="290" cy="230" r="210" stroke="#93C5FD" strokeOpacity="0.34" strokeWidth="1.4" strokeDasharray="8 10" />
            <circle cx="290" cy="230" r="154" stroke="#3B82F6" strokeOpacity="0.44" strokeWidth="1.6" />
            <circle cx="290" cy="230" r="96" stroke="#93C5FD" strokeOpacity="0.28" strokeWidth="1.2" />
            <path d="M 290 12 L 302 214 L 290 230 L 278 214 Z" fill="#FDE68A" fillOpacity="0.46" />
            <path d="M 120 230 L 460 230" stroke="#93C5FD" strokeOpacity="0.28" strokeWidth="1" />
            <path d="M 290 56 L 290 404" stroke="#93C5FD" strokeOpacity="0.24" strokeWidth="1" />
            <polygon points="290,216 304,230 290,244 276,230" stroke="#FDE68A" strokeOpacity="0.72" strokeWidth="1.4" />
          </svg>
          <svg
            className="absolute -bottom-14 -left-14 h-[300px] w-[300px] opacity-55"
            viewBox="0 0 300 300"
            fill="none"
          >
            <circle cx="60" cy="240" r="145" stroke="#0640E5" strokeOpacity="0.42" strokeWidth="1.5" />
            <path d="M 18 140 A 110 110 0 0 1 165 280" stroke="#93C5FD" strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="6 8" />
            <polygon points="60,228 70,240 60,252 50,240" fill="#FDE68A" fillOpacity="0.55" />
          </svg>
        </>
      )}

      {kind === "riasec-crystal" && (
        <>
          <svg
            className="absolute -bottom-14 -right-12 h-[480px] w-[480px] opacity-65 kutub-float-gentle"
            viewBox="0 0 480 480"
            fill="none"
          >
            <polygon points="260,48 410,134 410,308 260,394 110,308 110,134" stroke="#93C5FD" strokeOpacity="0.38" strokeWidth="1.5" />
            <polygon points="260,96 368,158 368,284 260,346 152,284 152,158" stroke="#3B82F6" strokeOpacity="0.52" strokeWidth="1.6" />
            <polygon points="260,144 328,184 328,258 260,298 192,258 192,184" fill="#0640E5" fillOpacity="0.16" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1="260" y1="48" x2="260" y2="394" stroke="#93C5FD" strokeOpacity="0.28" />
            <line x1="110" y1="134" x2="410" y2="308" stroke="#93C5FD" strokeOpacity="0.28" />
            <line x1="410" y1="134" x2="110" y2="308" stroke="#93C5FD" strokeOpacity="0.28" />
            <circle cx="260" cy="48" r="4.5" fill="#FDE68A" fillOpacity="0.85" />
            <circle cx="410" cy="134" r="4" fill="#93C5FD" fillOpacity="0.75" />
            <circle cx="110" cy="308" r="4" fill="#93C5FD" fillOpacity="0.75" />
          </svg>
          <svg
            className="hidden md:block absolute top-16 left-6 h-[220px] w-[220px] opacity-45"
            viewBox="0 0 220 220"
            fill="none"
          >
            <polygon points="110,20 185,64 185,152 110,196 35,152 35,64" stroke="#93C5FD" strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="5 7" />
            <circle cx="110" cy="20" r="3.5" fill="#FDE68A" fillOpacity="0.68" />
          </svg>
        </>
      )}

      {kind === "polar-isobars" && (
        <>
          <svg
            className="absolute inset-y-0 right-0 h-full w-[580px] opacity-65"
            viewBox="0 0 580 800"
            preserveAspectRatio="xMaxYMid slice"
            fill="none"
          >
            <path d="M 580 60 C 400 120, 355 280, 480 410 C 570 500, 445 660, 580 760" stroke="#93C5FD" strokeOpacity="0.38" strokeWidth="1.4" />
            <path d="M 580 120 C 440 180, 415 315, 505 415 C 580 495, 488 630, 580 710" stroke="#3B82F6" strokeOpacity="0.48" strokeWidth="1.6" />
            <path d="M 580 190 C 485 235, 470 340, 535 420 C 585 480, 528 595, 580 650" stroke="#FDE68A" strokeOpacity="0.44" strokeWidth="1.4" strokeDasharray="6 8" />
            <path d="M 100 800 Q 320 640 580 730" stroke="#93C5FD" strokeOpacity="0.26" strokeWidth="1.2" />
          </svg>
          <svg
            className="hidden md:block absolute top-14 left-8 h-[240px] w-[320px] opacity-45"
            viewBox="0 0 320 240"
            fill="none"
          >
            <path d="M 0 180 C 80 150, 110 80, 220 40" stroke="#93C5FD" strokeOpacity="0.36" strokeWidth="1.3" />
            <path d="M 0 210 C 95 175, 130 105, 250 65" stroke="#FDE68A" strokeOpacity="0.32" strokeWidth="1.1" strokeDasharray="5 7" />
          </svg>
        </>
      )}

      {kind === "orbital-trajectory" && (
        <>
          <svg
            className="absolute -top-8 -right-8 h-[480px] w-[560px] opacity-65 kutub-float-gentle"
            viewBox="0 0 580 500"
            fill="none"
          >
            <ellipse cx="360" cy="210" rx="275" ry="118" transform="rotate(-18 360 210)" stroke="#93C5FD" strokeOpacity="0.38" strokeWidth="1.5" />
            <ellipse cx="360" cy="210" rx="205" ry="84" transform="rotate(-18 360 210)" stroke="#3B82F6" strokeOpacity="0.52" strokeWidth="1.6" strokeDasharray="10 8" />
            <polygon points="180,152 190,162 180,172 170,162" fill="#FDE68A" fillOpacity="0.88" />
            <polygon points="292,108 300,116 292,124 284,116" fill="#93C5FD" fillOpacity="0.85" />
            <polygon points="440,128 450,138 440,148 430,138" fill="#EFF6FF" fillOpacity="0.90" />
            <polygon points="494,218 502,226 494,234 486,226" fill="#FDE68A" fillOpacity="0.82" />
          </svg>
          <svg
            className="absolute bottom-6 left-6 h-[220px] w-[300px] opacity-45"
            viewBox="0 0 300 220"
            fill="none"
          >
            <path d="M 10 190 Q 130 120 260 40" stroke="#93C5FD" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="6 6" />
            <polygon points="135,105 143,113 135,121 127,113" fill="#FDE68A" fillOpacity="0.72" />
          </svg>
        </>
      )}

      {kind === "ice-prisms" && (
        <>
          <svg
            className="absolute -top-6 -right-6 h-[420px] w-[420px] opacity-65"
            viewBox="0 0 420 420"
            fill="none"
          >
            <polygon points="280,20 400,90 360,230 220,170" fill="#0640E5" fillOpacity="0.18" stroke="#93C5FD" strokeOpacity="0.44" strokeWidth="1.4" />
            <polygon points="220,170 360,230 290,340 160,260" fill="#93C5FD" fillOpacity="0.10" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.2" />
            <polygon points="280,20 315,75 280,130 245,75" fill="#FDE68A" fillOpacity="0.36" />
          </svg>
          <svg
            className="absolute -bottom-8 left-4 h-[280px] w-[280px] opacity-55"
            viewBox="0 0 280 280"
            fill="none"
          >
            <polygon points="20,250 115,120 200,195 95,265" fill="#0640E5" fillOpacity="0.12" stroke="#93C5FD" strokeOpacity="0.40" strokeWidth="1.3" />
            <polygon points="115,120 185,90 200,195" stroke="#FDE68A" strokeOpacity="0.42" strokeWidth="1.2" />
          </svg>
        </>
      )}

      {kind === "aurora-ribbons" && (
        <>
          <svg
            className="absolute top-0 inset-x-0 h-[360px] w-full opacity-70"
            viewBox="0 0 1280 360"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="kutubAuroraGrad" x1="0" y1="0" x2="1280" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0640E5" stopOpacity="0.12" />
                <stop offset="38%" stopColor="#3B82F6" stopOpacity="0.48" />
                <stop offset="68%" stopColor="#93C5FD" stopOpacity="0.36" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.24" />
              </linearGradient>
            </defs>
            <path d="M 0 180 Q 320 40 660 150 T 1280 90" stroke="url(#kutubAuroraGrad)" strokeWidth="2.8" />
            <path d="M 80 230 Q 440 95 780 185 T 1280 140" stroke="#93C5FD" strokeOpacity="0.32" strokeWidth="1.5" />
            <path d="M 0 105 Q 380 190 740 70 T 1280 165" stroke="#FDE68A" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="8 12" />
          </svg>
          <svg
            className="hidden md:block absolute bottom-8 left-10 h-[180px] w-[280px] opacity-45"
            viewBox="0 0 280 180"
            fill="none"
          >
            <path d="M 10 140 Q 120 60 260 110" stroke="#93C5FD" strokeOpacity="0.35" strokeWidth="1.2" />
            <polygon points="122,82 130,90 122,98 114,90" fill="#FDE68A" fillOpacity="0.68" />
          </svg>
        </>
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
