"use client";

import React, { useEffect, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Tracks normalized scroll progress [0, 1] across a tall pinned section container.
 */
export function usePinnedScrollProgress(
  containerRef: React.RefObject<HTMLElement | null>,
  fallbackProgress = 0
): number {
  const [progress, setProgress] = useState(fallbackProgress);

  useEffect(() => {
    if (prefersReducedMotion()) {
      const id = requestAnimationFrame(() => setProgress(fallbackProgress));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    let lastVal = -1;

    const compute = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / totalScrollable));
      if (Math.abs(raw - lastVal) >= 0.0015) {
        lastVal = raw;
        setProgress(raw);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(compute);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [containerRef, fallbackProgress]);

  return progress;
}

/**
 * Precision rotating radial dial SVG built for pure Royal Cobalt + Midnight Sapphire system.
 */
export function RotatingDialReticle({
  progress,
  activeIndex,
  centerValue,
  centerLabel,
  variant = "cobalt",
}: {
  progress: number;
  activeIndex: number;
  centerValue: string;
  centerLabel: string;
  variant?: "light" | "cobalt";
}) {
  const rotationDeg = Math.round(progress * 360);
  const ticks = Array.from({ length: 48 }, (_, i) => i);
  const isCobalt = variant === "cobalt";

  return (
    <div className="relative mx-auto flex h-60 w-60 sm:h-64 sm:w-64 items-center justify-center select-none">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 320 320"
        fill="none"
        style={{
          transform: `rotate(${rotationDeg}deg)`,
          transition: "transform 80ms linear",
        }}
        aria-hidden="true"
      >
        <circle
          cx="160"
          cy="160"
          r="144"
          stroke={isCobalt ? "#FFFFFF" : "#E2E8F0"}
          strokeOpacity={isCobalt ? 0.28 : 1}
          strokeWidth="1.5"
        />
        <circle
          cx="160"
          cy="160"
          r="128"
          stroke={isCobalt ? "#DBEAFE" : "#0640E5"}
          strokeOpacity={isCobalt ? 0.4 : 0.22}
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        {ticks.map((i) => {
          const angle = (i / 48) * 2 * Math.PI;
          const isMajor = i % 6 === 0;
          const rInner = isMajor ? 132 : 138;
          const rOuter = 144;
          return (
            <line
              key={i}
              x1={160 + Math.cos(angle) * rInner}
              y1={160 + Math.sin(angle) * rInner}
              x2={160 + Math.cos(angle) * rOuter}
              y2={160 + Math.sin(angle) * rOuter}
              stroke={
                isMajor
                  ? isCobalt
                    ? "#FFFFFF"
                    : "#0640E5"
                  : isCobalt
                  ? "#DBEAFE"
                  : "#94A3B8"
              }
              strokeWidth={isMajor ? "2.2" : "1.2"}
              strokeOpacity={isMajor ? 0.95 : 0.45}
            />
          );
        })}
        <circle cx="160" cy="16" r="6" fill={isCobalt ? "#FFFFFF" : "#0640E5"} />
        <circle cx="160" cy="16" r="11" stroke="#DBEAFE" strokeOpacity="0.7" strokeWidth="2" />
      </svg>

      <div
        key={activeIndex}
        className={`animate-stageSwitch relative z-10 flex h-40 w-40 sm:h-44 sm:w-44 flex-col items-center justify-center rounded-full p-4 text-center ${
          isCobalt
            ? "bg-[#09111F]/90 border border-white/25 text-white shadow-[0_18px_44px_rgba(9,17,31,0.55)]"
            : "bg-white border border-[#E2E8F0] text-[#0B1220] shadow-[0_14px_38px_rgba(6,64,229,0.14)]"
        }`}
      >
        <div
          className={`mb-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold border ${
            isCobalt
              ? "bg-white/15 border-white/25 text-[#DBEAFE]"
              : "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]"
          }`}
        >
          0{activeIndex + 1} / 05
        </div>
        <div
          className={`text-lg sm:text-xl font-semibold tracking-tight ${
            isCobalt ? "text-white" : "text-[#0B1220]"
          }`}
        >
          {centerValue}
        </div>
        <div
          className={`mt-1 text-xs font-medium ${
            isCobalt ? "text-[#DBEAFE]" : "text-[#0640E5]"
          }`}
        >
          {centerLabel}
        </div>
        <div className="mt-2.5 flex items-center gap-1">
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                dot === activeIndex
                  ? isCobalt
                    ? "w-5 bg-white"
                    : "w-5 bg-[#0640E5]"
                  : isCobalt
                  ? "w-1.5 bg-white/30"
                  : "w-1.5 bg-[#CBD5E1]"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
