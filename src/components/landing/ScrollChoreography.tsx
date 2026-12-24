"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

export const LANDING_CHAPTER_TARGETS = [0.0, 0.25, 0.43, 0.62, 0.8, 0.96] as const;

export function resolveLandingChapter(progress: number): number {
  if (progress < 0.165) return 0;
  if (progress < 0.35) return 1;
  if (progress < 0.54) return 2;
  if (progress < 0.735) return 3;
  if (progress < 0.89) return 4;
  return 5;
}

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
 * Provides magnetic chapter-by-chapter snapping for desktop wheel, trackpad,
 * keyboard arrows, anchor jumps, and manual scrollbar settlement.
 */
export function useMagneticChapterNavigation(
  containerRef: React.RefObject<HTMLElement | null>,
  activeChapter: number,
  targets: readonly number[] = LANDING_CHAPTER_TARGETS
) {
  const animRafRef = useRef<number>(0);
  const lockUntilRef = useRef<number>(0);
  const waitPauseRef = useRef<boolean>(false);
  const wheelAccumRef = useRef<number>(0);
  const prevDeltaAbsRef = useRef<number>(0);
  const lastWheelAtRef = useRef<number>(0);
  const isProgrammaticRef = useRef<boolean>(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeChapterRef = useRef<number>(activeChapter);
  useEffect(() => {
    activeChapterRef.current = activeChapter;
  }, [activeChapter]);

  const snapToChapter = useCallback(
    (chapterIdx: number) => {
      const el = containerRef.current;
      if (!el || el.offsetHeight <= 0 || window.innerWidth < 1024) return;

      const idx = Math.max(0, Math.min(targets.length - 1, chapterIdx));
      const rect = el.getBoundingClientRect();
      const stageTop = rect.top + window.scrollY;
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetY = Math.round(stageTop + targets[idx] * totalScrollable);

      if (Math.abs(targetY - window.scrollY) < 2) return;

      if (animRafRef.current) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = 0;
      }
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }

      if (prefersReducedMotion()) {
        isProgrammaticRef.current = true;
        window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
        requestAnimationFrame(() => {
          isProgrammaticRef.current = false;
        });
        return;
      }

      const startY = window.scrollY;
      const dist = targetY - startY;
      const duration = 520;
      const startTime = performance.now();
      isProgrammaticRef.current = true;
      lockUntilRef.current = Date.now() + 560;
      waitPauseRef.current = true;

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3.2);
        window.scrollTo({
          top: startY + dist * eased,
          behavior: "instant" as ScrollBehavior,
        });
        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = 0;
          window.scrollTo({
            top: targetY,
            behavior: "instant" as ScrollBehavior,
          });
          requestAnimationFrame(() => {
            isProgrammaticRef.current = false;
          });
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [containerRef, targets]
  );

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024) return;
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const el = containerRef.current;
      if (!el || el.offsetHeight <= 0) return;

      const rawDelta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      const absDelta = Math.abs(rawDelta);
      if (absDelta < 2) return;

      const now = Date.now();
      const gapMs = now - lastWheelAtRef.current;
      const prevAbs = prevDeltaAbsRef.current;
      lastWheelAtRef.current = now;
      prevDeltaAbsRef.current = absDelta;

      if (waitPauseRef.current) {
        const endedInertia =
          gapMs > 115 ||
          (now >= lockUntilRef.current && absDelta >= 44 && absDelta > prevAbs * 1.45);
        if (!endedInertia) {
          e.preventDefault();
          wheelAccumRef.current = 0;
          return;
        }
        waitPauseRef.current = false;
      }

      if (now < lockUntilRef.current || animRafRef.current !== 0) {
        e.preventDefault();
        wheelAccumRef.current = 0;
        return;
      }

      const cur = activeChapterRef.current;
      const dir = rawDelta > 0 ? 1 : -1;
      const next = cur + dir;

      if (next < 0 || next >= targets.length) {
        wheelAccumRef.current = 0;
        return;
      }

      e.preventDefault();
      if (gapMs > 115 || absDelta > prevAbs * 1.45) {
        wheelAccumRef.current = rawDelta;
      } else {
        wheelAccumRef.current += rawDelta;
      }

      if (Math.abs(wheelAccumRef.current) >= 18) {
        wheelAccumRef.current = 0;
        snapToChapter(next);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 1024) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const cur = activeChapterRef.current;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        if (cur < targets.length - 1) {
          e.preventDefault();
          snapToChapter(cur + 1);
        }
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        if (cur > 0) {
          e.preventDefault();
          snapToChapter(cur - 1);
        }
      } else if (e.key === "Home") {
        e.preventDefault();
        snapToChapter(0);
      } else if (e.key === "End") {
        e.preventDefault();
        snapToChapter(targets.length - 1);
      }
    };

    const onScroll = () => {
      if (window.innerWidth < 1024 || isProgrammaticRef.current) return;
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (window.innerWidth < 1024 || isProgrammaticRef.current) return;
        const el = containerRef.current;
        if (!el || el.offsetHeight <= 0) return;
        const rect = el.getBoundingClientRect();
        const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / totalScrollable));

        let nearestIdx = 0;
        let bestDist = Infinity;
        targets.forEach((tVal, i) => {
          const d = Math.abs(progress - tVal);
          if (d < bestDist) {
            bestDist = d;
            nearestIdx = i;
          }
        });

        if (bestDist > 0.015) {
          snapToChapter(nearestIdx);
        }
      }, 170);
    };

    const onCustomSnap = (e: Event) => {
      const idx = (e as CustomEvent<{ index?: number }>).detail?.index;
      if (typeof idx === "number") {
        snapToChapter(idx);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("kutub:snap-chapter", onCustomSnap);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("kutub:snap-chapter", onCustomSnap);
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [containerRef, snapToChapter, targets]);

  return snapToChapter;
}

/**
 * Smoothly auto-plays [0 -> 1] to completion every time its section becomes active.
 */
export function useChapterAutoPlay(active: boolean, durationMs = 2400): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      const id = requestAnimationFrame(() => setValue(0));
      return () => cancelAnimationFrame(id);
    }

    if (prefersReducedMotion()) {
      const id = requestAnimationFrame(() => setValue(1));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      setValue(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(1);
      }
    };

    const initId = requestAnimationFrame(() => {
      setValue(0);
      rafId = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(initId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, durationMs]);

  return value;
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
    <div className="relative mx-auto flex h-48 w-48 items-center justify-center select-none">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 240 240"
        fill="none"
        style={{
          transform: `rotate(${rotationDeg}deg)`,
          transition: "transform 80ms linear",
        }}
        aria-hidden="true"
      >
        <circle
          cx="120"
          cy="120"
          r="106"
          stroke={isCobalt ? "#FFFFFF" : "#E2E8F0"}
          strokeOpacity={isCobalt ? 0.2 : 1}
          strokeWidth="1.2"
        />
        <circle
          cx="120"
          cy="120"
          r="92"
          stroke={isCobalt ? "#93C5FD" : "#0640E5"}
          strokeOpacity={isCobalt ? 0.28 : 0.22}
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        {ticks.map((i) => {
          const angle = (i / 48) * 2 * Math.PI;
          const isMajor = i % 6 === 0;
          const rInner = isMajor ? 96 : 101;
          const rOuter = 106;
          return (
            <line
              key={i}
              x1={120 + Math.cos(angle) * rInner}
              y1={120 + Math.sin(angle) * rInner}
              x2={120 + Math.cos(angle) * rOuter}
              y2={120 + Math.sin(angle) * rOuter}
              stroke={
                isMajor
                  ? isCobalt
                    ? "#FDE68A"
                    : "#0640E5"
                  : isCobalt
                  ? "#FFFFFF"
                  : "#94A3B8"
              }
              strokeWidth={isMajor ? "1.8" : "1"}
              strokeOpacity={isMajor ? 0.95 : 0.35}
            />
          );
        })}
        <circle cx="120" cy="14" r="4.2" fill={isCobalt ? "#FDE68A" : "#0640E5"} />
      </svg>

      <div
        key={activeIndex}
        className={`animate-stageSwitch relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full px-3 text-center ${
          isCobalt
            ? "bg-[#09111F]/65 border border-white/15 text-white backdrop-blur-sm"
            : "bg-white border border-[#E2E8F0] text-[#0B1220]"
        }`}
      >
        <div
          className={`text-base font-mono font-semibold tracking-tight ${
            isCobalt ? "text-white" : "text-[#0B1220]"
          }`}
        >
          {centerValue}
        </div>
        <div
          className={`mt-0.5 text-[11px] font-medium ${
            isCobalt ? "text-[#FDE68A]" : "text-[#0640E5]"
          }`}
        >
          {centerLabel}
        </div>
      </div>
    </div>
  );
}
