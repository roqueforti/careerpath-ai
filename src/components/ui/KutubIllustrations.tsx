"use client";

import React from "react";

/**
 * 01. Landing Hero — Smiling Indonesian student duo in modern light classroom setting
 * matching Frame 1 visual composition.
 */
export function IllustrationHeroStudents({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 540 400" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="heroSky" x1="0" y1="0" x2="540" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0EEFF" />
          <stop offset="60%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id="blazerNavy" x1="170" y1="220" x2="300" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <linearGradient id="blazerCobalt" x1="310" y1="240" x2="450" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Sunlit window architectural backdrop */}
      <rect width="540" height="400" rx="28" fill="url(#heroSky)" />
      <rect x="34" y="34" width="150" height="220" rx="16" fill="#FFFFFF" fillOpacity="0.65" />
      <rect x="200" y="34" width="160" height="220" rx="16" fill="#FFFFFF" fillOpacity="0.5" />
      <rect x="376" y="34" width="130" height="220" rx="16" fill="#FFFFFF" fillOpacity="0.6" />
      <circle cx="430" cy="96" r="46" fill="#93C5FD" fillOpacity="0.3" />
      <path d="M0 320 Q 160 270 330 315 T 540 295 L 540 400 L 0 400 Z" fill="#FFFFFF" fillOpacity="0.45" />

      {/* Student 1 (Young man in crisp white shirt + navy blazer) */}
      <g>
        {/* Neck & Shoulders */}
        <path d="M120 400 C124 318 164 274 226 274 C288 274 328 318 332 400 Z" fill="url(#blazerNavy)" />
        <path d="M196 274 L226 346 L256 274 Z" fill="#FFFFFF" />
        <path d="M218 286 H234 L238 330 L226 346 L214 330 Z" fill="#2563EB" />
        {/* Lapels */}
        <path d="M196 274 L182 320 L216 350 L226 346 Z" fill="#172554" />
        <path d="M256 274 L270 320 L236 350 L226 346 Z" fill="#172554" />
        <rect x="211" y="246" width="30" height="34" rx="14" fill="#EAC09E" />
        {/* Head */}
        <circle cx="226" cy="200" r="52" fill="#F2CAA7" />
        {/* Hair */}
        <path
          d="M174 194 C174 150 202 132 232 134 C264 136 280 156 278 192 C270 172 254 162 228 162 C202 162 186 174 174 194 Z"
          fill="#1E293B"
        />
        {/* Face features */}
        <path d="M197 184 Q206 179 214 183" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M238 183 Q246 179 255 184" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="206" cy="197" r="4.5" fill="#172033" />
        <circle cx="246" cy="197" r="4.5" fill="#172033" />
        <circle cx="207.5" cy="195.5" r="1.4" fill="#FFFFFF" />
        <circle cx="247.5" cy="195.5" r="1.4" fill="#FFFFFF" />
        <path d="M210 218 Q226 232 242 218" stroke="#9A5B3C" strokeWidth="3.4" strokeLinecap="round" fill="#FFFFFF" />
      </g>

      {/* Student 2 (Smiling female student holding folder/tablet) */}
      <g>
        <path d="M286 400 C290 330 326 292 378 292 C430 292 464 330 468 400 Z" fill="url(#blazerCobalt)" />
        <path d="M356 292 L378 328 L400 292 Z" fill="#FFFFFF" />
        <rect x="366" y="266" width="24" height="30" rx="12" fill="#ECC3A1" />
        {/* Back hair */}
        <path d="M332 224 C328 272 340 298 354 304 L402 304 C418 296 426 268 422 224 Z" fill="#172554" />
        <circle cx="378" cy="222" r="44" fill="#F5D0B0" />
        <path
          d="M334 218 C334 178 358 164 380 164 C404 164 422 182 422 216 C408 196 392 188 372 190 C354 192 342 204 334 218 Z"
          fill="#1E293B"
        />
        <circle cx="362" cy="220" r="3.8" fill="#172033" />
        <circle cx="394" cy="220" r="3.8" fill="#172033" />
        <circle cx="363.2" cy="218.5" r="1.2" fill="#FFFFFF" />
        <circle cx="395.2" cy="218.5" r="1.2" fill="#FFFFFF" />
        <path d="M366 238 Q378 249 390 238" stroke="#9A5B3C" strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* Folder/Tablet */}
        <rect x="318" y="336" width="96" height="64" rx="10" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
        <rect x="334" y="352" width="48" height="7" rx="3.5" fill="#2563EB" />
        <rect x="334" y="366" width="62" height="5" rx="2.5" fill="#CBD5E1" />
        <rect x="334" y="378" width="44" height="5" rx="2.5" fill="#0D9488" />
      </g>

      {/* Clean floating UI indicator badges mirroring crisp EdTech style */}
      <g>
        <rect x="44" y="48" width="154" height="64" rx="16" fill="#FFFFFF" stroke="#DCE7F7" strokeWidth="1.5" />
        <circle cx="72" cy="80" r="14" fill="#EFF6FF" />
        <path d="M66 80 L70 84 L79 75" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="96" y="70" width="84" height="8" rx="4" fill="#172554" />
        <rect x="96" y="84" width="60" height="6" rx="3" fill="#94A3B8" />
      </g>

      <g>
        <rect x="360" y="48" width="142" height="54" rx="14" fill="#FFFFFF" stroke="#DCE7F7" strokeWidth="1.5" />
        <circle cx="384" cy="75" r="11" fill="#CCFBF1" />
        <polygon points="384,68 386.5,73 391.5,75 386.5,77 384,82 381.5,77 376.5,75 381.5,73" fill="#0D9488" />
        <rect x="404" y="67" width="76" height="7" rx="3.5" fill="#172033" />
        <rect x="404" y="79" width="54" height="5" rx="2.5" fill="#2563EB" fillOpacity="0.65" />
      </g>
    </svg>
  );
}

/**
 * 02. Minat & Lingkar Kesiapan — Multi-ring concentric RIASEC arc visualization
 * matching Frame 2.
 */
export function IllustrationConcentricRiasec({
  activeColor = "#2563EB",
  className = "w-full max-w-[260px] h-auto",
}: {
  activeColor?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 260 260" fill="none" className={className} aria-hidden="true">
      <circle cx="130" cy="130" r="116" fill="#EFF6FF" />
      {/* Background guide rings */}
      <circle cx="130" cy="130" r="102" stroke="#DBEAFE" strokeWidth="16" />
      <circle cx="130" cy="130" r="80" stroke="#E0E7FF" strokeWidth="16" />
      <circle cx="130" cy="130" r="58" stroke="#E2E8F0" strokeWidth="16" />
      <circle cx="130" cy="130" r="36" stroke="#CCFBF1" strokeWidth="14" />

      {/* Active colored concentric arcs */}
      <circle
        cx="130"
        cy="130"
        r="102"
        stroke="#2563EB"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray="641"
        strokeDashoffset="150"
        transform="rotate(-95 130 130)"
      />
      <circle
        cx="130"
        cy="130"
        r="80"
        stroke="#6366F1"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray="502"
        strokeDashoffset="145"
        transform="rotate(-55 130 130)"
      />
      <circle
        cx="130"
        cy="130"
        r="58"
        stroke="#0D9488"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray="364"
        strokeDashoffset="110"
        transform="rotate(-120 130 130)"
      />
      <circle
        cx="130"
        cy="130"
        r="36"
        stroke={activeColor}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray="226"
        strokeDashoffset="78"
        transform="rotate(-25 130 130)"
      />
      <circle cx="130" cy="130" r="20" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="2" />
      <circle cx="130" cy="130" r="7" fill="#2563EB" />
    </svg>
  );
}

/**
 * 03. Modul Pipeline — Clean illustrated visual tile for each stage card matching Frame 3.
 */
export function IllustrationPipelineTile({
  stage,
  className = "w-full h-24",
}: {
  stage: 1 | 2 | 3 | 4 | 5;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 180 110" fill="none" className={className} aria-hidden="true">
      <rect width="180" height="110" rx="14" fill="#EFF6FF" />
      {stage === 1 && (
        <g>
          <circle cx="90" cy="55" r="34" fill="#DBEAFE" />
          <circle cx="90" cy="46" r="14" fill="#2563EB" />
          <path d="M64 86 C68 68 78 64 90 64 C102 64 112 68 116 86 Z" fill="#172554" />
          <circle cx="128" cy="34" r="12" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
          <path d="M123 34 L126.5 37.5 L133 31" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {stage === 2 && (
        <g>
          <rect x="42" y="20" width="96" height="70" rx="10" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
          <circle cx="90" cy="55" r="22" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <polygon points="90,41 96,55 90,69 84,55" fill="#2563EB" />
          <circle cx="90" cy="55" r="3.5" fill="#FFFFFF" />
        </g>
      )}
      {stage === 3 && (
        <g>
          <rect x="46" y="18" width="88" height="74" rx="10" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
          <circle cx="64" cy="40" r="6" fill="#0D9488" />
          <rect x="78" y="37" width="42" height="6" rx="3" fill="#172554" />
          <circle cx="64" cy="58" r="6" fill="#2563EB" />
          <rect x="78" y="55" width="38" height="6" rx="3" fill="#2563EB" />
          <circle cx="64" cy="76" r="6" fill="#D97706" />
          <rect x="78" y="73" width="32" height="6" rx="3" fill="#94A3B8" />
        </g>
      )}
      {stage === 4 && (
        <g>
          <rect x="38" y="22" width="104" height="66" rx="12" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
          <circle cx="70" cy="55" r="18" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <path d="M63 55 L68 60 L78 50" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="96" y="43" width="34" height="6" rx="3" fill="#172554" />
          <rect x="96" y="55" width="28" height="5" rx="2.5" fill="#2563EB" />
          <rect x="96" y="66" width="22" height="5" rx="2.5" fill="#0D9488" />
        </g>
      )}
      {stage === 5 && (
        <g>
          <circle cx="90" cy="55" r="34" fill="#DBEAFE" />
          <rect x="58" y="38" width="64" height="42" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
          <path d="M78 38 V31 C78 28.8 79.8 27 82 27 H98 C100.2 27 102 28.8 102 31 V38" stroke="#2563EB" strokeWidth="2" />
          <path d="M58 55 H122" stroke="#DBEAFE" strokeWidth="2" />
          <rect x="85" y="51" width="10" height="8" rx="2" fill="#2563EB" />
        </g>
      )}
    </svg>
  );
}

/**
 * 05. Ekosistem Mentor — Framed portrait illustration of a friendly Indonesian mentor
 * on sky-blue backdrop matching Frame 5.
 */
export function IllustrationMentorPair({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 320" fill="none" className={className} aria-hidden="true">
      <rect width="400" height="320" rx="24" fill="#DCEBFE" />
      <circle cx="200" cy="145" r="118" fill="#EFF6FF" fillOpacity="0.6" />

      {/* Mentor Shoulders & Blazer */}
      <path d="M98 320 C106 236 146 202 200 202 C254 202 294 236 302 320 Z" fill="#172554" />
      <path d="M172 202 L200 256 L228 202 Z" fill="#FFFFFF" />
      <path d="M192 214 H208 L211 246 L200 256 L189 246 Z" fill="#2563EB" />
      <rect x="184" y="176" width="32" height="34" rx="14" fill="#E8BD9B" />

      {/* Head */}
      <circle cx="200" cy="130" r="52" fill="#F2CAA7" />
      <path
        d="M148 124 C148 80 176 62 204 64 C236 66 254 88 252 124 C240 104 222 94 200 94 C178 94 162 104 148 124 Z"
        fill="#0F172A"
      />
      {/* Glasses */}
      <rect x="167" y="120" width="26" height="19" rx="6" stroke="#172033" strokeWidth="3" fill="#FFFFFF" fillOpacity="0.25" />
      <rect x="207" y="120" width="26" height="19" rx="6" stroke="#172033" strokeWidth="3" fill="#FFFFFF" fillOpacity="0.25" />
      <line x1="193" y1="129" x2="207" y2="129" stroke="#172033" strokeWidth="3" />
      <circle cx="180" cy="129.5" r="3.5" fill="#172033" />
      <circle cx="220" cy="129.5" r="3.5" fill="#172033" />
      <path d="M185 152 Q200 165 215 152" stroke="#9A5B3C" strokeWidth="3.2" strokeLinecap="round" fill="#FFFFFF" />

      {/* Floating verified badge */}
      <rect x="266" y="34" width="106" height="46" rx="14" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
      <circle cx="288" cy="57" r="10" fill="#CCFBF1" />
      <path d="M283.5 57 L286.5 60 L292.5 54" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="305" y="50" width="52" height="6" rx="3" fill="#172554" />
      <rect x="305" y="61" width="38" height="4.5" rx="2" fill="#64748B" />
    </svg>
  );
}

/**
 * 06. Closing / Portfolio — Celebratory golden trophy + certificates + stars
 * matching Frame 6.
 */
export function IllustrationPortfolioTrophy({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 380 290" fill="none" className={className} aria-hidden="true">
      <rect width="380" height="290" rx="24" fill="#EBF3FE" />
      <circle cx="190" cy="145" r="112" fill="#DBEAFE" fillOpacity="0.55" />

      {/* Floating cards & certificates */}
      <rect x="214" y="68" width="122" height="154" rx="16" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.8" />
      <circle cx="242" cy="100" r="13" fill="#EFF6FF" />
      <path d="M236.5 100 L240 103.5 L247.5 96" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="263" y="93" width="56" height="7" rx="3.5" fill="#172554" />
      <rect x="263" y="106" width="40" height="5" rx="2.5" fill="#94A3B8" />
      <rect x="232" y="134" width="88" height="7" rx="3.5" fill="#E2E8F0" />
      <rect x="232" y="134" width="66" height="7" rx="3.5" fill="#2563EB" />
      <rect x="232" y="152" width="88" height="7" rx="3.5" fill="#E2E8F0" />
      <rect x="232" y="152" width="54" height="7" rx="3.5" fill="#0D9488" />
      <rect x="232" y="178" width="88" height="26" rx="9" fill="#EFF6FF" />
      <text x="276" y="195" textAnchor="middle" fill="#2563EB" fontSize="10" fontWeight="700">VERIFIED</text>

      {/* Golden Trophy */}
      <path d="M84 82 H178 V134 C178 162 158 184 131 184 C104 184 84 162 84 134 V82 Z" fill="#FBBF24" />
      <path d="M131 82 H178 V134 C178 162 158 184 131 184 V82 Z" fill="#F59E0B" />
      <path d="M84 96 H64 C64 120 74 134 84 136 M178 96 H198 C198 120 188 134 178 136" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
      <rect x="121" y="182" width="20" height="30" fill="#D97706" />
      <rect x="94" y="210" width="74" height="16" rx="7" fill="#172554" />
      <polygon points="131,106 137,118 150,120 140,129 143,142 131,135 119,142 122,129 112,120 125,118" fill="#FEF3C7" />

      {/* Sparkles */}
      <circle cx="58" cy="60" r="6" fill="#60A5FA" />
      <circle cx="336" cy="48" r="5" fill="#FBBF24" />
      <circle cx="50" cy="212" r="4" fill="#0D9488" />
    </svg>
  );
}

/**
 * 08 / 09. Auth Student — Smiling student with laptop on soft sky-blue canvas
 * matching Frames 8 & 9.
 */
export function IllustrationAuthStudent({ className = "w-full max-w-[300px] h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 270" fill="none" className={className} aria-hidden="true">
      <circle cx="160" cy="135" r="118" fill="#DBEAFE" fillOpacity="0.65" />
      {/* Decorative botanical sky leaves */}
      <path d="M58 190 C38 150 56 122 86 142 C76 164 68 178 58 190 Z" fill="#93C5FD" fillOpacity="0.55" />
      <path d="M262 190 C282 150 264 122 234 142 C244 164 252 178 262 190 Z" fill="#93C5FD" fillOpacity="0.55" />

      {/* Student */}
      <path d="M104 220 C108 164 132 142 160 142 C188 142 212 164 216 220 Z" fill="#2563EB" />
      <rect x="148" y="122" width="24" height="24" rx="10" fill="#ECC3A1" />
      <circle cx="160" cy="96" r="34" fill="#F3CBA8" />
      <path d="M126 92 C126 62 146 50 164 52 C184 54 196 68 194 92 C184 78 172 72 158 72 C144 72 134 80 126 92 Z" fill="#172554" />
      <circle cx="149" cy="96" r="3" fill="#172033" />
      <circle cx="171" cy="96" r="3" fill="#172033" />
      <path d="M151 110 Q160 118 169 110" stroke="#9A5B3C" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* Open Laptop & Desk */}
      <rect x="44" y="218" width="232" height="14" rx="7" fill="#BFDBFE" />
      <rect x="108" y="164" width="104" height="58" rx="9" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
      <circle cx="160" cy="193" r="10" fill="#EFF6FF" />
      <circle cx="160" cy="193" r="4" fill="#2563EB" />
    </svg>
  );
}

/**
 * 10. Forgot Password — Clean sky circle with cobalt-checked white envelope.
 */
export function IllustrationForgotMail({ className = "w-28 h-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} aria-hidden="true">
      <circle cx="70" cy="70" r="62" fill="#EFF6FF" />
      <rect x="26" y="44" width="88" height="56" rx="14" fill="#2563EB" />
      <path d="M28 48 L70 78 L112 48" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="42" y="28" width="56" height="32" rx="8" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
      <circle cx="106" cy="42" r="14" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M100.5 42 L104.5 46 L111.5 38.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 12. Assessment RIASEC — Interactive radial personality cluster illustration matching Frame 12.
 */
export function IllustrationRiasecExploration({ className = "w-full max-w-[260px] h-auto" }: { className?: string }) {
  const nodes = [
    { cx: 140, cy: 36, bg: "#DBEAFE", stroke: "#2563EB", label: "R" },
    { cx: 204, cy: 74, bg: "#CCFBF1", stroke: "#0D9488", label: "I" },
    { cx: 204, cy: 148, bg: "#FEF3C7", stroke: "#D97706", label: "A" },
    { cx: 140, cy: 184, bg: "#E0E7FF", stroke: "#4F46E5", label: "S" },
    { cx: 76, cy: 148, bg: "#FCE7F3", stroke: "#DB2777", label: "E" },
    { cx: 76, cy: 74, bg: "#EFF6FF", stroke: "#1E40AF", label: "C" },
  ];
  return (
    <svg viewBox="0 0 280 220" fill="none" className={className} aria-hidden="true">
      <circle cx="140" cy="110" r="92" fill="#EFF6FF" />
      <circle cx="140" cy="110" r="64" stroke="#BFDBFE" strokeWidth="2" strokeDasharray="5 5" />
      {nodes.map((n) => (
        <g key={n.label}>
          <line x1="140" y1="110" x2={n.cx} y2={n.cy} stroke="#CBD5E1" strokeWidth="1.8" />
          <circle cx={n.cx} cy={n.cy} r="20" fill={n.bg} stroke={n.stroke} strokeWidth="2" />
          <text x={n.cx} y={n.cy + 4.5} textAnchor="middle" fill={n.stroke} fontSize="13" fontWeight="800">
            {n.label}
          </text>
        </g>
      ))}
      <circle cx="140" cy="110" r="28" fill="#2563EB" />
      <text x="140" y="114.5" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800">RIASEC</text>
    </svg>
  );
}

/**
 * 14. Rencana Aksi IOP — Clipboard & milestone progress card illustration matching Frame 14.
 */
export function IllustrationIdpRoadmap({ className = "w-full max-w-[240px] h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 230" fill="none" className={className} aria-hidden="true">
      <circle cx="130" cy="115" r="94" fill="#EFF6FF" />
      <rect x="62" y="34" width="136" height="164" rx="18" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
      <rect x="96" y="22" width="68" height="22" rx="11" fill="#2563EB" />
      <circle cx="90" cy="76" r="11" fill="#CCFBF1" />
      <path d="M85 76 L88.5 79.5 L95.5 72.5" stroke="#0D9488" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="112" y="72" width="66" height="7" rx="3.5" fill="#172554" />
      <circle cx="90" cy="114" r="11" fill="#DBEAFE" />
      <circle cx="90" cy="114" r="4.5" fill="#2563EB" />
      <rect x="112" y="110" width="60" height="7" rx="3.5" fill="#2563EB" />
      <circle cx="90" cy="152" r="11" fill="#FEF3C7" />
      <circle cx="90" cy="152" r="4.5" fill="#D97706" />
      <rect x="112" y="148" width="52" height="7" rx="3.5" fill="#94A3B8" />
    </svg>
  );
}

/**
 * 15. Skill Passport — Gold ribbon seal & certificate emblem matching Frame 15.
 */
export function IllustrationPassportSeal({ className = "w-full max-w-[240px] h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 220" fill="none" className={className} aria-hidden="true">
      <circle cx="130" cy="110" r="88" fill="#EFF6FF" />
      <rect x="52" y="42" width="156" height="128" rx="16" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
      <rect x="72" y="64" width="74" height="8" rx="4" fill="#172554" />
      <rect x="72" y="80" width="54" height="6" rx="3" fill="#94A3B8" />
      <rect x="72" y="102" width="84" height="6" rx="3" fill="#2563EB" />
      <rect x="72" y="116" width="66" height="6" rx="3" fill="#0D9488" />
      <rect x="72" y="136" width="62" height="18" rx="9" fill="#EFF6FF" />
      <text x="103" y="148" textAnchor="middle" fill="#2563EB" fontSize="8.5" fontWeight="700">VERIFIED</text>
      {/* Ribbon Badge */}
      <path d="M174 134 L164 176 L180 166 L196 176 L186 134 Z" fill="#2563EB" />
      <circle cx="180" cy="118" r="24" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M172 118 L177.5 123.5 L188 113" stroke="#172554" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 20. Onboarding Kari — Cheerful backpack student waving enthusiastically against soft blue waves
 * matching Frame 20.
 */
export function IllustrationOnboardingStudent({ className = "w-full max-w-[300px] h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 340" fill="none" className={className} aria-hidden="true">
      <circle cx="170" cy="178" r="126" fill="#DBEAFE" fillOpacity="0.65" />
      {/* Backpack */}
      <rect x="106" y="160" width="96" height="106" rx="26" fill="#1E40AF" />
      {/* Body */}
      <path d="M100 328 C106 238 134 202 172 202 C210 202 238 238 244 328 Z" fill="#3B82F6" />
      <path d="M148 202 L172 238 L196 202 Z" fill="#FFFFFF" />
      {/* Raised enthusiastic arm */}
      <path d="M222 236 L258 144 C262 134 276 140 272 152 L242 252 Z" fill="#3B82F6" />
      <circle cx="268" cy="134" r="16" fill="#F2CAA7" />
      {/* Head */}
      <rect x="158" y="176" width="28" height="32" rx="12" fill="#E8BD9B" />
      <circle cx="172" cy="136" r="44" fill="#F4CEAF" />
      <path
        d="M128 132 C128 94 152 78 176 80 C202 82 216 100 214 132 C202 114 188 106 170 106 C152 106 138 116 128 132 Z"
        fill="#1E293B"
      />
      <circle cx="158" cy="136" r="3.8" fill="#172033" />
      <circle cx="186" cy="136" r="3.8" fill="#172033" />
      <path d="M159 154 Q172 167 185 154" stroke="#9A5B3C" strokeWidth="3.2" strokeLinecap="round" fill="#FFFFFF" />
    </svg>
  );
}
