"use client";

import React, { useEffect, useId, useState, useSyncExternalStore } from "react";
import { Kori3DCanvas, type Kori3DMotion } from "@/components/Kori3DCanvas";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export interface KoriFunFact {
  tagId: string;
  tagEn: string;
  textId: string;
  textEn: string;
}

export const KORI_FUN_FACTS: readonly KoriFunFact[] = [
  {
    tagId: "Arti Nama",
    tagEn: "Name Lore",
    textId:
      "Nama Kori (氷) artinya 'Es' dalam bahasa Jepang—makanya aku penguin penghuni Kutub, biar kepala tetap dingin waktu ngelihat skill gap.",
    textEn:
      "In Japanese, Kōri (氷) means 'Ice'—so I live at Kutub as a penguin, keeping cool whenever a big skill gap shows up.",
  },
  {
    tagId: "Kompas Karier",
    tagEn: "Compass Lore",
    textId:
      "Kori juga singkatan dari Kompas Karier—plus terdengar seperti 'Core', karena kesiapanmu diukur dari bukti nyata.",
    textEn:
      "Kori doubles as Kompas Karier and sounds like 'Core'—because real career readiness starts from verified proof.",
  },
  {
    tagId: "Menu Sarapan",
    tagEn: "Daily Diet",
    textId:
      "Fakta unik: Kori tidak makan ikan mentah. Sarapanku data Holland RIASEC dan entri portofolio Skill Passport.",
    textEn:
      "Fun fact: I skip raw fish. My favorite breakfast is fresh Holland RIASEC data paired with verified Skill Passports.",
  },
  {
    tagId: "Pin Berlian",
    tagEn: "Chest Pin",
    textId:
      "Pin biru di dadaku bukan bros biasa—itu penanda lintasan L1 Explore sampai L4 Ready biar arah belajarmu nggak nyasar.",
    textEn:
      "That diamond pin on my chest isn't ordinary bling—it tracks L1 Explore to L4 Ready so your goals never drift off-course.",
  },
  {
    tagId: "Makna Māori",
    tagEn: "Māori Root",
    textId:
      "Dalam bahasa Māori, 'kori' artinya bergerak. Biar langkah sayap penguin pendek, yang penting progres terus jalan!",
    textEn:
      "In Māori, 'kori' means to move. Tiny penguin flippers may look small, yet steady weekly milestones always win.",
  },
  {
    tagId: "Alergi Kori",
    tagEn: "Allergies",
    textId:
      "Kori paling alergi sama CV palsu, klaim tanpa bukti, dan kata-kata negatif. Portofolio jujur = langsung bikin mataku berbinar!",
    textEn:
      "Biggest allergy: fake CVs, empty claims, and toxic vibes. Honest work in PROVE makes my eyes sparkle right away.",
  },
  {
    tagId: "Ketuk Sayap",
    tagEn: "Tap Hint",
    textId:
      "Fun fact: Setiap kali kamu ketuk badan 3D-ku, aku ganti jurus joget sambil ngecek ide belajar baru buatmu.",
    textEn:
      "Trivia: Every tap on my 3D belly triggers a fresh dance move while I brainstorm another study step for you.",
  },
  {
    tagId: "Kenapa Kutub",
    tagEn: "Why Kutub",
    textId:
      "Kenapa aplikasinya bernama Kutub? Soalnya kutub adalah titik arah utara tempat semua kompas menunjuk—biar kariermu punya arah jelas!",
    textEn:
      "Why Kutub? Because every compass points toward the pole—so your career journey always keeps its true north!",
  },
];

type KoriMotionMode = Kori3DMotion;

const MOTION_CYCLE: KoriMotionMode[] = [
  "wave",
  "peek",
  "waddle",
  "hop",
  "stretch",
  "cheer",
  "think",
  "spin",
];

const subscribeNoop = () => () => {};

function hashSeedKey(seedKey?: string): number {
  if (!seedKey) return 0;
  let acc = 0;
  for (let i = 0; i < seedKey.length; i++) {
    acc = (acc * 31 + seedKey.charCodeAt(i)) | 0;
  }
  return Math.abs(acc);
}

function initialMotionForContext(step: number, seedKey?: string, instanceOffset = 0): KoriMotionMode {
  const base = step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : step === 4 ? 3 : step === 5 ? 4 : step === 7 ? 6 : step === 8 ? 7 : 5;
  const idx = (base + hashSeedKey(seedKey) + instanceOffset * 3) % MOTION_CYCLE.length;
  return MOTION_CYCLE[idx];
}

export function KoriPenguinSvg({
  step = 3,
  size = 82,
  waveKey = 0,
  seedKey,
  onClick,
  nonInteractive = false,
}: {
  step?: number;
  size?: number;
  waveKey?: string | number;
  seedKey?: string;
  onClick?: () => void;
  nonInteractive?: boolean;
}) {
  const reactId = useId();
  const instanceIdx = hashSeedKey(reactId);
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [motionMode, setMotionMode] = useState<KoriMotionMode>(() =>
    initialMotionForContext(step, seedKey, instanceIdx)
  );
  const [playTick, setPlayTick] = useState(0);
  const height = Math.round(size * 1.1);

  // Keep each mounted Kori on its own staggered cadence so siblings never synchronize.
  useEffect(() => {
    const stride = instanceIdx % 2 === 0 ? 3 : 5;
    const intervalMs = 4100 + (instanceIdx % 5) * 750;
    const timer = window.setInterval(() => {
      setMotionMode((prev) => {
        const nextIdx = (MOTION_CYCLE.indexOf(prev) + stride) % MOTION_CYCLE.length;
        return MOTION_CYCLE[nextIdx];
      });
      setPlayTick((c) => c + 1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [instanceIdx]);

  const handleActivate = () => {
    setMotionMode((prev) => {
      const stride = instanceIdx % 2 === 0 ? 3 : 5;
      const nextIdx = (MOTION_CYCLE.indexOf(prev) + stride) % MOTION_CYCLE.length;
      return MOTION_CYCLE[nextIdx];
    });
    setPlayTick((c) => c + 1);
    onClick?.();
  };

  const bodyClass = `kori-body-${motionMode}`;
  const leftWingClass =
    motionMode === "wave" || motionMode === "peek"
      ? "kori-lwing-wave"
      : motionMode === "think"
      ? "kori-lwing-think"
      : motionMode === "stretch" || motionMode === "spin"
      ? "kori-lwing-stretch"
      : "kori-lwing-flap";
  const rightWingClass =
    motionMode === "waddle" || motionMode === "hop" || motionMode === "cheer"
      ? "kori-rwing-flap"
      : motionMode === "stretch" || motionMode === "spin"
      ? "kori-rwing-stretch"
      : "kori-rwing-rest";
  const showHappyEyes = step === 6 || motionMode === "cheer" || motionMode === "hop" || motionMode === "spin";
  const showSpark = motionMode === "hop" || motionMode === "cheer" || motionMode === "think" || motionMode === "spin";
  const mirrorFlip = instanceIdx % 2 === 1 ? -1 : 1;
  const durSeconds = Number((2.05 + (instanceIdx % 4) * 0.28).toFixed(2));
  const idleDelay = `-${((instanceIdx * 0.85) % 3.2).toFixed(2)}s`;

  const svgContent = (
    <svg
      key={`${step}-${waveKey}-${playTick}-${motionMode}`}
      width={size}
      height={height}
      viewBox="0 0 82 90"
      fill="none"
      aria-hidden="true"
      style={mirrorFlip < 0 ? { transform: "scaleX(-1)" } : undefined}
    >
        {showSpark && (
          <>
            <path
              d="M12 10 L13.8 14.2 L18 16 L13.8 17.8 L12 22 L10.2 17.8 L6 16 L10.2 14.2 Z"
              fill="#FDE68A"
              className="kori-spark"
            />
            <path
              d="M70 8 L71.4 11.4 L74.8 12.8 L71.4 14.2 L70 17.6 L68.6 14.2 L65.2 12.8 L68.6 11.4 Z"
              fill="#FDE68A"
              className="kori-spark"
            />
          </>
        )}

        <g className={bodyClass}>
          <ellipse
            cx="29"
            cy="79"
            rx="8"
            ry="4.5"
            fill="#F59E0B"
            className={motionMode === "waddle" || motionMode === "hop" ? "kori-lfoot-tap" : ""}
          />
          <ellipse
            cx="53"
            cy="79"
            rx="8"
            ry="4.5"
            fill="#F59E0B"
            className={motionMode === "waddle" || motionMode === "wave" || motionMode === "cheer" ? "kori-rfoot-tap" : ""}
          />

          <g className={rightWingClass}>
            <ellipse
              cx="62"
              cy="32"
              rx="6.2"
              ry="13.5"
              fill="#1D4ED8"
              stroke="#93C5FD"
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />
          </g>

          <g className={leftWingClass}>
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
          {showHappyEyes ? (
            <>
              <path d="M29 30 Q33 25 37 30" stroke="#09111F" strokeWidth="2.3" strokeLinecap="round" fill="none" />
              <path d="M45 30 Q49 25 53 30" stroke="#09111F" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <g className="kori-blink">
              <circle cx="33" cy="29" r="3.8" fill="#09111F" />
              <circle cx="49" cy="29" r="3.8" fill="#09111F" />
              <circle cx="34.2" cy="27.8" r="1.3" fill="#EFF6FF" />
              <circle cx="50.2" cy="27.8" r="1.3" fill="#EFF6FF" />
            </g>
          )}
          <path d="M36 33 Q41 31 46 33 Q41 40 36 33 Z" fill="#F59E0B" />
          <polygon points="41,49 45,54 41,59 37,54" fill="#1D4ED8" />
          <circle cx="41" cy="54" r="1.4" fill="#FDE68A" />
        </g>
    </svg>
  );

  const fallbackSvg = nonInteractive ? (
    <span
      aria-hidden="true"
      style={
        {
          animationDelay: idleDelay,
          "--kori-dur": `${durSeconds}s`,
        } as React.CSSProperties
      }
      className="shrink-0 inline-flex items-center justify-center kori-idle-float"
    >
      {svgContent}
    </span>
  ) : (
    <button
      type="button"
      onClick={handleActivate}
      aria-label="Kori Penguin Mascot"
      style={
        {
          animationDelay: idleDelay,
          "--kori-dur": `${durSeconds}s`,
        } as React.CSSProperties
      }
      className="shrink-0 cursor-pointer focus:outline-none inline-flex items-center justify-center kori-idle-float"
    >
      {svgContent}
    </button>
  );

  if (!mounted) {
    return fallbackSvg;
  }

  return (
    <Kori3DCanvas
      size={size}
      motion={motionMode}
      step={step}
      mirrorFlip={mirrorFlip}
      durationSec={durSeconds}
      playTick={playTick}
      onActivate={handleActivate}
      fallback={fallbackSvg}
      nonInteractive={nonInteractive}
    />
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
  const { t } = useLanguage();
  const [factIdx, setFactIdx] = useState(() => hashSeedKey(title) % KORI_FUN_FACTS.length);
  const fact = KORI_FUN_FACTS[factIdx];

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
          <KoriPenguinSvg
            step={8}
            size={82}
            seedKey={title}
            onClick={() => setFactIdx((prev) => (prev + 1) % KORI_FUN_FACTS.length)}
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-white">{title}</p>
          <p className="text-xs text-white/70 leading-relaxed">{subtitle}</p>
        </div>
        <div
          role="progressbar"
          aria-label={title}
          className="relative mx-auto h-1.5 w-40 overflow-hidden rounded-full bg-white/12 ring-1 ring-white/10"
        >
          <div className="kutub-loading-beam h-full w-2/5 rounded-full" />
        </div>
        <button
          type="button"
          onClick={() => setFactIdx((prev) => (prev + 1) % KORI_FUN_FACTS.length)}
          className="mx-auto block w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left hover:bg-white/10 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
            <span>{t("Fakta Lucu Kori", "Kori Fun Fact")} · {t(fact.tagId, fact.tagEn)}</span>
            <span className="text-[#93C5FD]">{t("Ketuk", "Tap")}</span>
          </div>
          <p className="mt-1 text-[11px] text-white/78 leading-relaxed">
            {t(fact.textId, fact.textEn)}
          </p>
        </button>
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
  const { t } = useLanguage();
  const [triviaIndex, setTriviaIndex] = useState<number | null>(null);
  const activeFact = triviaIndex !== null ? KORI_FUN_FACTS[triviaIndex] : null;

  function cycleTrivia() {
    setTriviaIndex((prev) =>
      prev === null ? hashSeedKey(badge) % KORI_FUN_FACTS.length : (prev + 1) % KORI_FUN_FACTS.length
    );
  }

  return (
    <div
      className={
        seamless
          ? "flex items-center gap-3 text-white"
          : "flex items-center gap-3.5 rounded-2xl border border-[#93C5FD]/24 bg-[#0D182C]/88 px-4 py-3 text-white"
      }
    >
      <KoriPenguinSvg step={step} size={seamless ? 56 : 52} seedKey={badge} onClick={cycleTrivia} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-[#FDE68A] drop-shadow-[0_1px_4px_rgba(9,17,31,0.8)] truncate">
            {activeFact
              ? `${t("Catatan Kori", "Kori Trivia")} · ${t(activeFact.tagId, activeFact.tagEn)}`
              : badge}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeFact && (
              <button
                type="button"
                onClick={() => setTriviaIndex(null)}
                className="text-[10.5px] font-semibold text-white/60 hover:text-white cursor-pointer"
              >
                {t("Balik", "Back")}
              </button>
            )}
            <button
              type="button"
              onClick={cycleTrivia}
              className="text-[10.5px] font-semibold text-[#93C5FD] hover:text-white cursor-pointer"
            >
              {activeFact ? t("Fakta lain", "Next fact") : t("Info lucu Kori", "Kori fun fact")}
            </button>
          </div>
        </div>
        {title && !activeFact && <div className="text-xs font-semibold text-white">{title}</div>}
        <p className="text-xs text-white/85 leading-relaxed drop-shadow-[0_1px_4px_rgba(9,17,31,0.8)]">
          {activeFact ? t(activeFact.textId, activeFact.textEn) : message}
        </p>
      </div>
    </div>
  );
}
