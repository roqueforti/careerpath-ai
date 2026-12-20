"use client";

import React, { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Tracks normalized scroll progress [0, 1] across a tall pinned section container.
 */
export function usePinnedScrollProgress(
  containerRef: React.RefObject<HTMLElement | null>,
  fallbackProgress = 0.5
): number {
  const [progress, setProgress] = useState(0);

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
      if (Math.abs(raw - lastVal) >= 0.002) {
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
 * Curved liquid-wave transition divider between white daylight and Deep Pine bands.
 */
export function WaveCurtainDivider({
  fillClass,
  flip = false,
  accentStroke = false,
}: {
  fillClass: string;
  flip?: boolean;
  accentStroke?: boolean;
}) {
  return (
    <div
      className={`pointer-events-none w-full overflow-hidden leading-none select-none ${flip ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <svg
        className={`w-full h-14 sm:h-24 block ${fillClass}`}
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0,74 C240,18 520,12 780,62 C1040,112 1260,88 1440,26 L1440,120 L0,120 Z" />
        {accentStroke && (
          <path
            d="M0,74 C240,18 520,12 780,62 C1040,112 1260,88 1440,26"
            fill="none"
            stroke="#D97706"
            strokeOpacity="0.45"
            strokeWidth="2.5"
          />
        )}
      </svg>
    </div>
  );
}

/**
 * Counts up smoothly to a numeric target when entering the viewport.
 */
export function CountUpMetric({
  target,
  suffix = "+",
  className = "",
}: {
  target: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [displayVal, setDisplayVal] = useState(target);
  const startedRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !startedRef.current) {
            startedRef.current = true;
            observer.disconnect();
            const start = performance.now();
            const duration = 900;
            const tick = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setDisplayVal(Math.round(target * eased));
              if (t < 1) {
                requestAnimationFrame(tick);
              }
            };
            requestAnimationFrame(tick);
            break;
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className={className}>
      {displayVal.toLocaleString("id-ID")}
      {suffix}
    </span>
  );
}

/**
 * Rotating radial reticle dial SVG mirroring precision kinetic scroll showcases.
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
  const rotationDeg = Math.round(progress * 300);
  const ticks = Array.from({ length: 48 }, (_, i) => i);

  return (
    <div className="relative mx-auto flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center select-none">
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
        <circle cx="160" cy="160" r="144" stroke="#E5E8EF" strokeWidth="1.5" />
        <circle
          cx="160"
          cy="160"
          r="128"
          stroke="#115E3F"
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
              stroke={isMajor ? "#C2410C" : "#94A3B8"}
              strokeWidth={isMajor ? "2.2" : "1.2"}
              strokeOpacity={isMajor ? 0.85 : 0.45}
            />
          );
        })}
        <circle cx="160" cy="16" r="6" fill="#C2410C" />
        <circle cx="160" cy="16" r="11" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="2" />
      </svg>

      <div
        key={activeIndex}
        className="animate-stageSwitch relative z-10 flex h-44 w-44 sm:h-52 sm:w-52 flex-col items-center justify-center rounded-full bg-white border border-[#E5E8EF] shadow-[0_14px_38px_rgba(11,70,46,0.12)] p-4 text-center"
      >
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
          0{activeIndex + 1} / 05
        </div>
        <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight">
          {centerValue}
        </div>
        <div className="mt-1 text-xs font-medium text-[#115E3F]">{centerLabel}</div>
        <div className="mt-2.5 flex items-center gap-1">
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                dot === activeIndex ? "w-5 bg-[#C2410C]" : "w-1.5 bg-[#CBD5E1]"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
