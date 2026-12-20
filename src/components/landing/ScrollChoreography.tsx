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
}: {
  progress: number;
  activeIndex: number;
  centerValue: string;
  centerLabel: string;
}) {
  const rotationDeg = Math.round(progress * 360);
  const ticks = Array.from({ length: 48 }, (_, i) => i);

  return (
    <div className="relative mx-auto flex h-60 w-60 sm:h-72 sm:w-72 items-center justify-center select-none">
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
        <circle cx="160" cy="160" r="144" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle
          cx="160"
          cy="160"
          r="128"
          stroke="#0640E5"
          strokeOpacity="0.22"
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
              stroke={isMajor ? "#0640E5" : "#94A3B8"}
              strokeWidth={isMajor ? "2.2" : "1.2"}
              strokeOpacity={isMajor ? 0.9 : 0.45}
            />
          );
        })}
        <circle cx="160" cy="16" r="6" fill="#0640E5" />
        <circle cx="160" cy="16" r="11" stroke="#38BDF8" strokeOpacity="0.7" strokeWidth="2" />
      </svg>

      <div
        key={activeIndex}
        className="animate-stageSwitch relative z-10 flex h-40 w-40 sm:h-48 sm:w-48 flex-col items-center justify-center rounded-full bg-white border border-[#E2E8F0] shadow-[0_14px_38px_rgba(6,64,229,0.14)] p-4 text-center"
      >
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1E40AF]">
          0{activeIndex + 1} / 05
        </div>
        <div className="text-lg sm:text-2xl font-semibold text-[#0B1220] tracking-tight">
          {centerValue}
        </div>
        <div className="mt-1 text-xs font-medium text-[#0640E5]">{centerLabel}</div>
        <div className="mt-2.5 flex items-center gap-1">
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                dot === activeIndex ? "w-5 bg-[#0640E5]" : "w-1.5 bg-[#CBD5E1]"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
