"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Target,
  GraduationCap,
  Compass,
  CheckCircle2,
  AlertCircle,
  Check,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface CompetencyReq {
  id: string;
  name: string;
  code: string;
  category: string;
  expectedLevel: string;
  importance: string;
}

interface OccupationDetail {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  hollandCode: string;
  educationPaths: string;
  explorationActivities: string;
  salaryRange?: string | null;
  outlook: string;
  onetCode?: string | null;
  kbjiCode?: string | null;
  kbliCode?: string | null;
  growthRate?: string | null;
  industrySector?: string | null;
  competencies: CompetencyReq[];
}

interface SkillGapData {
  targetCareerTitle: string;
  acquiredSkills: Array<{ name: string; tier: string }>;
  gapSkills: Array<{ name: string; expectedLevel: string; importance: string }>;
  completionPercentage: number;
}

interface RecMatchData {
  matchScore: number;
  factors: {
    interest_fit?: string;
    recommendation_explanation?: string;
    breakdown?: {
      riasecSimilarity: number;
      skillCoverage: number;
      academicAlignment: number;
      experienceAlignment: number;
    };
  };
}

export default function CareerDetailClient({ slug }: { slug: string }) {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [occ, setOcc] = useState<OccupationDetail | null>(null);
  const [skillGap, setSkillGap] = useState<SkillGapData | null>(null);
  const [recMatch, setRecMatch] = useState<RecMatchData | null>(null);
  const [isTarget, setIsTarget] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const res = await fetch(`/api/careers/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          if (!cancelled) setLoading(false);
          return;
        }
        const json = await res.json();
        const loadedOcc: OccupationDetail | undefined = json.occupation;
        if (!loadedOcc || cancelled) {
          if (!cancelled) setLoading(false);
          return;
        }

        setOcc(loadedOcc);

        const [gapRes, targetRes, savedRes, recRes] = await Promise.all([
          fetch(`/api/careers/skill-gap?occupationId=${encodeURIComponent(loadedOcc.id)}`),
          fetch("/api/careers/target"),
          fetch("/api/careers/saved"),
          fetch("/api/careers/recommendations"),
        ]);

        if (cancelled) return;

        if (targetRes.status === 401) {
          setIsGuest(true);
        } else {
          if (gapRes.ok) {
            const gapJson = await gapRes.json();
            setSkillGap(gapJson.analysis ?? null);
          }
          if (targetRes.ok) {
            const tJson = await targetRes.json();
            setIsTarget(tJson.targetCareer?.id === loadedOcc.id);
          }
          if (savedRes.ok) {
            const sJson = await savedRes.json();
            const found = (sJson.savedCareers || []).some(
              (s: { occupationId?: string; id?: string }) =>
                (s.occupationId || s.id) === loadedOcc.id
            );
            setIsSaved(found);
          }
          if (recRes.ok) {
            const rJson = await recRes.json();
            const match = (rJson.recommendations || []).find(
              (r: { occupationId: string }) => r.occupationId === loadedOcc.id
            );
            if (match) setRecMatch(match);
          }
        }
      } catch (err) {
        console.error("Error loading occupation detail:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  async function handleToggleTarget() {
    if (!occ || isGuest) {
      setActionMsg(isEn ? "Please sign in to set a target career." : "Silakan masuk akun untuk menetapkan sasaran karier.");
      return;
    }

    try {
      const res = await fetch("/api/careers/target", {
        method: isTarget ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: isTarget ? undefined : JSON.stringify({ occupationId: occ.id }),
      });
      if (res.ok) {
        const nextState = !isTarget;
        setIsTarget(nextState);
        setActionMsg(
          nextState
            ? isEn ? "Set as your active target career goal." : "Ditetapkan sebagai sasaran karier aktif Anda."
            : isEn ? "Removed as active target career." : "Dihapus dari sasaran karier aktif."
        );
      }
    } catch (err) {
      console.error("Error toggling target:", err);
    }
  }

  async function handleToggleSave() {
    if (!occ || isGuest) {
      setActionMsg(isEn ? "Please sign in to save this pathway." : "Silakan masuk akun untuk menyimpan jalur karier.");
      return;
    }

    try {
      const res = await fetch("/api/careers/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: occ.id, action: "toggle" }),
      });
      if (res.ok) {
        const json = await res.json();
        setIsSaved(Boolean(json.saved));
        setActionMsg(
          json.saved
            ? isEn ? "Pathway saved to your career plan." : "Jalur karier disimpan ke rencana Anda."
            : isEn ? "Pathway removed from saved list." : "Jalur karier dihapus dari daftar tersimpan."
        );
      }
    } catch (err) {
      console.error("Error saving pathway:", err);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#5B83F6] mx-auto mb-3" />
        <p className="text-xs font-semibold tracking-tight text-white/65">
          {isEn
            ? "Loading profession profile & skill gap analysis..."
            : "Memuat profil profesi & analisis kesenjangan..."}
        </p>
      </div>
    );
  }

  if (!occ) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center text-white">
        <p className="text-sm font-bold text-red-300">
          {isEn ? "Occupation not found." : "Profesi tidak ditemukan."}
        </p>
        <Link
          href="/career-map"
          className="mt-3 inline-block text-xs font-bold text-[#93C5FD] hover:text-white underline"
        >
          {isEn ? "Back to Career Map" : "Kembali ke Peta Karier"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8 text-white">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link
          href="/career-map"
          className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {isEn ? "Back to Career Map" : "Kembali ke Peta Karier"}
        </Link>

        {!isGuest && (
          <Link
            href="/development-plans"
            className="inline-flex items-center gap-2 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/28 px-4 py-1.5 text-xs font-semibold text-[#DBEAFE] hover:bg-[#0640E5]/45 transition-colors"
          >
            <Briefcase className="h-3.5 w-3.5 text-[#93C5FD]" />
            {isEn ? "Open IDP Builder (DEVELOP)" : "Susun IDP di Modul DEVELOP"}
          </Link>
        )}
      </div>

      {actionMsg && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-3 text-xs font-semibold text-emerald-200">
          {actionMsg}
        </div>
      )}

      {/* Main Occupation Banner */}
      <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-full border border-white/18 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                {occ.category}
              </span>
              <span className="rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/28 px-3 py-1 text-xs font-semibold text-[#DBEAFE]">
                Holland Code: {occ.hollandCode}
              </span>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 inline-flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Outlook: {occ.outlook}
              </span>
              {occ.onetCode && (
                <span className="rounded-full border border-white/14 bg-white/8 px-2.5 py-1 text-[11px] font-mono text-white/80">
                  O*NET: {occ.onetCode}
                </span>
              )}
              {occ.kbjiCode && (
                <span className="rounded-full border border-white/14 bg-white/8 px-2.5 py-1 text-[11px] font-mono text-white/80">
                  KBJI: {occ.kbjiCode}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {occ.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-3xl whitespace-pre-line">
              {occ.description}
            </p>

            {(occ.salaryRange || occ.growthRate || occ.industrySector) && (
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-white/70">
                {occ.salaryRange && (
                  <span>
                    <strong className="text-white">{isEn ? "Estimated Salary:" : "Estimasi Gaji:"}</strong> {occ.salaryRange}
                  </span>
                )}
                {occ.growthRate && (
                  <span>
                    <strong className="text-white">{isEn ? "Growth:" : "Pertumbuhan:"}</strong> {occ.growthRate}
                  </span>
                )}
                {occ.industrySector && (
                  <span>
                    <strong className="text-white">{isEn ? "Sector:" : "Sektor:"}</strong> {occ.industrySector}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? "border-amber-400/40 bg-amber-500/20 text-[#FDE68A]"
                  : "border-white/20 bg-white/8 text-white hover:bg-white/15"
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  {isEn ? "Pathway Saved" : "Jalur Tersimpan"}
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  {isEn ? "Save Pathway" : "Simpan Jalur"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleTarget}
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold shadow-xs transition-colors cursor-pointer ${
                isTarget
                  ? "bg-emerald-500/25 border border-emerald-400/40 text-emerald-200"
                  : "bg-[#EFF6FF] text-[#09111F] hover:bg-white"
              }`}
            >
              {isTarget ? (
                <>
                  <Check className="h-4 w-4" />
                  {isEn ? "Active Target Goal" : "Sasaran Karier Aktif"}
                </>
              ) : (
                <>
                  <Target className="h-4 w-4" />
                  {isEn ? "Set as Target Career" : "Tetapkan Sebagai Sasaran"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Personalized Match Breakdown if computed */}
        {recMatch?.factors?.breakdown && (
          <div className="rounded-2xl border border-white/14 bg-[#09111F]/65 p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-white inline-flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#93C5FD]" />
                {isEn
                  ? `Your Personalized Fit Score: ${recMatch.matchScore}%`
                  : `Skor Kecocokan Personal Anda: ${recMatch.matchScore}%`}
              </span>
              <span className="text-[11px] text-white/65">
                {recMatch.factors.interest_fit}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "RIASEC (40%)", val: recMatch.factors.breakdown.riasecSimilarity },
                { label: isEn ? "Skills (30%)" : "Kompetensi (30%)", val: recMatch.factors.breakdown.skillCoverage },
                { label: isEn ? "Academic (20%)" : "Akademik (20%)", val: recMatch.factors.breakdown.academicAlignment },
                { label: isEn ? "Experience (10%)" : "Pengalaman (10%)", val: recMatch.factors.breakdown.experienceAlignment },
              ].map((b) => (
                <div
                  key={b.label}
                  className="rounded-xl bg-white/6 border border-white/12 p-3 space-y-1"
                >
                  <div className="flex justify-between text-[10px] font-bold text-white/65">
                    <span>{b.label}</span>
                    <span className="text-[#FDE68A]">{b.val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full bg-[#5B83F6]" style={{ width: `${b.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Real-time Skill Gap Analysis Card */}
      {skillGap && (
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-[#93C5FD]" />
              <h2 className="text-base font-bold tracking-tight text-white">
                {isEn
                  ? "Competency Readiness & Skill Gap Analysis"
                  : "Analisis Kesiapan & Kesenjangan Keterampilan (Skill Gap)"}
              </h2>
            </div>
            <span className="text-sm font-black text-[#FDE68A]">
              {skillGap.completionPercentage}% {isEn ? "Ready" : "Kesiapan"}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5B83F6] transition-[width] duration-500"
                style={{ width: `${skillGap.completionPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-white/60 font-semibold">
              <span>
                {skillGap.acquiredSkills.length}{" "}
                {isEn ? "Competencies Verified" : "Kompetensi Dikuasai"}
              </span>
              <span>
                {skillGap.gapSkills.length}{" "}
                {isEn ? "Gaps Remaining for IDP" : "Kesenjangan Harus Dikejar"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span>
                  {isEn ? "Acquired Competencies" : "Kompetensi Terpenuhi"} ({skillGap.acquiredSkills.length})
                </span>
              </div>
              <div className="space-y-2">
                {skillGap.acquiredSkills.length > 0 ? (
                  skillGap.acquiredSkills.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl bg-white/8 p-2.5 text-xs border border-white/12"
                    >
                      <span className="font-semibold text-white">• {s.name}</span>
                      <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[9px] font-bold text-emerald-200">
                        {s.tier}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-white/55 italic">
                    {isEn
                      ? "No verified competencies for this profession yet."
                      : "Belum ada verifikasi kompetensi untuk profesi ini."}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-red-200">
                <AlertCircle className="h-4 w-4 text-red-300" />
                <span>
                  {isEn ? "Skill Gaps to Develop" : "Kesenjangan Keterampilan"} ({skillGap.gapSkills.length})
                </span>
              </div>
              <div className="space-y-2">
                {skillGap.gapSkills.length > 0 ? (
                  skillGap.gapSkills.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl bg-white/8 p-2.5 text-xs border border-white/12"
                    >
                      <span className="font-semibold text-white">• {s.name}</span>
                      <span className="rounded-full border border-white/18 bg-white/8 px-2 py-0.5 text-[9px] font-bold text-[#FDE68A]">
                        {s.expectedLevel} ({s.importance})
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-300 font-bold">
                    {isEn ? "All required competencies satisfied!" : "Semua kompetensi prasyarat telah terpenuhi!"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid: Study Pathways & Exploration Activities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 shadow-xl space-y-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[#93C5FD]" />
            <h3 className="text-base font-bold tracking-tight text-white">
              {isEn ? "Relevant Study & Education Pathways" : "Jalur Pendidikan & Studi yang Relevan"}
            </h3>
          </div>
          <p className="text-xs text-white/75 leading-relaxed whitespace-pre-line">
            {occ.educationPaths}
          </p>
        </div>

        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 shadow-xl space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#93C5FD]" />
            <h3 className="text-base font-bold tracking-tight text-white">
              {isEn ? "Recommended Exploration Activities" : "Contoh Aktivitas Eksplorasi"}
            </h3>
          </div>
          <p className="text-xs text-white/75 leading-relaxed whitespace-pre-line">
            {occ.explorationActivities}
          </p>
        </div>
      </div>

      {/* Required Competencies Table */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold tracking-tight text-white">
            {isEn
              ? `Prerequisite Competency Standards (${occ.competencies.length})`
              : `Matriks Standar Kompetensi Prasyarat (${occ.competencies.length})`}
          </h3>
          <span className="text-xs text-white/55">O*NET / SKKNI Standards</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/12 bg-white/5 text-white/65 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">{isEn ? "Competency" : "Nama Kompetensi"}</th>
                <th className="p-3.5">{isEn ? "Category" : "Kategori"}</th>
                <th className="p-3.5">{isEn ? "Expected Level" : "Tingkat Kemahiran"}</th>
                <th className="p-3.5">{isEn ? "Importance" : "Tingkat Urgensi"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {occ.competencies.map((comp) => (
                <tr key={comp.id} className="hover:bg-white/5">
                  <td className="p-3.5 font-bold text-white">{comp.name}</td>
                  <td className="p-3.5 text-white/65">{comp.category}</td>
                  <td className="p-3.5 font-bold text-[#93C5FD]">{comp.expectedLevel}</td>
                  <td className="p-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        comp.importance === "CRITICAL"
                          ? "border-red-400/35 bg-red-500/15 text-red-200"
                          : "border-white/16 bg-white/8 text-white/80"
                      }`}
                    >
                      {comp.importance}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
