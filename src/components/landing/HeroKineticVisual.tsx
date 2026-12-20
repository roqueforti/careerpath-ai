"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface StageProfile {
  code: string;
  level: string;
  roleId: string;
  roleEn: string;
  onet: string;
  score: number;
  // R, I, A, S, E, C values normalized [0..1]
  axes: [number, number, number, number, number, number];
}

const STAGES: StageProfile[] = [
  {
    code: "L1",
    level: "EXPLORE",
    roleId: "Eksplorasi Sains & Desain",
    roleEn: "Science & Design Discovery",
    onet: "O*NET 17-3029",
    score: 28,
    axes: [0.72, 0.84, 0.58, 0.48, 0.42, 0.5],
  },
  {
    code: "L2",
    level: "PLAN",
    roleId: "Analis Sistem Junior",
    roleEn: "Junior Systems Analyst",
    onet: "O*NET 15-1211",
    score: 54,
    axes: [0.56, 0.88, 0.44, 0.52, 0.64, 0.78],
  },
  {
    code: "L3",
    level: "DEVELOP",
    roleId: "Data Engineer",
    roleEn: "Data Engineer",
    onet: "O*NET 15-2051",
    score: 76,
    axes: [0.78, 0.91, 0.42, 0.48, 0.58, 0.74],
  },
  {
    code: "L4",
    level: "READY",
    roleId: "Software Developer",
    roleEn: "Software Developer",
    onet: "O*NET 15-1252",
    score: 92,
    axes: [0.84, 0.94, 0.55, 0.62, 0.68, 0.79],
  },
];

const AXIS_CODES = ["R", "I", "A", "S", "E", "C"] as const;

/**
 * Retina-sharp 60fps Canvas + SVG kinetic showcase replacing low-res GIF artifacts.
 * Smoothly interpolates floating cobalt depth spheres, rotating degree ticks, and 6-axis RIASEC radar geometry.
 */
export function HeroKineticVisual() {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const manualTargetRef = useRef<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const startTime = performance.now();
    const currentAxes: number[] = [...STAGES[2].axes];
    let lastReportedIdx = 2;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const render = (now: number) => {
      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Cycle smoothly every 3.4s unless paused on manual pill selection
      const autoIdx = Math.floor(elapsed / 3.4) % STAGES.length;
      const targetIdx = manualTargetRef.current !== null ? manualTargetRef.current : autoIdx;
      if (targetIdx !== lastReportedIdx) {
        lastReportedIdx = targetIdx;
        setActiveIdx(targetIdx);
      }

      const targetAxes = STAGES[targetIdx].axes;
      for (let i = 0; i < 6; i++) {
        currentAxes[i] += (targetAxes[i] - currentAxes[i]) * (reducedMotion ? 1 : 0.08);
      }

      ctx.clearRect(0, 0, w, h);

      // Deep Midnight Sapphire to Royal Electric Cobalt backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#081C54");
      bgGrad.addColorStop(0.62, "#0640E5");
      bgGrad.addColorStop(1, "#0B2985");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Parallax offset from subtle mouse position
      const px = (pointerRef.current.x - 0.5) * 26 * dpr;
      const py = (pointerRef.current.y - 0.5) * 20 * dpr;

      // Translucent optical cobalt spheres inspired by clean liquid-glass depth
      const spheres = [
        { cx: w * 0.16 + Math.sin(elapsed * 0.55) * 14 * dpr + px * 0.6, cy: h * 0.24 + Math.cos(elapsed * 0.45) * 10 * dpr + py * 0.6, r: w * 0.17, a: 0.26 },
        { cx: w * 0.86 + Math.cos(elapsed * 0.42) * 16 * dpr - px * 0.8, cy: h * 0.78 + Math.sin(elapsed * 0.5) * 12 * dpr - py * 0.8, r: w * 0.21, a: 0.22 },
        { cx: w * 0.78 + Math.sin(elapsed * 0.65) * 10 * dpr + px * 0.4, cy: h * 0.18 + Math.cos(elapsed * 0.6) * 8 * dpr, r: w * 0.09, a: 0.3 },
      ];

      for (const sp of spheres) {
        const sg = ctx.createRadialGradient(
          sp.cx - sp.r * 0.32,
          sp.cy - sp.r * 0.32,
          sp.r * 0.08,
          sp.cx,
          sp.cy,
          sp.r
        );
        sg.addColorStop(0, `rgba(191, 219, 254, ${sp.a * 1.35})`);
        sg.addColorStop(0.55, `rgba(56, 189, 248, ${sp.a * 0.55})`);
        sg.addColorStop(1, "rgba(6, 64, 229, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sp.cx, sp.cy, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Precision calibrated radar / telemetry center
      const cx = w * 0.5 + px * 0.25;
      const cy = h * 0.47 + py * 0.25;
      const maxR = Math.min(w, h) * 0.33;

      // Subtle concentric rings
      ctx.strokeStyle = "rgba(219, 234, 254, 0.16)";
      ctx.lineWidth = 1.25 * dpr;
      for (const scale of [0.35, 0.65, 1.0]) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * scale, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rotating outer dashed degree dial
      const dialAngle = elapsed * 0.18;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(dialAngle);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.25 * dpr;
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const rIn = i % 6 === 0 ? maxR * 1.06 : maxR * 1.09;
        const rOut = maxR * 1.14;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.stroke();
      }
      ctx.restore();

      // Radial spokes + axis code labels (R I A S E C)
      ctx.font = `600 ${Math.round(11 * dpr)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
        const ex = cx + Math.cos(a) * maxR;
        const ey = cy + Math.sin(a) * maxR;
        ctx.strokeStyle = "rgba(219, 234, 254, 0.18)";
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        const lx = cx + Math.cos(a) * (maxR * 1.24);
        const ly = cy + Math.sin(a) * (maxR * 1.24);
        ctx.fillStyle = "rgba(219, 234, 254, 0.9)";
        ctx.fillText(AXIS_CODES[i], lx, ly);
      }

      // Morphing 6-axis RIASEC Polygon Fill & Crisp Stroke
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
        const r = maxR * currentAxes[i];
        const vx = cx + Math.cos(a) * r;
        const vy = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();

      const polyGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
      polyGrad.addColorStop(0, "rgba(147, 197, 253, 0.55)");
      polyGrad.addColorStop(1, "rgba(56, 189, 248, 0.22)");
      ctx.fillStyle = polyGrad;
      ctx.fill();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.2 * dpr;
      ctx.stroke();

      // Vertex beacons
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
        const r = maxR * currentAxes[i];
        const vx = cx + Math.cos(a) * r;
        const vy = cy + Math.sin(a) * r;
        ctx.fillStyle = i === 1 ? "#34D399" : "#FFFFFF";
        ctx.beginPath();
        ctx.arc(vx, vy, 4 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const currentStage = STAGES[activeIdx] ?? STAGES[2];

  return (
    <div
      className="relative w-full aspect-[16/11] rounded-2xl overflow-hidden border border-[#1E3A8A] shadow-[0_22px_50px_rgba(8,28,84,0.22)] select-none bg-[#081C54]"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / Math.max(1, rect.width),
          y: (e.clientY - rect.top) / Math.max(1, rect.height),
        };
      }}
      onMouseLeave={() => {
        pointerRef.current = { x: 0.5, y: 0.5 };
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full block"
        aria-label={t(
          "Visualisasi 60fps profil minat Holland RIASEC dan tingkat kematangan karier L1 sampai L4",
          "60fps interactive visualization of Holland RIASEC radar and L1 to L4 career maturity"
        )}
      />

      {/* Top Precision Stage Switcher Overlay */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-5 pt-4">
        <span className="font-mono text-[11px] font-medium text-[#DBEAFE] tracking-wide">
          {currentStage.onet} · RIASEC
        </span>

        <div className="flex items-center gap-1 rounded-lg bg-[#081C54]/70 border border-white/15 p-0.5">
          {STAGES.map((st, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => {
                  manualTargetRef.current = idx;
                  setActiveIdx(idx);
                }}
                onDoubleClick={() => {
                  manualTargetRef.current = null;
                }}
                className={`px-2 py-0.5 rounded-[5px] font-mono text-[10px] font-semibold cursor-pointer ${
                  active ? "bg-white text-[#0640E5]" : "text-[#DBEAFE] hover:text-white"
                }`}
              >
                {st.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Live Readout Strip */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-4 sm:px-5 pb-4 pt-8 bg-gradient-to-t from-[#081C54] via-[#081C54]/85 to-transparent flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <div className="font-mono text-[11px] font-semibold text-[#93C5FD]">
            {currentStage.code} {currentStage.level}
          </div>
          <div className="text-sm sm:text-base font-semibold text-white">
            {t(currentStage.roleId, currentStage.roleEn)}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="font-mono text-[10px] text-[#DBEAFE]">
            {t("Kematangan", "Readiness")}
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-white tabular-nums leading-none mt-0.5">
            {currentStage.score}
            <span className="text-xs font-mono text-[#93C5FD]">/100</span>
          </div>
        </div>
      </div>
    </div>
  );
}
