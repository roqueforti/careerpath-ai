"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";

const CUSTOM_OPTION_VALUE = "__CUSTOM__";

export function OnboardingMascotGuide({
  step,
  careerStage,
  isIndonesian,
}: {
  step: number;
  careerStage: string;
  isIndonesian: boolean;
}) {
  const [showTip, setShowTip] = useState(false);
  const [waveTick, setWaveTick] = useState(0);

  const guidanceByStep: Record<number, { title: string; message: string; tip: string }> = {
    1: {
      title: isIndonesian ? "Hai! Aku Kori, pemandu kariermu." : "Hi! I am Kori, your career guide.",
      message: isIndonesian
        ? "Mulai dengan nama lengkap dan pilih kota domisili dari dropdown agar rekomendasi peluang magang serta kampus relevan dengan daerahmu."
        : "Start with your full name and select your city so internship and campus suggestions stay relevant.",
      tip: isIndonesian
        ? "Nomor HP dan ringkasan diri boleh singkat saja. Kamu selalu bisa memperbaruinya di halaman Profil nanti."
        : "Phone and summary are flexible. You can update them anytime from your Profile.",
    },
    2: {
      title: isIndonesian ? "Sekarang atur jalur pendidikanmu." : "Now set your education track.",
      message: isIndonesian
        ? `Jenjang sekolah atau kuliah menentukan Career Stage awal (${careerStage}) secara objektif tanpa bergantung pada usia.`
        : `Your school or university level classifies your starting Career Stage (${careerStage}) without relying on age.`,
      tip: isIndonesian
        ? "Pilih jurusan dan perkiraan tahun lulus langsung dari dropdown agar lebih cepat."
        : "Pick your study program and expected graduation year directly from the dropdowns.",
    },
    3: {
      title: isIndonesian ? "Ceritakan bidang yang bikin kamu penasaran." : "Pick the fields that spark your curiosity.",
      message: isIndonesian
        ? "Cukup pilih bidang minat dan profesi awal dari daftar yang tersedia. Nanti di modul ASSESS, minatmu juga akan diuji secara psikometrik."
        : "Select your interests and initial fields from the curated options. You can refine everything in ASSESS later.",
      tip: isIndonesian
        ? 'Jika pilihanmu belum ada di daftar, pilih "Lainnya (Tulis Sendiri)" di paling bawah.'
        : 'If your niche is not listed, select "Other (Write Custom)" at the bottom of any dropdown.',
    },
    4: {
      title: isIndonesian ? "Tentukan arah tujuan jangka pendekmu." : "Set your short and long-term direction.",
      message: isIndonesian
        ? "Pilihan tujuan di langkah ini akan dipakai modul DEVELOP untuk menyusun target belajar mingguan (IDP) yang terukur."
        : "Your selected goals guide the DEVELOP module when shaping weekly IDP study milestones.",
      tip: isIndonesian
        ? "Pilih target 3 sampai 6 bulan terdekat yang paling realistis untuk fase belajarmu saat ini."
        : "Pick the 3 to 6 month milestone that fits your current learning stage best.",
    },
    5: {
      title: isIndonesian ? "Tandai keahlian atau pengalaman awalmu." : "Highlight skills or early experience.",
      message: isIndonesian
        ? "Klik chip skill yang sudah kamu kuasai. Jika belum punya proyek atau sertifikat resmi, cukup pilih opsi pemula saja."
        : "Tap the skill chips you practice. No projects or formal certificates yet? Simply choose the starter option.",
      tip: isIndonesian
        ? "Organisasi sekolah, UKM kampus, maupun proyek tugas kelas tetap bernilai sebagai dasar portofoliomu."
        : "School clubs, campus orgs, and coursework projects count cleanly toward your baseline.",
    },
    6: {
      title: isIndonesian ? "Sedikit lagi selesai!" : "Almost ready to launch!",
      message: isIndonesian
        ? "Periksa ringkasan profil di bawah. Jika semua sudah pas, klik Selesaikan untuk membuka Dashboard dan tes minat pertamamu."
        : "Review your profile summary below. Once ready, submit to unlock your Dashboard and first assessment.",
      tip: isIndonesian
        ? "Di Dashboard nanti, langkah pertama yang paling disarankan adalah menyelesaikan asesmen Holland RIASEC."
        : "Once in your Dashboard, your next recommended step is completing the Holland RIASEC assessment.",
    },
  };

  const g = guidanceByStep[step] || guidanceByStep[1];

  return (
    <div className="flex flex-col sm:flex-row items-start gap-4">
      <style>{`
        @keyframes koriPenguinWave {
          0%, 100% { transform: rotate(-38deg); }
          20% { transform: rotate(-68deg); }
          40% { transform: rotate(-16deg); }
          60% { transform: rotate(-66deg); }
          80% { transform: rotate(-20deg); }
        }
        @keyframes koriPenguinBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2.5px); }
        }
      `}</style>
      <button
        type="button"
        onClick={() => {
          setWaveTick((n) => n + 1);
          setShowTip((v) => !v);
        }}
        aria-label="Kori Penguin Navigator"
        className="shrink-0 cursor-pointer group focus:outline-none"
      >
        <svg
          key={`${step}-${waveTick}`}
          width="82"
          height="90"
          viewBox="0 0 82 90"
          fill="none"
          aria-hidden="true"
          style={{ animation: "koriPenguinBob 1.1s ease-in-out 2" }}
        >
          {/* Webbed penguin feet */}
          <ellipse cx="29" cy="79" rx="8" ry="4.5" fill="#F59E0B" />
          <ellipse cx="53" cy="79" rx="8" ry="4.5" fill="#F59E0B" />

          {/* Right resting flipper */}
          <ellipse
            cx="63"
            cy="52"
            rx="6"
            ry="13"
            transform="rotate(-16 63 52)"
            fill="#1D4ED8"
          />

          {/* Left waving flipper (dada-dada) */}
          <g
            style={{
              transformOrigin: "20px 44px",
              animation: "koriPenguinWave 1.8s ease-in-out 1",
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

          {/* Cute head tuft feather */}
          <path d="M39 13 Q42 3 48 9 Q44 13 43 14 Z" fill="#1D4ED8" />

          {/* Plump penguin body */}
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

          {/* White penguin belly */}
          <ellipse cx="41" cy="54" rx="18" ry="18.5" fill="#EFF6FF" />

          {/* Arched penguin face mask */}
          <ellipse cx="33" cy="30" rx="10" ry="10.5" fill="#EFF6FF" />
          <ellipse cx="49" cy="30" rx="10" ry="10.5" fill="#EFF6FF" />

          {/* Soft cheeks */}
          <ellipse cx="26" cy="35" rx="3.8" ry="2.2" fill="#FCA5A5" fillOpacity="0.45" />
          <ellipse cx="56" cy="35" rx="3.8" ry="2.2" fill="#FCA5A5" fillOpacity="0.45" />

          {/* Eyes */}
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

          {/* Penguin beak */}
          <path d="M36 33 Q41 31 46 33 Q41 40 36 33 Z" fill="#F59E0B" />

          {/* Small CareerPath compass pin on belly */}
          <polygon points="41,49 45,54 41,59 37,54" fill="#1D4ED8" />
          <circle cx="41" cy="54" r="1.4" fill="#FDE68A" />
        </svg>
      </button>

      <div className="flex-1 rounded-2xl rounded-tl-md border border-[#93C5FD]/30 bg-[#0B1426]/85 p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-[#0640E5]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#93C5FD]">
            Kori · Navigator
          </span>
          <button
            type="button"
            onClick={() => setShowTip((v) => !v)}
            className="text-[11px] font-semibold text-[#FDE68A] hover:underline cursor-pointer"
          >
            {showTip
              ? isIndonesian
                ? "Tutup tips"
                : "Hide tip"
              : isIndonesian
                ? "Lihat tips"
                : "Show tip"}
          </button>
        </div>

        <h3 className="text-sm font-bold text-white">{g.title}</h3>
        <p className="text-xs leading-relaxed text-white/80">{g.message}</p>

        {showTip && (
          <div className="rounded-xl border border-white/12 bg-[#09111F] p-3 text-xs leading-relaxed text-[#DBEAFE]">
            {g.tip}
          </div>
        )}
      </div>
    </div>
  );
}

export function DropdownWithCustom({
  id,
  label,
  value,
  options,
  onChange,
  selectPlaceholder,
  customOptionLabel,
  customPlaceholder,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (next: string) => void;
  selectPlaceholder: string;
  customOptionLabel: string;
  customPlaceholder: string;
}) {
  const [forceCustom, setForceCustom] = useState(false);
  const isPreset = options.includes(value);
  const isCustomMode = forceCustom || (value.trim().length > 0 && !isPreset);
  const selectValue = isCustomMode ? CUSTOM_OPTION_VALUE : isPreset ? value : "";

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-semibold text-white/85">
        {label}
      </label>
      <select
        id={id}
        value={selectValue}
        onChange={(e) => {
          const val = e.target.value;
          if (val === CUSTOM_OPTION_VALUE) {
            setForceCustom(true);
            if (options.includes(value)) onChange("");
          } else {
            setForceCustom(false);
            onChange(val);
          }
        }}
        className="w-full min-h-[44px] rounded-[10px] border border-white/18 bg-[#09111F]/80 py-2.5 px-3.5 text-xs text-white focus:border-[#5B83F6] focus:bg-[#09111F] cursor-pointer"
      >
        <option value="">-- {selectPlaceholder} --</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value={CUSTOM_OPTION_VALUE}>{customOptionLabel}</option>
      </select>

      {isCustomMode && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={customPlaceholder}
          className="w-full min-h-[42px] rounded-[10px] border border-[#93C5FD]/35 bg-[#09111F]/90 py-2.5 px-3.5 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6]"
        />
      )}
    </div>
  );
}

export function MultiSkillChips({
  label,
  value,
  presets,
  onChange,
  customPlaceholder,
}: {
  label: string;
  value: string;
  presets: string[];
  onChange: (next: string) => void;
  customPlaceholder: string;
}) {
  const [draftSkill, setDraftSkill] = useState("");
  const selected = value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  function toggleSkill(skill: string) {
    const exists = selected.some((s) => s.toLowerCase() === skill.toLowerCase());
    const next = exists
      ? selected.filter((s) => s.toLowerCase() !== skill.toLowerCase())
      : [...selected, skill];
    onChange(next.join(", "));
  }

  function addCustomSkill() {
    const trimmed = draftSkill.trim();
    if (!trimmed) return;
    if (!selected.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selected, trimmed].join(", "));
    }
    setDraftSkill("");
  }

  const customOnly = selected.filter(
    (s) => !presets.some((p) => p.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-white/85">{label}</label>
      <div className="flex flex-wrap gap-2">
        {presets.map((skill) => {
          const active = selected.some((s) => s.toLowerCase() === skill.toLowerCase());
          return (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-[#EFF6FF] text-[#09111F] border-white font-semibold"
                  : "bg-white/5 text-white/80 border-white/16 hover:border-white/35"
              }`}
            >
              {skill}
            </button>
          );
        })}
        {customOnly.map((skill) => (
          <button
            key={skill}
            type="button"
            onClick={() => toggleSkill(skill)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/45 border border-[#93C5FD]/50 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <span>{skill}</span>
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={draftSkill}
          onChange={(e) => setDraftSkill(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustomSkill();
            }
          }}
          placeholder={customPlaceholder}
          className="flex-1 min-h-[42px] rounded-[10px] border border-white/18 bg-[#09111F]/75 py-2 px-3.5 text-xs text-white placeholder:text-white/40 focus:border-[#5B83F6]"
        />
        <button
          type="button"
          onClick={addCustomSkill}
          className="h-[42px] px-4 rounded-[10px] border border-white/20 bg-white/10 hover:bg-white/18 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tambah</span>
        </button>
      </div>
    </div>
  );
}
