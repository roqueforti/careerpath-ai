"use client";

import React, { useState } from "react";

export function KoriPenguinSvg({
  step = 3,
  size = 82,
  waveKey = 0,
  onClick,
}: {
  step?: number;
  size?: number;
  waveKey?: string | number;
  onClick?: () => void;
}) {
  const [tapCount, setTapCount] = useState(0);
  const height = Math.round(size * 1.1);

  return (
    <>
      <style>{`
        @keyframes koriPenguinWaveGlobal {
          0%, 100% { transform: rotate(-38deg); }
          20% { transform: rotate(-68deg); }
          40% { transform: rotate(-16deg); }
          60% { transform: rotate(-66deg); }
          80% { transform: rotate(-20deg); }
        }
        @keyframes koriPenguinBobGlobal {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
      `}</style>
      <button
        type="button"
        onClick={() => {
          setTapCount((c) => c + 1);
          onClick?.();
        }}
        aria-label="Kori Penguin Mascot"
        className="shrink-0 cursor-pointer focus:outline-none inline-flex items-center justify-center"
      >
        <svg
          key={`${step}-${waveKey}-${tapCount}`}
          width={size}
          height={height}
          viewBox="0 0 82 90"
          fill="none"
          aria-hidden="true"
          style={{ animation: "koriPenguinBobGlobal 1.1s ease-in-out 2" }}
        >
          <ellipse cx="29" cy="79" rx="8" ry="4.5" fill="#F59E0B" />
          <ellipse cx="53" cy="79" rx="8" ry="4.5" fill="#F59E0B" />
          <ellipse
            cx="63"
            cy="52"
            rx="6"
            ry="13"
            transform="rotate(-16 63 52)"
            fill="#1D4ED8"
          />
          <g
            style={{
              transformOrigin: "20px 44px",
              animation: "koriPenguinWaveGlobal 1.8s ease-in-out 1",
            }}
          >
            <ellipse
              cx="20"
              cy="32"
              rx="6.2"
              ry="13.5"
              fill="#1D4ED8"
              stroke="#93C5FD"
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />
          </g>
          <path d="M39 13 Q42 3 48 9 Q44 13 43 14 Z" fill="#1D4ED8" />
          <rect
            x="17"
            y="12"
            width="48"
            height="66"
            rx="24"
            fill="#0C1E46"
            stroke="#93C5FD"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
          <ellipse cx="41" cy="54" rx="18" ry="18.5" fill="#EFF6FF" />
          <ellipse cx="33" cy="30" rx="10" ry="10.5" fill="#EFF6FF" />
          <ellipse cx="49" cy="30" rx="10" ry="10.5" fill="#EFF6FF" />
          <ellipse cx="26" cy="35" rx="3.8" ry="2.2" fill="#FCA5A5" fillOpacity="0.45" />
          <ellipse cx="56" cy="35" rx="3.8" ry="2.2" fill="#FCA5A5" fillOpacity="0.45" />
          {step === 6 ? (
            <>
              <path d="M29 30 Q33 25 37 30" stroke="#09111F" strokeWidth="2.3" strokeLinecap="round" fill="none" />
              <path d="M45 30 Q49 25 53 30" stroke="#09111F" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <circle cx="33" cy="29" r="3.8" fill="#09111F" />
              <circle cx="49" cy="29" r="3.8" fill="#09111F" />
              <circle cx="34.2" cy="27.8" r="1.3" fill="#EFF6FF" />
              <circle cx="50.2" cy="27.8" r="1.3" fill="#EFF6FF" />
            </>
          )}
          <path d="M36 33 Q41 31 46 33 Q41 40 36 33 Z" fill="#F59E0B" />
          <polygon points="41,49 45,54 41,59 37,54" fill="#1D4ED8" />
          <circle cx="41" cy="54" r="1.4" fill="#FDE68A" />
        </svg>
      </button>
    </>
  );
}

export function KoriLoadingView({
  title = "Kori sedang menyiapkan halamanmu…",
  subtitle = "Menyinkronkan data karier dan progres terbarumu.",
  compact = false,
}: {
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`${
        compact ? "py-14" : "min-h-screen"
      } relative flex items-center justify-center bg-[#09111F] px-4 text-white overflow-hidden`}
    >
      <svg
        className="pointer-events-none absolute top-0 right-0 h-72 w-72 opacity-50 select-none"
        viewBox="0 0 280 280"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="250" cy="30" r="200" stroke="#93C5FD" strokeOpacity="0.14" strokeWidth="1.2" />
        <circle cx="250" cy="30" r="130" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" />
        <circle cx="132" cy="108" r="3.5" fill="#FDE68A" fillOpacity="0.7" />
      </svg>

      <div className="relative z-10 w-full max-w-xs px-4 py-4 text-center space-y-4">
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-[#93C5FD]/25 bg-[#0640E5]/15">
          <KoriPenguinSvg step={6} size={82} />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-white">{title}</p>
          <p className="text-xs text-white/70 leading-relaxed">{subtitle}</p>
        </div>
        <div className="mx-auto h-1.5 w-36 overflow-hidden rounded-full bg-white/12">
          <div className="h-full w-1/2 rounded-full bg-[#FDE68A] animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function KoriCompanionBanner({
  badge = "Kori · Navigator",
  title,
  message,
  step = 3,
  seamless = false,
}: {
  badge?: string;
  title?: string;
  message: string;
  step?: number;
  seamless?: boolean;
}) {
  return (
    <div
      className={
        seamless
          ? "flex items-center gap-3 text-white"
          : "flex items-center gap-3.5 rounded-2xl border border-[#93C5FD]/24 bg-[#0D182C]/88 px-4 py-3 text-white"
      }
    >
      <KoriPenguinSvg step={step} size={seamless ? 56 : 52} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="text-[11px] font-bold text-[#FDE68A] drop-shadow-[0_1px_4px_rgba(9,17,31,0.8)]">{badge}</div>
        {title && <div className="text-xs font-semibold text-white">{title}</div>}
        <p className="text-xs text-white/85 leading-relaxed drop-shadow-[0_1px_4px_rgba(9,17,31,0.8)]">{message}</p>
      </div>
    </div>
  );
}
