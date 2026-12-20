import React from "react";

/**
 * Hero backdrop motif: subtle topographic compass quadrants & orbital meridian arcs.
 */
export function HeroCompassWaveMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute -top-24 -right-20 h-[520px] w-[520px] text-[#115E3F]"
        viewBox="0 0 520 520"
        fill="none"
      >
        <circle cx="340" cy="180" r="210" stroke="currentColor" strokeOpacity="0.11" strokeWidth="1.5" />
        <circle
          cx="340"
          cy="180"
          r="148"
          stroke="#D97706"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <path d="M340 24 V336 M184 180 H496" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" />
        <path
          d="M340 105 L351 169 L415 180 L351 191 L340 255 L329 191 L265 180 L329 169 Z"
          fill="#D97706"
          fillOpacity="0.12"
        />
      </svg>

      <svg
        className="absolute -left-16 bottom-6 h-56 w-72 text-[#115E3F]"
        viewBox="0 0 280 220"
        fill="none"
      >
        <path d="M12 180 Q 110 120 240 165" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
        <path d="M24 202 Q 130 148 255 188" stroke="#D97706" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="4 6" />
        <circle cx="118" cy="148" r="4" fill="#D97706" fillOpacity="0.28" />
      </svg>
    </div>
  );
}

/**
 * About section motif: cross-stage ledger lines with verified node waypoint.
 */
export function AboutLedgerGridMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute left-0 bottom-0 h-44 w-64 text-[#115E3F]"
        viewBox="0 0 260 180"
        fill="none"
      >
        <line x1="20" y1="60" x2="210" y2="60" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1.5" />
        <line x1="20" y1="100" x2="175" y2="100" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1.5" />
        <line x1="20" y1="140" x2="230" y2="140" stroke="#D97706" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="5 5" />
        <rect x="206" y="54" width="12" height="12" rx="2" transform="rotate(45 212 60)" fill="#D97706" fillOpacity="0.24" />
        <circle cx="175" cy="100" r="4" fill="currentColor" fillOpacity="0.18" />
      </svg>
    </div>
  );
}

/**
 * 5-Module Pipeline motif: asymmetric 5-node pentagon ring.
 */
export function FiveStageCycleMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute -right-8 top-4 h-72 w-72 text-[#115E3F]"
        viewBox="0 0 280 280"
        fill="none"
      >
        <polygon
          points="140,24 250,104 208,234 72,234 30,104"
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeWidth="1.5"
        />
        <polygon
          points="140,62 214,116 186,204 94,204 66,116"
          stroke="#D97706"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <circle cx="140" cy="24" r="4.5" fill="currentColor" fillOpacity="0.22" />
        <circle cx="250" cy="104" r="4.5" fill="currentColor" fillOpacity="0.22" />
        <circle cx="208" cy="234" r="5" fill="#D97706" fillOpacity="0.34" />
        <circle cx="72" cy="234" r="4.5" fill="currentColor" fillOpacity="0.22" />
        <circle cx="30" cy="104" r="4.5" fill="currentColor" fillOpacity="0.22" />
      </svg>
    </div>
  );
}

/**
 * Map section motif: subtle cartographic meridian & taxonomy reticle.
 */
export function MapCoordinateMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-6 top-6 h-40 w-56 text-[#115E3F]"
        viewBox="0 0 220 160"
        fill="none"
      >
        <path d="M20 80 H200 M110 15 V145" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.25" />
        <circle cx="110" cy="80" r="44" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.25" />
        <circle cx="110" cy="80" r="22" stroke="#D97706" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="3 4" />
        <circle cx="154" cy="80" r="3.5" fill="#D97706" fillOpacity="0.35" />
      </svg>
    </div>
  );
}

/**
 * Maturity L1-L4 motif: ascending 4-tier stepped staircase track.
 */
export function MaturityStepsMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-0 bottom-0 h-56 w-[480px] text-[#115E3F]"
        viewBox="0 0 480 220"
        fill="none"
      >
        <path
          d="M20 205 H125 V158 H235 V110 H350 V62 H465"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="2"
        />
        <path
          d="M55 186 H145 V139 H255 V91 H370 V43 H465"
          stroke="#D97706"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <circle cx="465" cy="43" r="5" fill="#D97706" fillOpacity="0.34" />
      </svg>
    </div>
  );
}

/**
 * Mentoring section motif: dual converging AI + Human trajectory arcs.
 */
export function MentoringWaveMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute -left-8 top-8 h-52 w-64 text-[#115E3F]"
        viewBox="0 0 260 200"
        fill="none"
      >
        <path d="M10 40 C90 40, 130 100, 220 100" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
        <path d="M10 160 C90 160, 130 100, 220 100" stroke="#D97706" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="4 5" />
        <circle cx="220" cy="100" r="6" fill="#D97706" fillOpacity="0.28" />
      </svg>
    </div>
  );
}

/**
 * Institutional callout motif: clean rectilinear architectural columns.
 */
export function InstitutionArchitecturalMotif() {
  return (
    <div
      className="pointer-events-none absolute right-0 top-0 bottom-0 w-56 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg className="h-full w-full text-[#115E3F]" viewBox="0 0 220 160" fill="none">
        <rect x="88" y="34" width="28" height="116" rx="4" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
        <rect x="126" y="18" width="32" height="132" rx="4" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" />
        <rect x="168" y="52" width="26" height="98" rx="4" stroke="#D97706" strokeOpacity="0.28" strokeWidth="1.5" />
        <line x1="74" y1="150" x2="206" y2="150" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/**
 * Closing CTA motif: layered angled geometric horizon folds with gold crest beam.
 */
export function ClosingElevationMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-0 bottom-0 h-full w-80 sm:w-[460px]"
        viewBox="0 0 460 220"
        preserveAspectRatio="none"
        fill="none"
      >
        <polygon points="150,220 310,36 460,145 460,220" fill="#FFFFFF" fillOpacity="0.06" />
        <polygon points="240,220 385,72 460,175 460,220" fill="#FEF3C7" fillOpacity="0.12" />
        <polyline
          points="195,180 285,84 350,126 435,36"
          stroke="#F59E0B"
          strokeOpacity="0.55"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * Compact 4-bar career stage mark for internal Dashboard header card.
 */
export function DashboardStageBarsMotif() {
  return (
    <div
      className="pointer-events-none absolute right-5 bottom-0 overflow-hidden select-none hidden sm:block"
      aria-hidden="true"
    >
      <svg className="h-24 w-40 text-[#115E3F]" viewBox="0 0 160 96" fill="none">
        <rect x="20" y="64" width="22" height="32" rx="4" fill="currentColor" fillOpacity="0.1" />
        <rect x="52" y="48" width="22" height="48" rx="4" fill="currentColor" fillOpacity="0.13" />
        <rect x="84" y="32" width="22" height="64" rx="4" fill="currentColor" fillOpacity="0.16" />
        <rect x="116" y="14" width="22" height="82" rx="4" fill="#D97706" fillOpacity="0.24" />
      </svg>
    </div>
  );
}
