import React from "react";

/**
 * Hero backdrop motif: single asymmetric curved bottom wave + one top-right compass quadrant rose.
 * Intentionally NOT repeated anywhere else on the site.
 */
export function HeroCompassWaveMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute -top-20 -right-16 h-[460px] w-[460px] sm:h-[580px] sm:w-[580px]"
        viewBox="0 0 560 560"
        fill="none"
      >
        <circle cx="380" cy="180" r="220" stroke="white" strokeOpacity="0.1" strokeWidth="1.5" />
        <circle
          cx="380"
          cy="180"
          r="155"
          stroke="#FEF3C7"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <path d="M380 28 V332 M228 180 H532" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
        <path
          d="M380 95 L392 168 L465 180 L392 192 L380 265 L368 192 L295 180 L368 168 Z"
          fill="#FEF3C7"
          fillOpacity="0.12"
        />
      </svg>

      {/* Bottom curved wave bridging cleanly into the floating quick-data strip */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full h-10 sm:h-14 text-white"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path
          d="M0,48 C280,82 540,12 880,44 C1120,66 1300,48 1440,24 L1440,80 L0,80 Z"
          fillOpacity="0.16"
        />
        <path
          d="M0,62 C360,30 720,78 1080,48 C1240,35 1360,42 1440,56 L1440,80 L0,80 Z"
          fillOpacity="0.98"
        />
      </svg>
    </div>
  );
}

/**
 * Statement band motif: subtle editorial oversized quotation watermark + vertical ledger tick.
 * Distinct from hero wave; no circles or stripes.
 */
export function StatementQuoteMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-6 sm:right-16 top-1/2 -translate-y-1/2 h-32 w-40 text-[#C2410C]"
        viewBox="0 0 160 120"
        fill="none"
      >
        <path
          d="M58 26 C38 30 28 46 28 66 H56 V98 H18 V64 C18 32 34 14 58 10 V26 Z M126 26 C106 30 96 46 96 66 H124 V98 H86 V64 C86 32 102 14 126 10 V26 Z"
          fill="currentColor"
          fillOpacity="0.09"
        />
      </svg>
    </div>
  );
}

/**
 * 5-Module Workbench motif: one subtle 5-node pentagon cycle representing Assess -> Map -> Develop -> Prove -> Match.
 */
export function FiveStageCycleMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute -right-8 top-4 h-72 w-72 text-[#1D4ED8]"
        viewBox="0 0 280 280"
        fill="none"
      >
        <polygon
          points="140,24 250,104 208,234 72,234 30,104"
          stroke="currentColor"
          strokeOpacity="0.08"
          strokeWidth="1.5"
        />
        <polygon
          points="140,62 214,116 186,204 94,204 66,116"
          stroke="#C2410C"
          strokeOpacity="0.1"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <circle cx="140" cy="24" r="4" fill="currentColor" fillOpacity="0.16" />
        <circle cx="250" cy="104" r="4" fill="currentColor" fillOpacity="0.16" />
        <circle cx="208" cy="234" r="4" fill="#C2410C" fillOpacity="0.2" />
        <circle cx="72" cy="234" r="4" fill="currentColor" fillOpacity="0.16" />
        <circle cx="30" cy="104" r="4" fill="currentColor" fillOpacity="0.16" />
      </svg>
    </div>
  );
}

/**
 * Maturity L1-L4 motif: ascending 4-tier stepped staircase track silhouette.
 */
export function MaturityStepsMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-0 bottom-0 h-56 w-[480px] text-[#1D4ED8]"
        viewBox="0 0 480 220"
        fill="none"
      >
        <path
          d="M20 205 H125 V158 H235 V110 H350 V62 H465"
          stroke="currentColor"
          strokeOpacity="0.11"
          strokeWidth="2"
        />
        <path
          d="M55 186 H145 V139 H255 V91 H370 V43 H465"
          stroke="#C2410C"
          strokeOpacity="0.13"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
      </svg>
    </div>
  );
}

/**
 * Institutional callout motif: clean rectilinear architectural campus & dashboard grid lines.
 */
export function InstitutionArchitecturalMotif() {
  return (
    <div
      className="pointer-events-none absolute right-0 top-0 bottom-0 w-56 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg className="h-full w-full text-[#1D4ED8]" viewBox="0 0 220 160" fill="none">
        <rect x="88" y="34" width="28" height="116" rx="4" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
        <rect x="126" y="18" width="32" height="132" rx="4" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.5" />
        <rect x="168" y="52" width="26" height="98" rx="4" stroke="#C2410C" strokeOpacity="0.2" strokeWidth="1.5" />
        <line x1="74" y1="150" x2="206" y2="150" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/**
 * Closing CTA motif: layered angled geometric horizon folds (no circles/blobs).
 */
export function ClosingElevationMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-0 bottom-0 h-full w-80 sm:w-[440px]"
        viewBox="0 0 440 220"
        preserveAspectRatio="none"
        fill="none"
      >
        <polygon points="150,220 310,36 440,145 440,220" fill="white" fillOpacity="0.08" />
        <polygon points="240,220 375,78 440,175 440,220" fill="#FEF3C7" fillOpacity="0.14" />
        <polyline
          points="195,180 285,84 345,126 420,42"
          stroke="#FEF3C7"
          strokeOpacity="0.32"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * Compact 4-bar career stage mark for internal Dashboard header card only.
 */
export function DashboardStageBarsMotif() {
  return (
    <div
      className="pointer-events-none absolute right-5 bottom-0 overflow-hidden select-none hidden sm:block"
      aria-hidden="true"
    >
      <svg className="h-24 w-40 text-[#1D4ED8]" viewBox="0 0 160 96" fill="none">
        <rect x="20" y="64" width="22" height="32" rx="4" fill="currentColor" fillOpacity="0.07" />
        <rect x="52" y="48" width="22" height="48" rx="4" fill="currentColor" fillOpacity="0.09" />
        <rect x="84" y="32" width="22" height="64" rx="4" fill="currentColor" fillOpacity="0.11" />
        <rect x="116" y="14" width="22" height="82" rx="4" fill="#C2410C" fillOpacity="0.14" />
      </svg>
    </div>
  );
}
