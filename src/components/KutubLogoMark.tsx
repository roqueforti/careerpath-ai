"use client";

import React, { useId } from "react";

type KutubLogoVariant = "dark" | "light" | "fullcolor";

interface KutubLogoMarkProps {
  size?: number;
  variant?: KutubLogoVariant;
  className?: string;
  decorative?: boolean;
}

/**
 * Animated Kutub Polar Compass inline SVG emblem.
 * Features staggered meridian draw-on, counter-rotating orbital arcs,
 * a true-north magnetic needle settle + subtle living sway, and a pulsing core pin.
 */
export function KutubLogoMark({
  size = 32,
  variant = "dark",
  className = "",
  decorative = false,
}: KutubLogoMarkProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = {
    ring: `${rawId}-ring`,
    nL: `${rawId}-nL`,
    nR: `${rawId}-nR`,
    sL: `${rawId}-sL`,
    sR: `${rawId}-sR`,
    wTop: `${rawId}-wTop`,
    eBot: `${rawId}-eBot`,
  };

  const palette =
    variant === "light"
      ? {
          ringStops: ["#2563EB", "#0640E5", "#0B1F5E"] as const,
          northL: ["#FBBF24", "#F59E0B", "#D97706"] as const,
          northR: ["#D97706", "#92400E"] as const,
          southL: ["#3B82F6", "#1D4ED8"] as const,
          southR: ["#1D4ED8", "#0B1F5E"] as const,
          westTop: ["#60A5FA", "#3B82F6"] as const,
          westBot: "#1D4ED8",
          eastTop: "#2563EB",
          eastBot: ["#1E40AF", "#0A1E5E"] as const,
          arcLeft: "#2563EB",
          arcLeftOpacity: 0.4,
          arcRight: "#1E40AF",
          arcRightOpacity: 0.36,
          coreOuter: "#09111F",
          coreOuterStroke: "#DBEAFE",
          coreMid: "#FFFFFF",
          coreInner: "#0640E5",
        }
      : variant === "fullcolor"
      ? {
          ringStops: ["#93C5FD", "#2563EB", "#0640E5"] as const,
          northL: ["#FEF3C7", "#FDE68A", "#F59E0B"] as const,
          northR: ["#FBBF24", "#D97706"] as const,
          southL: ["#93C5FD", "#2563EB"] as const,
          southR: ["#1D4ED8", "#0B2475"] as const,
          westTop: ["#DBEAFE", "#60A5FA"] as const,
          westBot: "#2563EB",
          eastTop: "#3B82F6",
          eastBot: ["#1E40AF", "#0A226B"] as const,
          arcLeft: "#93C5FD",
          arcLeftOpacity: 0.48,
          arcRight: "#60A5FA",
          arcRightOpacity: 0.42,
          coreOuter: "#0B1938",
          coreOuterStroke: "#EFF6FF",
          coreMid: "#EFF6FF",
          coreInner: "#2563EB",
        }
      : {
          ringStops: ["#DBEAFE", "#60A5FA", "#2563EB"] as const,
          northL: ["#FFFBEB", "#FDE68A", "#F59E0B"] as const,
          northR: ["#FDE68A", "#D97706"] as const,
          southL: ["#DBEAFE", "#3B82F6"] as const,
          southR: ["#2563EB", "#1E3A8A"] as const,
          westTop: ["#EFF6FF", "#93C5FD"] as const,
          westBot: "#60A5FA",
          eastTop: "#93C5FD",
          eastBot: ["#2563EB", "#1E3A8A"] as const,
          arcLeft: "#DBEAFE",
          arcLeftOpacity: 0.55,
          arcRight: "#93C5FD",
          arcRightOpacity: 0.5,
          coreOuter: "#09111F",
          coreOuterStroke: "#EFF6FF",
          coreMid: "#FFFFFF",
          coreInner: "#3B82F6",
        };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      className={`kutub-logo-svg shrink-0 overflow-visible ${className}`}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Kutub"}
      aria-hidden={decorative || undefined}
    >
      <defs>
        <linearGradient id={ids.ring} x1="88" y1="112" x2="424" y2="432" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.ringStops[0]} />
          <stop offset="50%" stopColor={palette.ringStops[1]} />
          <stop offset="100%" stopColor={palette.ringStops[2]} />
        </linearGradient>
        <linearGradient id={ids.nL} x1="210" y1="44" x2="256" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.northL[0]} />
          <stop offset="58%" stopColor={palette.northL[1]} />
          <stop offset="100%" stopColor={palette.northL[2]} />
        </linearGradient>
        <linearGradient id={ids.nR} x1="256" y1="44" x2="312" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.northR[0]} />
          <stop offset="100%" stopColor={palette.northR[1]} />
        </linearGradient>
        <linearGradient id={ids.sL} x1="204" y1="256" x2="256" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.southL[0]} />
          <stop offset="100%" stopColor={palette.southL[1]} />
        </linearGradient>
        <linearGradient id={ids.sR} x1="256" y1="256" x2="308" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.southR[0]} />
          <stop offset="100%" stopColor={palette.southR[1]} />
        </linearGradient>
        <linearGradient id={ids.wTop} x1="104" y1="226" x2="256" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.westTop[0]} />
          <stop offset="100%" stopColor={palette.westTop[1]} />
        </linearGradient>
        <linearGradient id={ids.eBot} x1="256" y1="256" x2="408" y2="286" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.eastBot[0]} />
          <stop offset="100%" stopColor={palette.eastBot[1]} />
        </linearGradient>
      </defs>

      {/* Outer Polar Meridian Ring with North Gap */}
      <path
        className="kutub-logo-ring"
        pathLength={100}
        d="M 342 98 A 180 180 0 1 1 170 98"
        stroke={`url(#${ids.ring})`}
        strokeWidth="34"
        strokeLinecap="round"
      />

      {/* Counter-rotating Orbital Telemetry Arcs */}
      <g className="kutub-logo-arc-left">
        <path
          d="M 122 190 A 144 144 0 0 0 188 386"
          stroke={palette.arcLeft}
          strokeOpacity={palette.arcLeftOpacity}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
      <g className="kutub-logo-arc-right">
        <path
          d="M 390 190 A 144 144 0 0 1 324 386"
          stroke={palette.arcRight}
          strokeOpacity={palette.arcRightOpacity}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>

      {/* 4-Axis Polar Compass Rose with Magnetic North Calibration Motion */}
      <g className="kutub-logo-rose">
        <polygon points="104,256 226,226 256,256" fill={`url(#${ids.wTop})`} />
        <polygon points="104,256 256,256 226,286" fill={palette.westBot} />
        <polygon points="408,256 256,256 286,226" fill={palette.eastTop} />
        <polygon points="408,256 286,286 256,256" fill={`url(#${ids.eBot})`} />
        <polygon points="256,408 216,282 256,256" fill={`url(#${ids.sL})`} />
        <polygon points="256,408 256,256 296,282" fill={`url(#${ids.sR})`} />
        <g className="kutub-logo-north">
          <polygon points="256,30 212,230 256,256" fill={`url(#${ids.nL})`} />
          <polygon points="256,30 256,256 300,230" fill={`url(#${ids.nR})`} />
        </g>
      </g>

      {/* Center Chest-Diamond Core Pin */}
      <g className="kutub-logo-core">
        <polygon
          points="256,222 290,256 256,290 222,256"
          fill={palette.coreOuter}
          stroke={palette.coreOuterStroke}
          strokeWidth="4"
        />
        <polygon points="256,236 276,256 256,276 236,256" fill={palette.coreMid} />
        <polygon points="256,245 267,256 256,267 245,256" fill={palette.coreInner} />
      </g>
    </svg>
  );
}
