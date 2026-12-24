"use client";

import React from "react";

export function IllustrationHeroStudents({ className = "w-full max-w-md h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 360" fill="none" className={className} aria-hidden="true">
      <circle cx="240" cy="180" r="154" fill="#EFF6FF" />
      <circle cx="240" cy="180" r="122" fill="#DBEAFE" fillOpacity="0.65" />
      {/* Architectural backdrop cards */}
      <rect x="44" y="68" width="128" height="72" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="70" cy="96" r="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
      <path d="M66 96l3 3 6-6" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="92" y="88" width="60" height="7" rx="3.5" fill="#172554" />
      <rect x="92" y="102" width="44" height="5" rx="2.5" fill="#94A3B8" />
      <rect x="60" y="120" width="94" height="6" rx="3" fill="#E2E8F0" />
      <rect x="60" y="120" width="68" height="6" rx="3" fill="#0D9488" />

      <rect x="304" y="218" width="132" height="74" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="320" y="234" width="38" height="16" rx="8" fill="#EFF6FF" />
      <text x="339" y="245" textAnchor="middle" fill="#2563EB" fontSize="9" fontWeight="700">L3</text>
      <rect x="366" y="238" width="54" height="6" rx="3" fill="#172033" />
      <rect x="320" y="260" width="98" height="5" rx="2.5" fill="#64748B" fillOpacity="0.4" />
      <rect x="320" y="272" width="76" height="5" rx="2.5" fill="#2563EB" fillOpacity="0.7" />

      {/* Student 1 (Male in clean white shirt + navy vest/blazer) */}
      <g>
        <path d="M168 320c0-46 28-76 62-76s62 30 62 76H168z" fill="#172554" />
        <path d="M214 244l16 32 16-32" fill="#FFFFFF" />
        <path d="M226 254h8l2 22-6 8-6-8 2-22z" fill="#2563EB" />
        <circle cx="230" cy="198" r="34" fill="#F3C6A5" />
        <path d="M196 192c4-28 24-40 42-36 16 3 26 14 26 32-8-10-20-12-34-10-14 2-24 8-34 14z" fill="#172554" />
        <circle cx="218" cy="198" r="3" fill="#172033" />
        <circle cx="242" cy="198" r="3" fill="#172033" />
        <path d="M221 212c5 5 13 5 18 0" stroke="#9A5B3C" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Student 2 (Female student holding folder) */}
      <g>
        <path d="M266 320c0-38 22-62 50-62s50 24 50 62H266z" fill="#2563EB" />
        <circle cx="316" cy="218" r="28" fill="#F5CFB3" />
        <path d="M286 220c0-26 14-40 32-40s30 14 30 38c-8-12-18-16-32-15-12 1-22 6-30 17z" fill="#1E293B" />
        <circle cx="307" cy="219" r="2.6" fill="#172033" />
        <circle cx="325" cy="219" r="2.6" fill="#172033" />
        <path d="M310 230c4 4 10 4 14 0" stroke="#9A5B3C" strokeWidth="2" strokeLinecap="round" />
        <rect x="276" y="276" width="52" height="44" rx="8" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
        <rect x="286" y="290" width="32" height="5" rx="2.5" fill="#2563EB" />
        <rect x="286" y="301" width="24" height="4" rx="2" fill="#94A3B8" />
      </g>

      {/* Compass Star Emblem */}
      <circle cx="132" cy="240" r="24" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="2" />
      <polygon points="132,223 137,236 149,240 137,244 132,257 127,244 115,240 127,236" fill="#2563EB" />
      <circle cx="132" cy="240" r="4" fill="#D97706" />
    </svg>
  );
}

export function IllustrationMentorPair({ className = "w-full max-w-sm h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 380 300" fill="none" className={className} aria-hidden="true">
      <circle cx="190" cy="152" r="126" fill="#EFF6FF" />
      <rect x="52" y="198" width="276" height="22" rx="11" fill="#DBEAFE" />
      {/* Mentor figure */}
      <path d="M126 266c0-46 28-72 64-72s64 26 64 72H126z" fill="#172554" />
      <path d="M174 194l16 28 16-28" fill="#FFFFFF" />
      <circle cx="190" cy="144" r="34" fill="#F2C3A0" />
      <path d="M156 138c6-26 24-34 38-32 16 2 28 14 30 32-12-10-22-12-34-11-12 1-24 4-34 11z" fill="#0F172A" />
      <rect x="171" y="138" width="15" height="11" rx="4" stroke="#172033" strokeWidth="2.2" fill="#FFFFFF" fillOpacity="0.3" />
      <rect x="194" y="138" width="15" height="11" rx="4" stroke="#172033" strokeWidth="2.2" fill="#FFFFFF" fillOpacity="0.3" />
      <line x1="186" y1="143" x2="194" y2="143" stroke="#172033" strokeWidth="2.2" />
      <path d="M181 160c5 4 13 4 18 0" stroke="#9A5B3C" strokeWidth="2.2" strokeLinecap="round" />

      {/* Verified badge floating */}
      <rect x="242" y="54" width="102" height="46" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="264" cy="77" r="10" fill="#CCFBF1" />
      <path d="M259 77l3 3 6-6" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="282" y="70" width="48" height="5" rx="2.5" fill="#172033" />
      <rect x="282" y="81" width="36" height="4" rx="2" fill="#64748B" />
    </svg>
  );
}

export function IllustrationPortfolioTrophy({ className = "w-full max-w-sm h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 280" fill="none" className={className} aria-hidden="true">
      <circle cx="180" cy="144" r="118" fill="#EFF6FF" />
      {/* Certificate & Skill Card */}
      <rect x="196" y="72" width="124" height="148" rx="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="222" cy="102" r="12" fill="#EFF6FF" />
      <path d="M217 102l3 3 7-7" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="242" y="96" width="60" height="6" rx="3" fill="#172033" />
      <rect x="242" y="108" width="42" height="4" rx="2" fill="#94A3B8" />
      <rect x="212" y="132" width="90" height="6" rx="3" fill="#E2E8F0" />
      <rect x="212" y="132" width="70" height="6" rx="3" fill="#2563EB" />
      <rect x="212" y="150" width="90" height="6" rx="3" fill="#E2E8F0" />
      <rect x="212" y="150" width="52" height="6" rx="3" fill="#0D9488" />
      <rect x="212" y="176" width="92" height="24" rx="8" fill="#EFF6FF" />
      <text x="258" y="191" textAnchor="middle" fill="#2563EB" fontSize="9.5" fontWeight="700">VERIFIED</text>

      {/* Trophy Cup */}
      <path d="M84 90h84v44c0 24-18 44-42 44s-42-20-42-44V90z" fill="#F59E0B" />
      <path d="M84 102H68c0 20 8 32 16 34M168 102h16c0 20-8 32-16 34" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
      <rect x="118" y="176" width="16" height="26" fill="#D97706" />
      <rect x="96" y="200" width="60" height="14" rx="6" fill="#172554" />
      <polygon points="126,112 131,122 142,123 134,131 136,142 126,136 116,142 118,131 110,123 121,122" fill="#FEF3C7" />
    </svg>
  );
}

export function IllustrationRiasecExploration({ className = "w-full max-w-xs h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 220" fill="none" className={className} aria-hidden="true">
      <circle cx="140" cy="110" r="90" fill="#EFF6FF" />
      <circle cx="140" cy="110" r="56" stroke="#BFDBFE" strokeWidth="2" strokeDasharray="5 5" />
      {[
        { cx: 140, cy: 40, color: "#2563EB", label: "R" },
        { cx: 202, cy: 74, color: "#0D9488", label: "I" },
        { cx: 202, cy: 146, color: "#D97706", label: "A" },
        { cx: 140, cy: 180, color: "#2563EB", label: "S" },
        { cx: 78, cy: 146, color: "#172554", label: "E" },
        { cx: 78, cy: 74, color: "#0D9488", label: "C" },
      ].map((n) => (
        <g key={n.label}>
          <line x1="140" y1="110" x2={n.cx} y2={n.cy} stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx={n.cx} cy={n.cy} r="17" fill="#FFFFFF" stroke={n.color} strokeWidth="2" />
          <text x={n.cx} y={n.cy + 4} textAnchor="middle" fill={n.color} fontSize="11" fontWeight="700">
            {n.label}
          </text>
        </g>
      ))}
      <circle cx="140" cy="110" r="24" fill="#2563EB" />
      <text x="140" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">RIASEC</text>
    </svg>
  );
}

export function IllustrationIdpRoadmap({ className = "w-full max-w-xs h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 220" fill="none" className={className} aria-hidden="true">
      <circle cx="130" cy="110" r="88" fill="#EFF6FF" />
      <rect x="64" y="34" width="132" height="156" rx="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="98" y="24" width="64" height="20" rx="10" fill="#2563EB" />
      <circle cx="92" cy="76" r="10" fill="#CCFBF1" />
      <path d="M87 76l3 3 6-6" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="112" y="72" width="64" height="6" rx="3" fill="#172033" />
      <circle cx="92" cy="112" r="10" fill="#DBEAFE" />
      <circle cx="92" cy="112" r="4" fill="#2563EB" />
      <rect x="112" y="108" width="60" height="6" rx="3" fill="#2563EB" />
      <circle cx="92" cy="148" r="10" fill="#FEF3C7" />
      <circle cx="92" cy="148" r="4" fill="#D97706" />
      <rect x="112" y="144" width="52" height="6" rx="3" fill="#94A3B8" />
    </svg>
  );
}

export function IllustrationForgotMail({ className = "w-28 h-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} aria-hidden="true">
      <circle cx="70" cy="70" r="62" fill="#EFF6FF" />
      <rect x="28" y="46" width="84" height="54" rx="12" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
      <path d="M30 50l40 28 40-28" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="102" cy="46" r="14" fill="#2563EB" />
      <path d="M97 46l3.5 3.5L108 42" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
