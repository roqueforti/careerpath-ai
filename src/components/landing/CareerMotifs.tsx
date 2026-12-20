import React from "react";

/**
 * Architectural & EdTech SVG background motifs strictly using the 60-30-10
 * Ruangguru Cyan-Teal (#0C7790 / #E8F6FA), Navy (#082442), and Warm Orange (#C94D00 / #FFF3C4) palette.
 * All motifs are aria-hidden, non-interactive (pointer-events-none), and free of perpetual loops.
 */
export function HeroDecorativeMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Top-right sweeping concentric compass arcs */}
      <svg
        className="absolute -top-24 -right-20 h-[480px] w-[480px] sm:h-[620px] sm:w-[620px]"
        viewBox="0 0 600 600"
        fill="none"
      >
        <circle cx="380" cy="210" r="240" stroke="white" strokeOpacity="0.1" strokeWidth="1.5" />
        <circle
          cx="380"
          cy="210"
          r="185"
          stroke="#FFF3C4"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="8 8"
        />
        <circle cx="380" cy="210" r="125" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
        {/* Warm orange-gold trajectory swoosh */}
        <path
          d="M90 360 C210 210, 340 160, 560 95"
          stroke="#FFF3C4"
          strokeOpacity="0.28"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M140 420 C260 280, 390 230, 575 180"
          stroke="#E8F6FA"
          strokeOpacity="0.16"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />
        {/* Crisp geometric compass diamonds */}
        <path d="M168 118 L175 128 L185 135 L175 142 L168 152 L161 142 L151 135 L161 128 Z" fill="#FFF3C4" fillOpacity="0.45" />
        <path d="M510 330 L515 338 L523 343 L515 348 L510 356 L505 348 L497 343 L505 338 Z" fill="white" fillOpacity="0.3" />
        <circle cx="242" cy="86" r="5" fill="#FFF3C4" fillOpacity="0.55" />
        <circle cx="486" cy="402" r="4" stroke="white" strokeOpacity="0.4" strokeWidth="2" />
      </svg>

      {/* Bottom-left diagonal pill stripes & orbital rings */}
      <svg
        className="absolute -bottom-14 -left-16 h-[320px] w-[420px]"
        viewBox="0 0 420 320"
        fill="none"
      >
        <circle cx="95" cy="245" r="150" stroke="white" strokeOpacity="0.09" strokeWidth="2" />
        <circle cx="95" cy="245" r="95" stroke="#E8F6FA" strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="6 6" />
        <rect x="-12" y="138" width="120" height="22" rx="11" transform="rotate(-24 -12 138)" fill="white" fillOpacity="0.08" />
        <rect x="26" y="182" width="84" height="14" rx="7" transform="rotate(-24 26 182)" fill="#FFF3C4" fillOpacity="0.22" />
        <path d="M235 232 h14 M242 225 v14" stroke="white" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* Subtle bottom curved wave bridging into the floating metrics bar */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full h-10 sm:h-14 text-white"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path
          d="M0,48 C280,82 540,12 880,44 C1120,66 1300,48 1440,24 L1440,80 L0,80 Z"
          fillOpacity="0.14"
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
 * Warm Cream (#FFF7E6) statement band subtle book-arc & angular ribbon motif.
 */
export function WarmCreamPrincipleMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute right-0 top-1/2 -translate-y-1/2 h-48 w-72 text-[#C94D00]"
        viewBox="0 0 280 200"
        fill="none"
      >
        <circle cx="230" cy="100" r="115" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.5" />
        <circle cx="230" cy="100" r="78" stroke="#0C7790" strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="6 6" />
        <path
          d="M90 155 C140 120, 175 75, 255 45"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M168 38 L173 45 L180 50 L173 55 L168 62 L163 55 L156 50 L163 45 Z" fill="currentColor" fillOpacity="0.22" />
      </svg>
      <svg
        className="hidden sm:block absolute -left-8 bottom-0 h-28 w-44 text-[#0C7790]"
        viewBox="0 0 180 120"
        fill="none"
      >
        <rect x="8" y="64" width="76" height="12" rx="6" transform="rotate(-18 8 64)" fill="currentColor" fillOpacity="0.09" />
        <rect x="24" y="88" width="52" height="8" rx="4" transform="rotate(-18 24 88)" fill="#C94D00" fillOpacity="0.14" />
      </svg>
    </div>
  );
}

/**
 * Flowing diagonal horizon & trajectory SVG lines for light sections (#FFFFFF / #F5F9FC).
 */
export function OpenCanvasContourMotif({ variant = "teal" }: { variant?: "teal" | "journey" }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {variant === "teal" ? (
        <>
          <svg
            className="absolute -top-16 right-0 h-[420px] w-[520px] text-[#0C7790]"
            viewBox="0 0 520 420"
            fill="none"
          >
            <path
              d="M80 -20 C190 95, 310 115, 540 65"
              stroke="currentColor"
              strokeOpacity="0.09"
              strokeWidth="2"
            />
            <path
              d="M130 -20 C240 125, 360 155, 540 115"
              stroke="#C94D00"
              strokeOpacity="0.11"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <circle cx="435" cy="95" r="110" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.5" />
          </svg>
          <svg
            className="absolute bottom-0 left-0 h-56 w-64 text-[#0C7790]"
            viewBox="0 0 260 220"
            fill="none"
          >
            <circle cx="30" cy="195" r="120" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1.5" />
            <circle cx="30" cy="195" r="76" stroke="#C94D00" strokeOpacity="0.09" strokeWidth="1.5" strokeDasharray="4 6" />
          </svg>
        </>
      ) : (
        <svg
          className="absolute right-0 bottom-0 h-[280px] w-[640px] text-[#0C7790]"
          viewBox="0 0 640 280"
          fill="none"
        >
          {/* Ascending stepped trajectory silhouette for L1-L4 */}
          <path
            d="M40 250 L170 250 L170 195 L310 195 L310 135 L460 135 L460 75 L620 75"
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="2"
          />
          <path
            d="M80 235 C220 205, 350 130, 585 48"
            stroke="#C94D00"
            strokeOpacity="0.14"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <circle cx="585" cy="48" r="6" fill="#C94D00" fillOpacity="0.24" />
        </svg>
      )}
    </div>
  );
}

/**
 * Geometric corner waves & trajectory lines for gradient CTA banners & dashboard panels.
 */
export function BannerGeometricMotif() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="absolute -right-12 -top-12 h-72 w-96"
        viewBox="0 0 380 280"
        fill="none"
      >
        <circle cx="290" cy="80" r="145" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />
        <circle cx="290" cy="80" r="95" stroke="#FFF3C4" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 6" />
        <path d="M90 220 C175 130, 260 110, 370 50" stroke="#FFF3C4" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
        <path d="M126 78 L131 85 L138 90 L131 95 L126 102 L121 95 L114 90 L121 85 Z" fill="#FFF3C4" fillOpacity="0.45" />
      </svg>
      <svg
        className="hidden sm:block absolute -left-8 -bottom-8 h-40 w-56"
        viewBox="0 0 220 160"
        fill="none"
      >
        <rect x="8" y="88" width="96" height="14" rx="7" transform="rotate(-22 8 88)" fill="white" fillOpacity="0.09" />
        <rect x="34" y="116" width="66" height="10" rx="5" transform="rotate(-22 34 116)" fill="#FFF3C4" fillOpacity="0.22" />
      </svg>
    </div>
  );
}
