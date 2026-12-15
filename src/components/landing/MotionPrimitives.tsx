"use client";

import React, { useEffect, useRef, useState } from "react";

export type RevealVariant =
  | "slide-left"
  | "slide-right"
  | "zoom-reveal"
  | "clip-up"
  | "perspective-lift"
  | "blur-clear";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Observes when an element enters the viewport once so animations trigger intentionally.
 */
export function useInViewOnce(threshold = 0.05): [React.RefObject<HTMLDivElement | null>, boolean] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (prefersReducedMotion() || !node || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const revealIfInOrAboveViewport = () => {
      const rect = node.getBoundingClientRect();
      // Reveal immediately if visible OR already scrolled past during anchor/fast jumps
      if (rect.top <= window.innerHeight + 120) {
        setVisible(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 120) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin: "120px 0px -20px 0px" }
    );

    observer.observe(node);

    const frame = requestAnimationFrame(() => {
      if (revealIfInOrAboveViewport()) {
        observer.disconnect();
      }
    });

    const onScroll = () => {
      if (revealIfInOrAboveViewport()) {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return [ref, visible];
}

const VARIANT_HIDDEN: Record<RevealVariant, string> = {
  "slide-left": "opacity-0 -translate-x-7",
  "slide-right": "opacity-0 translate-x-7",
  "zoom-reveal": "opacity-0 scale-[0.94] translate-y-3",
  "clip-up": "opacity-0 translate-y-4",
  "perspective-lift": "opacity-0 translate-y-5 scale-[0.97] [transform:perspective(900px)_rotateX(3deg)]",
  "blur-clear": "opacity-0 translate-y-3 blur-[2px]",
};

const VARIANT_VISIBLE: Record<RevealVariant, string> = {
  "slide-left": "opacity-100 translate-x-0",
  "slide-right": "opacity-100 translate-x-0",
  "zoom-reveal": "opacity-100 scale-100 translate-y-0",
  "clip-up": "opacity-100 translate-y-0",
  "perspective-lift": "opacity-100 translate-y-0 scale-100 [transform:perspective(900px)_rotateX(0deg)]",
  "blur-clear": "opacity-100 translate-y-0 blur-none",
};

/**
 * Scroll-triggered directional reveal wrapper with zero monotonous repetition.
 */
export function Reveal({
  children,
  variant = "clip-up",
  delayMs = 0,
  durationMs = 560,
  className = "",
}: {
  children: React.ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  durationMs?: number;
  className?: string;
}) {
  const [ref, visible] = useInViewOnce(0.05);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionDuration: `${durationMs}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-[opacity,transform,filter] will-change-[transform,opacity] ${
        visible ? VARIANT_VISIBLE[variant] : VARIANT_HIDDEN[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Counts up a real database metric smoothly once on viewport entry.
 */
export function AnimatedCounter({
  value,
  suffix = "",
  durationMs = 850,
}: {
  value: number;
  suffix?: string;
  durationMs?: number;
}) {
  const [ref, visible] = useInViewOnce(0.2);
  const [display, setDisplay] = useState<number>(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!visible || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    if (prefersReducedMotion() || value <= 0) {
      return;
    }

    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      // easeOutExpo for snappy natural numeric arrival
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [visible, value, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/**
 * Smoothly scales a progress bar fill along X-axis once scrolled into view.
 */
export function AnimatedBarFill({
  widthClass,
  delayMs = 0,
  barClass = "bg-[#0F7680]",
}: {
  widthClass: string;
  delayMs?: number;
  barClass?: string;
}) {
  const [ref, visible] = useInViewOnce(0.2);

  return (
    <div ref={ref} className="h-2 rounded-full bg-white border border-[#E4E7EC] overflow-hidden">
      <div
        style={{
          transitionDelay: `${delayMs}ms`,
          transitionDuration: "720ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`h-full rounded-full origin-left transition-transform ${barClass} ${widthClass} ${
          visible ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </div>
  );
}

/**
 * Draws a crisp underline highlight left-to-right under key editorial concepts.
 */
export function UnderlineSweep({
  children,
  delayMs = 150,
  lineClass = "bg-[#20A4B0]",
  textClass = "text-[#0F7680] font-bold",
}: {
  children: React.ReactNode;
  delayMs?: number;
  lineClass?: string;
  textClass?: string;
}) {
  const [ref, visible] = useInViewOnce(0.25);

  return (
    <span ref={ref} className={`relative inline-block ${textClass}`}>
      <span>{children}</span>
      <span
        aria-hidden="true"
        style={{
          transitionDelay: `${delayMs}ms`,
          transitionDuration: "650ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full origin-left transition-transform ${lineClass} ${
          visible ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </span>
  );
}
