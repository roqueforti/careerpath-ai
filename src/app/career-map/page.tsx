"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Bot,
  ArrowRight,
  Target,
  Check,
  Star,
  Compass,
  Bookmark,
  BookmarkCheck,
  Scale,
  GraduationCap,
  Trash2,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";
import CareerProfilePanel, { CareerProfileData } from "@/components/career-map/CareerProfilePanel";
import CareerCompareModal from "@/components/career-map/CareerCompareModal";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";

interface ScoreBreakdown {
  riasecSimilarity: number;
  skillCoverage: number;
  academicAlignment: number;
  experienceAlignment: number;
}

interface CareerRecommendation {
  id: string;
  occupationId: string;
  title: string;
  slug: string;
  category: string;
  hollandCode?: string;
  educationPaths?: string;
  outlook: string;
  salaryRange?: string | null;
  onetCode?: string | null;
  kbjiCode?: string | null;
  growthRate?: string | null;
  industrySector?: string | null;
  description: string;
  matchScore: number;
  isSaved?: boolean;
  isTarget?: boolean;
  factors: {
    interest_fit?: string;
    matched_skills?: string[];
    gap_skills?: string[];
    education_fit?: string;
    holland_code?: string;
    breakdown?: ScoreBreakdown;
    recommendation_explanation?: string;
  };
}

interface OccupationSummary {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  hollandCode: string;
  educationPaths: string;
  salaryRange?: string | null;
  outlook: string;
  onetCode?: string | null;
  kbjiCode?: string | null;
  growthRate?: string | null;
  industrySector?: string | null;
}

interface SavedCareerItem extends OccupationSummary {
  savedCareerId: string;
  occupationId: string;
  savedAt: string;
  matchScore: number | null;
  isTarget: boolean;
}

export default function CareerMapPage() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [activeTab, setActiveTab] = useState<"RECOMMENDED" | "ALL" | "GOALS">("RECOMMENDED");
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [occupations, setOccupations] = useState<OccupationSummary[]>([]);
  const [savedCareers, setSavedCareers] = useState<SavedCareerItem[]>([]);
  const [careerProfile, setCareerProfile] = useState<CareerProfileData | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [targetCareerId, setTargetCareerId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      setLoading(true);
      try {
        const [occRes, recRes, profRes, savedRes] = await Promise.all([
          fetch("/api/careers"),
          fetch("/api/careers/recommendations"),
          fetch("/api/careers/profile"),
          fetch("/api/careers/saved"),
        ]);

        if (cancelled) return;

        if (occRes.ok) {
          const occJson = await occRes.json();
          setOccupations(occJson.occupations || []);
        }

        if (recRes.status === 401 || profRes.status === 401) {
          setIsGuest(true);
          setActiveTab("ALL");
        } else {
          setIsGuest(false);
          if (recRes.ok) {
            const recJson = await recRes.json();
            setRecommendations(recJson.recommendations || []);
          }
          if (profRes.ok) {
            const profJson = await profRes.json();
            setCareerProfile(profJson.profile ?? null);
            setTargetCareerId(profJson.profile?.targetCareer?.id ?? null);
          }
          if (savedRes.ok) {
            const savedJson = await savedRes.json();
            setSavedCareers(savedJson.savedCareers || []);
          }
        }
      } catch (err) {
        console.error("Failed to load career map:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const savedIdSet = useMemo(() => {
    return new Set(savedCareers.map((s) => s.occupationId || s.id));
  }, [savedCareers]);

  const matchHints = useMemo(() => {
    const map: Record<string, { matchScore: number; breakdown?: ScoreBreakdown }> = {};
    for (const r of recommendations) {
      map[r.occupationId] = {
        matchScore: r.matchScore,
        breakdown: r.factors?.breakdown,
      };
    }
    return map;
  }, [recommendations]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(occupations.map((o) => o.category))).sort();
    return ["ALL", ...unique];
  }, [occupations]);

  const filteredOccupations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return occupations.filter((o) => {
      if (category !== "ALL" && o.category !== category) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.educationPaths.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
      );
    });
  }, [occupations, category, search]);

  const filteredRecommendations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recommendations.filter((r) => {
      if (category !== "ALL" && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.educationPaths || "").toLowerCase().includes(q)
      );
    });
  }, [recommendations, category, search]);

  function notifyTransient(msg: string) {
    setFeedbackBanner(msg);
    setTimeout(() => {
      setFeedbackBanner((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  async function refreshAuthenticatedMap(recalculate = false) {
    const [recRes, profRes, savedRes] = await Promise.all([
      fetch(`/api/careers/recommendations${recalculate ? "?refresh=1" : ""}`),
      fetch("/api/careers/profile"),
      fetch("/api/careers/saved"),
    ]);

    if (recRes.ok) {
      const recJson = await recRes.json();
      setRecommendations(recJson.recommendations || []);
    }
    if (profRes.ok) {
      const profJson = await profRes.json();
      setCareerProfile(profJson.profile ?? null);
      setTargetCareerId(profJson.profile?.targetCareer?.id ?? null);
    }
    if (savedRes.ok) {
      const savedJson = await savedRes.json();
      setSavedCareers(savedJson.savedCareers || []);
    }
  }

  async function handleRecalculate() {
    if (isGuest) return;
    setRecalculating(true);
    try {
      await refreshAuthenticatedMap(true);
      notifyTransient(
        isEn
          ? "Career fit recommendations recalculated using your latest assessment and profile data."
          : "Rekomendasi kecocokan karier berhasil dihitung ulang dari data asesmen dan profil terbaru."
      );
    } catch (err) {
      console.error("Failed to recalculate:", err);
    } finally {
      setRecalculating(false);
    }
  }

  async function handleSetTarget(occupationId: string) {
    if (isGuest) {
      notifyTransient(isEn ? "Please sign in to set a target career goal." : "Silakan masuk akun untuk menetapkan sasaran karier.");
      return;
    }

    try {
      const isCurrentlyTarget = targetCareerId === occupationId;
      const res = await fetch("/api/careers/target", {
        method: isCurrentlyTarget ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: isCurrentlyTarget ? undefined : JSON.stringify({ occupationId }),
      });

      if (res.ok) {
        const json = await res.json();
        setTargetCareerId(json.targetCareerId ?? null);
        await refreshAuthenticatedMap(false);
        notifyTransient(
          isCurrentlyTarget
            ? isEn ? "Target career goal cleared." : "Sasaran karier aktif dilepaskan."
            : isEn ? `Target career updated to ${json.targetCareerTitle || "selected occupation"}.` : `Sasaran karier ditetapkan ke ${json.targetCareerTitle || "profesi pilihan"}.`
        );
      }
    } catch (err) {
      console.error("Error setting target career:", err);
    }
  }

  async function handleToggleSave(occupationId: string) {
    if (isGuest) {
      notifyTransient(isEn ? "Please sign in to save career pathways." : "Silakan masuk akun untuk menyimpan jalur karier.");
      return;
    }

    try {
      const res = await fetch("/api/careers/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId, action: "toggle" }),
      });
      if (res.ok) {
        const json = await res.json();
        setSavedCareers(json.savedCareers || []);
        setCareerProfile((prev) =>
          prev ? { ...prev, savedCareersCount: (json.savedCareers || []).length } : prev
        );
        notifyTransient(
          json.saved
            ? isEn ? "Career pathway saved to your plan." : "Jalur karier disimpan ke rencana Anda."
            : isEn ? "Career pathway removed from saved list." : "Jalur karier dihapus dari daftar tersimpan."
        );
      }
    } catch (err) {
      console.error("Error toggling save career:", err);
    }
  }

  function toggleCompareSlug(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 3) {
        notifyTransient(
          isEn
            ? "You can compare up to 3 careers at once. Remove one first."
            : "Maksimal 3 profesi dapat dibandingkan sekaligus."
        );
        return prev;
      }
      return [...prev, slug];
    });
  }

  return (
    <div className="min-h-screen bg-[#09111F] text-white font-sans pb-20 selection:bg-[#0640E5] selection:text-white">
      <div className="w-full bg-[#0B1426]/90 text-white border-b border-white/10 px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto">
        <div className="mx-auto max-w-[1720px] flex items-center gap-5 whitespace-nowrap text-xs font-semibold text-white/65">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#DBEAFE] border border-[#93C5FD]/30">
            MODUL 02 · MAP
          </span>
          <span>Standar O*NET &amp; KBJI</span>
          <span className="text-white/25">|</span>
          <span>Rekomendasi: <strong className="text-[#FDE68A]">{recommendations.length}</strong></span>
          <span className="text-white/25">|</span>
          <span>Tersimpan: <strong className="text-white">{savedCareers.length}</strong></span>
          <span className="text-white/25">|</span>
          <span>Katalog: <strong className="text-white">{occupations.length}</strong> Profesi</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1720px] px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-10">
        {feedbackBanner && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#93C5FD]/30 bg-[#0640E5]/20 px-5 py-3 text-xs font-semibold text-[#DBEAFE] flex items-center justify-between gap-3">
            <span>{feedbackBanner}</span>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="text-[11px] font-bold text-white hover:underline cursor-pointer"
            >
              {isEn ? "Dismiss" : "Tutup"}
            </button>
          </div>
        )}

        {/* 2. Personal Career Profile Synthesis Panel */}
        <CareerProfilePanel
          profile={careerProfile}
          isGuest={isGuest}
          isEn={isEn}
          recalculating={recalculating}
          onRecalculate={handleRecalculate}
          onOpenGoalsTab={() => setActiveTab("GOALS")}
        />

        {/* 3. Interactive Visual Trajectory Explorer */}
        <CareerExplorerGraph
          candidateName={careerProfile?.fullName}
          candidateRole={
            careerProfile
              ? `${careerProfile.educationLevel} · ${careerProfile.careerStage}`
              : undefined
          }
          candidateLevel={
            careerProfile
              ? `${careerProfile.careerMaturity} (${careerProfile.careerMaturityScore}%)`
              : undefined
          }
          candidateTrack={
            careerProfile?.studyProgram ||
            careerProfile?.aspirations.preferredFields ||
            undefined
          }
          targetCareer={careerProfile?.targetCareer?.title}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#DBEAFE] bg-[#0640E5]/30 px-3 py-1 rounded-full border border-[#93C5FD]/30">
                  {isEn ? "MAP MODULE · CAREER PATHWAYS" : "MODUL MAP · JALUR & SASARAN KARIER"}
                </span>
                <span className="text-xs text-white/40" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-white/70">
                  {isEn ? "Explainable Multi-Factor Matching" : "Algoritma Kecocokan Terjelaskan"}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[0.98]">
                {isEn ? "MAP YOUR" : "PETAKAN"} <br />
                <span className="text-[#93C5FD]">TRAJECTORY.</span>
              </h1>

              <p className="text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed">
                {isEn
                  ? "Every recommendation is calculated deterministically from your RIASEC vector (40%), skill coverage (30%), academic fit (20%), and portfolio experience (10%). Compare up to 3 careers and lock your target goal."
                  : "Setiap rekomendasi dihitung secara deterministik dari kesamaan vektor RIASEC (40%), cakupan kompetensi (30%), keselarasan studi (20%), dan pengalaman (10%). Bandingkan hingga 3 opsi dan tetapkan sasaran kariermu."}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setActiveTab("RECOMMENDED")}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                    activeTab === "RECOMMENDED"
                      ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                      : "bg-white/8 text-white/80 border-white/16 hover:border-white/35"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${activeTab === "RECOMMENDED" ? "bg-[#0640E5]" : "bg-[#93C5FD]"}`} />
                  <span>
                    {isEn ? `Recommended (${recommendations.length})` : `Rekomendasi Personal (${recommendations.length})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("ALL")}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                    activeTab === "ALL"
                      ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                      : "bg-white/8 text-white/80 border-white/16 hover:border-white/35"
                  }`}
                >
                  <Compass className={`h-3.5 w-3.5 ${activeTab === "ALL" ? "text-[#0640E5]" : "text-white/65"}`} />
                  <span>
                    {isEn ? `All Occupations (${occupations.length})` : `Katalog Okupasi (${occupations.length})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("GOALS")}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                    activeTab === "GOALS"
                      ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                      : "bg-white/8 text-white/80 border-white/16 hover:border-white/35"
                  }`}
                >
                  <BookmarkCheck className={`h-3.5 w-3.5 ${activeTab === "GOALS" ? "text-[#0640E5]" : "text-[#93C5FD]"}`} />
                  <span>
                    {isEn ? `Saved & Goals (${savedCareers.length})` : `Tersimpan & Target (${savedCareers.length})`}
                  </span>
                </button>
              </div>

              {activeTab !== "GOALS" && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <select
                    id="career-map-category"
                    name="careerCategory"
                    aria-label={isEn ? "Filter by career cluster" : "Filter klaster bidang karier"}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full sm:w-auto rounded-[10px] border border-white/18 bg-[#0F1B33]/85 px-4 py-2.5 sm:py-2 text-xs font-semibold text-white focus:border-[#5B83F6] cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c === "ALL" ? (isEn ? "All Career Clusters" : "Semua Klaster Bidang") : c}
                      </option>
                    ))}
                  </select>

                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3.5 top-3 sm:top-2.5 h-3.5 w-3.5 text-white/45" />
                    <input
                      id="career-map-search"
                      name="careerSearch"
                      type="text"
                      aria-label={isEn ? "Search occupations" : "Cari profesi"}
                      placeholder={
                        isEn
                          ? "Search occupation, skill, or study pathway..."
                          : "Cari nama profesi, bidang, atau jalur pendidikan..."
                      }
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-[10px] border border-white/18 bg-[#0F1B33]/85 pl-9 pr-4 py-2.5 sm:py-2 text-xs font-medium text-white placeholder:text-white/45 focus:border-[#5B83F6]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-6 space-y-5 h-full flex flex-col justify-between shadow-2xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                    DETERMINISTIC FIT ENGINE
                  </span>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    O*NET &amp; KBJI Verified
                  </span>
                </div>

                <div className="space-y-2.5">
                  {[
                    { label: isEn ? "RIASEC Cosine Similarity" : "Kemiripan Kosinus RIASEC", pct: 40, color: "bg-[#5B83F6]" },
                    { label: isEn ? "Competency Coverage" : "Cakupan Kompetensi", pct: 30, color: "bg-emerald-400" },
                    { label: isEn ? "Academic & Major Fit" : "Kesesuaian Akademik & Jurusan", pct: 20, color: "bg-[#FDE68A]" },
                    { label: isEn ? "Experience & Evidence" : "Pengalaman & Bukti Karya", pct: 10, color: "bg-[#93C5FD]" },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-white">
                        <span>{item.label}</span>
                        <span className="font-extrabold tabular-nums text-[#FDE68A]">{item.pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct * 2}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#09111F]/65 border border-white/12 p-4 space-y-1">
                <div className="text-xs font-bold text-white">
                  {isEn ? "Transparent Pathway Justification" : "Transparansi Perhitungan Kecocokan"}
                </div>
                <p className="text-[11px] text-white/70 leading-relaxed">
                  {isEn
                    ? "Inspect exact cosine similarity scores, skill prerequisites, study majors, and side-by-side comparisons before selecting your goal."
                    : "Lihat rincian skor kosinus RIASEC, prasyarat kompetensi, jalur studi relevan, dan perbandingan antarprofesi sebelum menetapkan sasaran IDP."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Tab Content Area */}
        <div className="mb-6">
          <KoriCompanionBanner
            badge="Kori · MAP"
            step={3}
            message={
              isEn
                ? "Compare cosine-similarity fit, O*NET requirements, and study pathways before choosing your primary target career."
                : "Bandingkan kecocokan kosinus RIASEC, syarat kompetensi O*NET, dan jalur studi sebelum menentukan target utama."
            }
          />
        </div>

        {loading ? (
          <KoriLoadingView
            compact
            title={isEn ? "Kori is calculating career fit…" : "Kori sedang mengalkulasi kecocokan karier…"}
            subtitle={isEn ? "Evaluating O*NET & KBJI alignments." : "Mengevaluasi keselarasan O*NET & KBJI."}
          />
        ) : activeTab === "RECOMMENDED" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#93C5FD]">
                {isEn
                  ? `RECOMMENDED CAREER STACK (${filteredRecommendations.length} MATCHES)`
                  : `REKOMENDASI KARIER PERSONAL (${filteredRecommendations.length} PROFESI)`}
              </span>
              <span className="text-xs font-mono text-white/55">SORTED BY S_fit COEFFICIENT</span>
            </div>

            {isGuest ? (
              <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-8 text-center space-y-3">
                <AlertCircle className="h-7 w-7 text-[#FDE68A] mx-auto" />
                <h3 className="text-base font-bold text-white">
                  {isEn
                    ? "Sign in to view personalized recommendations"
                    : "Masuk untuk melihat rekomendasi personal Anda"}
                </h3>
                <p className="text-xs text-white/65 max-w-md mx-auto">
                  {isEn
                    ? "Recommendations combine your RIASEC assessment results, competencies, and study profile."
                    : "Rekomendasi menggabungkan hasil asesmen RIASEC, bukti kompetensi, dan profil studi Anda."}
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <Link
                    href="/login"
                    className="rounded-full bg-[#EFF6FF] px-5 py-2 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors"
                  >
                    {isEn ? "Sign In" : "Masuk Sekarang"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ALL")}
                    className="rounded-full border border-white/20 bg-white/8 px-5 py-2 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  >
                    {isEn ? "Browse Catalog Instead" : "Lihat Katalog Okupasi"}
                  </button>
                </div>
              </div>
            ) : filteredRecommendations.length === 0 ? (
              <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 p-8 text-center space-y-2">
                <p className="text-sm font-bold text-white">
                  {isEn ? "No recommendations match your current filter." : "Tidak ada rekomendasi yang cocok dengan filter."}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredRecommendations.map((rec, idx) => {
                  const isTarget = targetCareerId === rec.occupationId;
                  const isSaved = savedIdSet.has(rec.occupationId);
                  const isCompared = compareSlugs.includes(rec.slug);
                  const breakdown = rec.factors?.breakdown;

                  return (
                    <div
                      key={rec.id}
                      className={`rounded-3xl border p-7 sm:p-9 shadow-xl transition-colors space-y-5 group bg-[#0F1B33]/85 backdrop-blur-xl ${
                        isTarget
                          ? "border-emerald-400/50 ring-1 ring-emerald-400/30"
                          : "border-white/14 hover:border-[#93C5FD]/45"
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-mono text-xs font-bold text-[#93C5FD] transition-colors">
                              INDEX // {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/35 px-3 py-1 text-xs font-black text-[#FDE68A] border border-[#93C5FD]/35">
                              <Star className="h-3 w-3 text-[#FDE68A] fill-[#FDE68A]" />
                              {rec.matchScore}% {isEn ? "FIT" : "KECOCOKAN"}
                            </span>
                            <span className="rounded-full bg-white/10 border border-white/12 px-3 py-1 text-[11px] font-bold text-white/85">
                              {rec.category}
                            </span>
                            {(rec.hollandCode || rec.factors?.holland_code) && (
                              <span className="font-mono text-[11px] font-bold text-[#93C5FD] bg-white/6 px-2.5 py-0.5 rounded-full border border-white/12">
                                RIASEC: {rec.hollandCode || rec.factors?.holland_code}
                              </span>
                            )}
                            <span className="font-mono text-xs text-white/55">
                              PROSPEK:{" "}
                              <strong className="text-emerald-300 uppercase">
                                {rec.outlook}
                              </strong>
                            </span>
                          </div>

                          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            {rec.title}
                          </h2>

                          <p className="text-xs sm:text-sm text-white/75 max-w-4xl leading-relaxed">
                            {rec.description}
                          </p>
                        </div>

                        {/* Action Toolbar */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                          <button
                            type="button"
                            onClick={() => toggleCompareSlug(rec.slug)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              isCompared
                                ? "border-[#EFF6FF] bg-[#EFF6FF] text-[#09111F]"
                                : "border-white/20 bg-white/8 text-white hover:bg-white/15"
                            }`}
                          >
                            <Scale className="h-3.5 w-3.5" />
                            {isCompared
                              ? isEn ? "Selected" : "Dipilih"
                              : isEn ? "Compare" : "Bandingkan"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleSave(rec.occupationId)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              isSaved
                                ? "border-amber-400/40 bg-amber-500/20 text-[#FDE68A]"
                                : "border-white/20 bg-white/8 text-white hover:bg-white/15"
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5" />{" "}
                                {isEn ? "Saved" : "Tersimpan"}
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5" />{" "}
                                {isEn ? "Save" : "Simpan"}
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSetTarget(rec.occupationId)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              isTarget
                                ? "bg-emerald-500/25 border border-emerald-400/40 text-emerald-200"
                                : "bg-white/10 border border-white/20 text-white hover:bg-white/18"
                            }`}
                          >
                            {isTarget ? (
                              <>
                                <Check className="h-3.5 w-3.5" />{" "}
                                {isEn ? "Active Target" : "Sasaran Aktif"}
                              </>
                            ) : (
                              <>
                                <Target className="h-3.5 w-3.5 text-[#93C5FD]" />{" "}
                                {isEn ? "Set Goal" : "Jadikan Target"}
                              </>
                            )}
                          </button>

                          <Link
                            href={`/career-map/${rec.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors"
                          >
                            {isEn ? "Details & Pathways" : "Detail & Skill Gap"}{" "}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>

                      {/* 4-Factor Mathematical Fit Breakdown */}
                      {breakdown && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                          {[
                            {
                              label: isEn ? "RIASEC Cosine (40%)" : "Vektor RIASEC (40%)",
                              val: breakdown.riasecSimilarity,
                            },
                            {
                              label: isEn ? "Skill Coverage (30%)" : "Cakupan Skill (30%)",
                              val: breakdown.skillCoverage,
                            },
                            {
                              label: isEn ? "Academic Fit (20%)" : "Keselarasan Studi (20%)",
                              val: breakdown.academicAlignment,
                            },
                            {
                              label: isEn ? "Experience (10%)" : "Pengalaman & Nilai (10%)",
                              val: breakdown.experienceAlignment,
                            },
                          ].map((metric) => (
                            <div
                              key={metric.label}
                              className="rounded-xl border border-white/12 bg-white/5 p-3 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold text-white/60">
                                <span>{metric.label}</span>
                                <span className="text-[#FDE68A]">{metric.val}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#5B83F6]"
                                  style={{ width: `${metric.val}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="rounded-2xl bg-[#09111F]/65 p-4 sm:p-5 border border-white/12 text-xs space-y-3">
                        <div className="flex items-start gap-2.5">
                          <Bot className="h-4 w-4 text-[#93C5FD] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="font-bold text-white">
                              {isEn ? "Recommendation Rationale:" : "Rasionalisasi Kecocokan:"}
                            </p>
                            <p className="text-white/75 text-[11px] leading-relaxed">
                              {[
                                rec.factors.interest_fit?.replace(/[.:;\s]+$/, ""),
                                rec.factors.recommendation_explanation,
                              ]
                                .filter(Boolean)
                                .join(" — ")}
                            </p>
                            {(rec.educationPaths || rec.factors.education_fit) && (
                              <p className="text-[11px] text-white/80 inline-flex items-center gap-1.5 pt-0.5">
                                <GraduationCap className="h-3.5 w-3.5 text-[#93C5FD] shrink-0" />
                                <strong>{isEn ? "Study Pathway:" : "Jalur Studi:"}</strong>{" "}
                                {rec.educationPaths || rec.factors.education_fit}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                          {rec.factors.matched_skills && rec.factors.matched_skills.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-white/80 text-[11px]">
                                {isEn ? "Matched Skills:" : "Kompetensi Cocok:"}
                              </span>
                              {rec.factors.matched_skills.map((s) => (
                                <span
                                  key={s}
                                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200"
                                >
                                  <Check className="h-2.5 w-2.5 text-emerald-300" /> {s}
                                </span>
                              ))}
                            </div>
                          )}

                          {rec.factors.gap_skills && rec.factors.gap_skills.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-white/80 text-[11px]">
                                {isEn ? "Skills to Develop:" : "Perlu Dikembangkan:"}
                              </span>
                              {rec.factors.gap_skills.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-[#FDE68A]"
                                >
                                  • {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : activeTab === "ALL" ? (
          /* All Occupations Catalog */
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/60">
                ALL OCCUPATIONS &amp; STUDY PATHWAYS ({filteredOccupations.length} ITEMS)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOccupations.map((occ, idx) => {
                const isSaved = savedIdSet.has(occ.id);
                const isTarget = targetCareerId === occ.id;
                const isCompared = compareSlugs.includes(occ.slug);
                const hint = matchHints[occ.id];

                return (
                  <div
                    key={occ.id}
                    className={`rounded-3xl border p-7 shadow-xl transition-colors flex flex-col justify-between space-y-4 group bg-[#0F1B33]/85 backdrop-blur-xl ${
                      isTarget
                        ? "border-emerald-400/50 ring-1 ring-emerald-400/30"
                        : "border-white/14 hover:border-[#93C5FD]/45"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#93C5FD] transition-colors">
                          OCC // {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {hint && (
                            <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              {hint.matchScore}% FIT
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold text-[#DBEAFE] bg-[#0640E5]/30 px-2 py-0.5 rounded-full border border-[#93C5FD]/30">
                            {occ.hollandCode}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-white tracking-tight leading-snug">
                        {occ.title}
                      </h3>

                      <p className="text-xs text-white/70 line-clamp-3 leading-relaxed">
                        {occ.description}
                      </p>

                      <div className="rounded-xl bg-white/6 border border-white/10 p-3 space-y-1 text-[11px]">
                        <p className="font-bold text-white inline-flex items-center gap-1">
                          <GraduationCap className="h-3 w-3 text-[#93C5FD]" />{" "}
                          {isEn ? "Study Pathway" : "Jalur Pendidikan"}
                        </p>
                        <p className="text-white/65 line-clamp-2">
                          {occ.educationPaths}
                        </p>
                      </div>

                      {occ.salaryRange && (
                        <p className="text-[11px] font-mono text-white/55">
                          GAJI:{" "}
                          <strong className="text-[#FDE68A] font-sans">
                            {occ.salaryRange}
                          </strong>
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompareSlug(occ.slug)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            isCompared
                              ? "border-[#EFF6FF] bg-[#EFF6FF] text-[#09111F]"
                              : "border-white/18 bg-white/6 text-white/80 hover:border-white/40"
                          }`}
                        >
                          {isCompared ? "✓ Compare" : "Compare"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSave(occ.id)}
                          className={`rounded-full border p-1.5 transition-colors cursor-pointer ${
                            isSaved
                              ? "border-amber-400/40 bg-amber-500/20 text-[#FDE68A]"
                              : "border-white/18 text-white/60 hover:text-white"
                          }`}
                          title={isEn ? "Save career pathway" : "Simpan jalur karier"}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetTarget(occ.id)}
                          className={`rounded-full border p-1.5 transition-colors cursor-pointer ${
                            isTarget
                              ? "border-emerald-400/50 bg-emerald-500/25 text-emerald-200"
                              : "border-white/18 text-white/60 hover:border-[#93C5FD] hover:text-[#93C5FD]"
                          }`}
                          title={isEn ? "Set as Target Career" : "Jadikan Target Karier"}
                        >
                          {isTarget ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Target className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <Link
                        href={`/career-map/${occ.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#93C5FD] hover:text-white transition-colors"
                      >
                        {isEn ? "Details" : "Detail"} <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Saved Pathways & Career Goal Management */
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#93C5FD]">
                {isEn
                  ? "CAREER GOAL MANAGEMENT & SAVED PATHWAYS"
                  : "MANAJEMEN SASARAN & RENCANA KARIER TERSIMPAN"}
              </span>
            </div>

            {isGuest ? (
              <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 p-8 text-center space-y-3">
                <p className="text-sm font-bold text-white">
                  {isEn ? "Sign in to manage saved career goals." : "Masuk untuk mengelola sasaran dan daftar karier tersimpan."}
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-5 py-2 text-xs font-semibold text-[#09111F]"
                >
                  {isEn ? "Sign In" : "Masuk Sekarang"}
                </Link>
              </div>
            ) : (
              <>
                {/* Active Target Goal Box */}
                <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-8 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-[#0640E5]/30 border border-[#93C5FD]/30 flex items-center justify-center text-[#93C5FD]">
                        <Target className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono font-bold uppercase text-white/55">
                          {isEn ? "PRIMARY CAREER GOAL" : "SASARAN KARIER UTAMA"}
                        </p>
                        <h3 className="text-lg sm:text-xl font-bold text-white">
                          {careerProfile?.targetCareer
                            ? careerProfile.targetCareer.title
                            : isEn ? "No target career selected yet" : "Belum menetapkan sasaran karier utama"}
                        </h3>
                      </div>
                    </div>

                    {careerProfile?.targetCareer && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSetTarget(careerProfile.targetCareer!.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-semibold text-white/85 hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {isEn ? "Clear Goal" : "Lepas Sasaran"}
                        </button>
                        <Link
                          href="/development-plans"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-5 py-2 text-xs font-semibold text-[#09111F] hover:bg-white transition-colors"
                        >
                          <Briefcase className="h-3.5 w-3.5" />
                          {isEn ? "Create / Open IDP in DEVELOP" : "Susun / Kelola IDP di DEVELOP"}
                        </Link>
                      </div>
                    )}
                  </div>

                  {careerProfile?.targetCareer && (
                    <div className="rounded-2xl bg-white/6 border border-white/10 p-4 text-xs text-white/75 space-y-1">
                      <p>
                        <strong className="text-white">{isEn ? "Recommended Study Pathways:" : "Jalur Pendidikan Relevan:"}</strong>{" "}
                        {careerProfile.targetCareer.educationPaths}
                      </p>
                      <p>
                        <strong className="text-white">{isEn ? "Cluster:" : "Bidang:"}</strong> {careerProfile.targetCareer.category} ·{" "}
                        <strong className="text-[#FDE68A]">Holland:</strong> {careerProfile.targetCareer.hollandCode}
                      </p>
                    </div>
                  )}
                </div>

                {/* Saved Pathways Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white/80">
                      {isEn ? `Saved Career Pathways (${savedCareers.length})` : `Jalur Karier Tersimpan (${savedCareers.length})`}
                    </h3>
                  </div>

                  {savedCareers.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/18 bg-[#0F1B33]/60 p-10 text-center space-y-2">
                      <Bookmark className="h-6 w-6 text-white/40 mx-auto" />
                      <p className="text-xs font-semibold text-white/60">
                        {isEn
                          ? "No saved pathways yet. Bookmark promising careers from Recommendations or All Occupations."
                          : "Belum ada jalur karier tersimpan. Klik ikon simpan pada daftar Rekomendasi atau Katalog untuk menyusun daftar pilihanmu."}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {savedCareers.map((item) => (
                        <div
                          key={item.savedCareerId}
                          className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 shadow-xl flex flex-col justify-between space-y-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-white/10 border border-white/12 px-2.5 py-0.5 text-[10px] font-bold text-white/85">
                                {item.category}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {item.matchScore !== null && (
                                  <span className="rounded-full bg-[#0640E5]/30 border border-[#93C5FD]/30 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                                    {item.matchScore}% FIT
                                  </span>
                                )}
                                <span className="font-mono text-[10px] font-bold text-white/55">
                                  {item.hollandCode}
                                </span>
                              </div>
                            </div>

                            <h4 className="text-lg font-bold text-white">
                              {item.title}
                            </h4>
                            <p className="text-xs text-white/65 line-clamp-2">
                              {item.description}
                            </p>
                            <p className="text-[11px] text-white/75">
                              <strong className="inline-flex items-center gap-1 text-white">
                                <GraduationCap className="h-3 w-3 text-[#93C5FD]" /> Studi:
                              </strong>{" "}
                              {item.educationPaths}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSetTarget(item.occupationId)}
                                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${
                                  targetCareerId === item.occupationId
                                    ? "bg-emerald-500/25 border border-emerald-400/40 text-emerald-200"
                                    : "bg-[#EFF6FF] text-[#09111F] hover:bg-white"
                                }`}
                              >
                                {targetCareerId === item.occupationId
                                  ? isEn ? "Active Target" : "Target Aktif"
                                  : isEn ? "Set Goal" : "Jadikan Target"}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleCompareSlug(item.slug)}
                                className="rounded-full border border-white/18 bg-white/6 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/15 cursor-pointer"
                              >
                                {compareSlugs.includes(item.slug) ? "✓ Compare" : "Compare"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSave(item.occupationId)}
                                className="rounded-full border border-white/18 p-1.5 text-white/60 hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                                title={isEn ? "Remove" : "Hapus"}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <Link
                              href={`/career-map/${item.slug}`}
                              className="text-xs font-bold text-[#93C5FD] hover:text-white inline-flex items-center gap-1"
                            >
                              {isEn ? "Open" : "Detail"} <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Floating Compare Tray */}
      {compareSlugs.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-3xl rounded-full border border-white/25 bg-[#0B1736]/95 backdrop-blur-2xl text-white px-5 py-3 shadow-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            <Scale className="h-4 w-4 text-[#93C5FD] shrink-0" />
            <span className="font-bold whitespace-nowrap">
              {compareSlugs.length}/3 {isEn ? "Selected" : "Dipilih"}:
            </span>
            {compareSlugs.map((slug) => {
              const title = occupations.find((o) => o.slug === slug)?.title || slug;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => toggleCompareSlug(slug)}
                  className="shrink-0 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-red-500/30 transition-colors cursor-pointer"
                >
                  {title} ×
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareSlugs([])}
              className="text-[11px] font-semibold text-white/65 hover:text-white cursor-pointer"
            >
              {isEn ? "Reset" : "Hapus"}
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              disabled={compareSlugs.length < 2}
              className="rounded-full bg-[#EFF6FF] px-4 py-1.5 text-xs font-semibold text-[#09111F] hover:bg-white disabled:opacity-50 cursor-pointer"
            >
              {isEn ? "Compare Now" : "Bandingkan"}
            </button>
          </div>
        </div>
      )}

      <CareerCompareModal
        open={compareOpen}
        slugs={compareSlugs}
        matchHints={matchHints}
        savedIds={savedIdSet}
        targetCareerId={targetCareerId}
        isEn={isEn}
        onClose={() => setCompareOpen(false)}
        onRemoveSlug={(slug) =>
          setCompareSlugs((prev) => {
            const next = prev.filter((s) => s !== slug);
            if (next.length === 0) setCompareOpen(false);
            return next;
          })
        }
        onToggleSave={handleToggleSave}
        onSetTarget={handleSetTarget}
      />
    </div>
  );
}
