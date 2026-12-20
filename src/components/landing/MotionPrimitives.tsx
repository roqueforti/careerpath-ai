"use client";

import React, { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Observes when an element enters the viewport once for subtle purposeful SVG/bar transitions.
 */
export function useInViewOnce(threshold = 0.08): [React.RefObject<HTMLDivElement | null>, boolean] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (prefersReducedMotion() || !node || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const revealIfVisible = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 100) {
        setVisible(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 100) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin: "100px 0px -20px 0px" }
    );

    observer.observe(node);

    const frame = requestAnimationFrame(() => {
      if (revealIfVisible()) observer.disconnect();
    });

    const onScroll = () => {
      if (revealIfVisible()) {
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

/**
 * Animates a real database bar fill width cleanly on entry.
 */
export function AnimatedBarFill({
  widthClass,
  delayMs = 0,
  barClass = "bg-[#1D4ED8]",
}: {
  widthClass: string;
  delayMs?: number;
  barClass?: string;
}) {
  const [ref, visible] = useInViewOnce(0.1);

  return (
    <div ref={ref} className="h-2 rounded-full bg-[#EFF6FF] overflow-hidden">
      <div
        style={{
          transitionDelay: `${delayMs}ms`,
          transitionDuration: "650ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`h-full rounded-full origin-left transition-transform ${barClass} ${widthClass} ${
          visible ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </div>
  );
}
