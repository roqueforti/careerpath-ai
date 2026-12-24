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
  Monitor,
  FlaskConical,
  Palette,
  HeartPulse,
  Wrench,
} from "lucide-react";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";
import CareerProfilePanel, { CareerProfileData } from "@/components/career-map/CareerProfilePanel";
import CareerCompareModal from "@/components/career-map/CareerCompareModal";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KoriLoadingView } from "@/components/KoriMascot";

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
  const [clusterTile, setClusterTile] = useState<string>("ALL");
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

  const explorationClusters = useMemo(
    () => [
      {
        id: "tech",
        label: isEn ? "Tech & Digital" : "Teknologi & Digital",
        keywords: ["tech", "teknologi", "software", "data", "it", "digital", "computer", "engineer", "developer", "ai", "cyber"],
        icon: Monitor,
        bg: "bg-[#EFF6FF]",
        iconBg: "bg-[#DBEAFE]",
        iconColor: "text-[#2563EB]",
      },
      {
        id: "science",
        label: isEn ? "Science & Research" : "Sains & Penelitian",
        keywords: ["science", "sains", "research", "riset", "penelitian", "bio", "chem", "lab", "statis"],
        icon: FlaskConical,
        bg: "bg-[#F0FDFA]",
        iconBg: "bg-[#CCFBF1]",
        iconColor: "text-[#0D9488]",
      },
      {
        id: "business",
        label: isEn ? "Business & Management" : "Bisnis & Manajemen",
        keywords: ["business", "bisnis", "manajemen", "management", "finance", "keuangan", "marketing", "product", "ekonomi"],
        icon: Briefcase,
        bg: "bg-[#FFFBEB]",
        iconBg: "bg-[#FEF3C7]",
        iconColor: "text-[#D97706]",
      },
      {
        id: "creative",
        label: isEn ? "Creative & Design" : "Kreatif & Desain",
        keywords: ["design", "desain", "kreatif", "creative", "ui", "ux", "media", "art", "komunikasi"],
        icon: Palette,
        bg: "bg-[#FDF2F8]",
        iconBg: "bg-[#FCE7F3]",
        iconColor: "text-[#DB2777]",
      },
      {
        id: "social",
        label: isEn ? "Social & Education" : "Sosial & Pendidikan",
        keywords: ["education", "pendidikan", "social", "sosial", "ajar", "guru", "psikolog", "counsel", "hukum", "public"],
        icon: GraduationCap,
        bg: "bg-[#EEF2FF]",
        iconBg: "bg-[#E0E7FF]",
        iconColor: "text-[#4F46E5]",
      },
      {
        id: "health",
        label: isEn ? "Health & Medical" : "Kesehatan & Medis",
        keywords: ["health", "kesehatan", "medis", "medical", "dokter", "nurse", "farmasi", "gizi"],
        icon: HeartPulse,
        bg: "bg-[#FEF2F2]",
        iconBg: "bg-[#FEE2E2]",
        iconColor: "text-[#DC2626]",
      },
      {
        id: "engineering",
        label: isEn ? "Engineering & Industry" : "Teknik & Rekayasa",
        keywords: ["engineering", "teknik", "rekayasa", "industri", "sipil", "mesin", "elektro", "naval", "maritim", "manufactur"],
        icon: Wrench,
        bg: "bg-[#F0F9FF]",
        iconBg: "bg-[#E0F2FE]",
        iconColor: "text-[#0284C7]",
      },
      {
        id: "other",
        label: isEn ? "All Fields" : "Semua Bidang",
        keywords: [],
        icon: Compass,
        bg: "bg-[#F8FAFC]",
        iconBg: "bg-[#E2E8F0]",
        iconColor: "text-[#475569]",
      },
    ],
    [isEn]
  );

  const matchesClusterTile = (catText: string, titleText: string, sectorText?: string | null) => {
    if (clusterTile === "ALL" || clusterTile === "other") return true;
    const found = explorationClusters.find((c) => c.id === clusterTile);
    if (!found || found.keywords.length === 0) return true;
    const haystack = `${catText} ${titleText} ${sectorText || ""}`.toLowerCase();
    return found.keywords.some((kw) => haystack.includes(kw));
  };

  const filteredOccupations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return occupations.filter((o) => {
      if (category !== "ALL" && o.category !== category) return false;
      if (!matchesClusterTile(o.category, o.title, o.industrySector)) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.educationPaths.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
      );
    });
  }, [occupations, category, clusterTile, search]);

  const filteredRecommendations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recommendations.filter((r) => {
      if (category !== "ALL" && r.category !== category) return false;
      if (!matchesClusterTile(r.category, r.title, r.industrySector)) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.educationPaths || "").toLowerCase().includes(q)
      );
    });
  }, [recommendations, category, clusterTile, search]);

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
    <div className="min-h-screen text-[#172033] font-sans pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-5">
        {feedbackBanner && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] px-5 py-3 text-xs font-semibold text-[#1E40AF] flex items-center justify-between gap-3">
            <span>{feedbackBanner}</span>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="text-[11px] font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              {isEn ? "Dismiss" : "Tutup"}
            </button>
          </div>
        )}

        {/* Clean Frame 13 Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172554]">
              {isEn ? "Career Exploration Map" : "Peta Eksplorasi Karier"}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] leading-snug">
              {isEn
                ? `Explore ${occupations.length} O*NET & KBJI occupations matched by RIASEC (40%), skills (30%), study (20%), and proof (10%).`
                : `Jelajahi ${occupations.length} bidang karier O*NET & KBJI sesuai kecocokan minat RIASEC (40%), skill (30%), studi (20%), dan bukti (10%).`}
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("RECOMMENDED")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                activeTab === "RECOMMENDED"
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : "bg-white text-[#475569] border-[#DCE7F7] hover:border-[#2563EB]"
              }`}
            >
              <span>
                {isEn ? `Recommended (${recommendations.length})` : `Rekomendasi (${recommendations.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("ALL")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                activeTab === "ALL"
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : "bg-white text-[#475569] border-[#DCE7F7] hover:border-[#2563EB]"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>
                {isEn ? `All (${occupations.length})` : `Katalog (${occupations.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("GOALS")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                activeTab === "GOALS"
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : "bg-white text-[#475569] border-[#DCE7F7] hover:border-[#2563EB]"
              }`}
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>
                {isEn ? `Saved (${savedCareers.length})` : `Target (${savedCareers.length})`}
              </span>
            </button>
          </div>
        </section>

        {/* Compact Single-Row 8-Category Exploration Bar + Search */}
        <section className="kutub-card p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {explorationClusters.map((tile) => {
              const Icon = tile.icon;
              const isSelected = clusterTile === tile.id || (tile.id === "other" && clusterTile === "ALL");
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    const next = tile.id === "other" ? "ALL" : clusterTile === tile.id ? "ALL" : tile.id;
                    setClusterTile(next);
                    if (activeTab === "GOALS") setActiveTab("ALL");
                  }}
                  className={`group rounded-xl border px-2.5 py-2.5 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#2563EB] bg-[#EFF6FF] shadow-xs"
                      : "border-[#DCE7F7] bg-[#F8FBFF] hover:border-[#2563EB]/60 hover:bg-white"
                  }`}
                >
                  <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${tile.iconBg} ${tile.iconColor}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-bold text-[#172554] leading-tight line-clamp-1">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab !== "GOALS" && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-[#EDF3FC]">
              <select
                aria-label={isEn ? "Filter by career cluster" : "Filter klaster bidang karier"}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full sm:w-auto rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] px-3.5 py-2 text-xs font-semibold text-[#172554] focus:border-[#2563EB] focus:bg-white focus:outline-none cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === "ALL" ? (isEn ? "All Career Clusters" : "Semua Klaster Bidang") : c}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
                <input
                  type="text"
                  aria-label={isEn ? "Search occupations" : "Cari profesi"}
                  placeholder={
                    isEn
                      ? "Search occupation, skill, or study pathway..."
                      : "Cari nama profesi, bidang, atau jalur pendidikan..."
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE7F7] bg-[#F4F8FF] pl-9 pr-4 py-2 text-xs font-medium text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>

        {/* Personal Career Profile Synthesis Panel */}
        <CareerProfilePanel
          profile={careerProfile}
          isGuest={isGuest}
          isEn={isEn}
          recalculating={recalculating}
          onRecalculate={handleRecalculate}
          onOpenGoalsTab={() => setActiveTab("GOALS")}
        />

        {loading ? (
          <KoriLoadingView
            compact
            title={isEn ? "Kori is calculating career fit…" : "Kori sedang mengalkulasi kecocokan karier…"}
            subtitle={isEn ? "Evaluating O*NET & KBJI alignments." : "Mengevaluasi keselarasan O*NET & KBJI."}
          />
        ) : activeTab === "RECOMMENDED" ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {isEn
                  ? `Recommended Career Matches (${filteredRecommendations.length})`
                  : `Rekomendasi Karier Personal (${filteredRecommendations.length} Profesi)`}
              </span>
              <span className="text-xs font-mono text-[#64748B]">SORTED BY S_fit</span>
            </div>

            {isGuest ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center space-y-3 shadow-2xs">
                <AlertCircle className="h-7 w-7 text-[#D97706] mx-auto" />
                <h3 className="text-base font-bold text-[#172033]">
                  {isEn
                    ? "Sign in to view personalized recommendations"
                    : "Masuk untuk melihat rekomendasi personal Anda"}
                </h3>
                <p className="text-xs text-[#64748B] max-w-md mx-auto">
                  {isEn
                    ? "Recommendations combine your RIASEC assessment results, competencies, and study profile."
                    : "Rekomendasi menggabungkan hasil asesmen RIASEC, bukti kompetensi, dan profil studi Anda."}
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <Link
                    href="/login"
                    className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
                  >
                    {isEn ? "Sign In" : "Masuk Sekarang"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ALL")}
                    className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    {isEn ? "Browse Catalog Instead" : "Lihat Katalog Okupasi"}
                  </button>
                </div>
              </div>
            ) : filteredRecommendations.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
                <p className="text-sm font-bold text-[#172033]">
                  {isEn ? "No recommendations match your current filter." : "Tidak ada rekomendasi yang cocok dengan filter."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRecommendations.map((rec, idx) => {
                  const isTarget = targetCareerId === rec.occupationId;
                  const isSaved = savedIdSet.has(rec.occupationId);
                  const isCompared = compareSlugs.includes(rec.slug);
                  const breakdown = rec.factors?.breakdown;

                  return (
                    <div
                      key={rec.id}
                      className={`rounded-2xl border p-6 shadow-2xs transition-colors space-y-5 bg-white ${
                        isTarget
                          ? "border-[#0D9488] ring-1 ring-[#0D9488]/30"
                          : "border-[#E2E8F0] hover:border-[#2563EB]/60"
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-[#2563EB]">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB] border border-[#DBEAFE]">
                              <Star className="h-3 w-3 text-[#2563EB] fill-[#2563EB]" />
                              {rec.matchScore}% {isEn ? "FIT" : "KECOCOKAN"}
                            </span>
                            <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11px] font-semibold text-[#475569]">
                              {rec.category}
                            </span>
                            {(rec.hollandCode || rec.factors?.holland_code) && (
                              <span className="font-mono text-[11px] font-bold text-[#1E40AF] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full">
                                RIASEC: {rec.hollandCode || rec.factors?.holland_code}
                              </span>
                            )}
                            <span className="text-xs text-[#64748B]">
                              Prospek: <strong className="text-[#0D9488] uppercase">{rec.outlook}</strong>
                            </span>
                          </div>

                          <h2 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                            {rec.title}
                          </h2>

                          <p className="text-xs sm:text-sm text-[#475569] max-w-4xl leading-relaxed">
                            {rec.description}
                          </p>
                        </div>

                        {/* Action Toolbar */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                          <button
                            type="button"
                            onClick={() => toggleCompareSlug(rec.slug)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              isCompared
                                ? "border-[#2563EB] bg-[#2563EB] text-white"
                                : "border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F8FAFC]"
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
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              isSaved
                                ? "border-[#FDE68A] bg-[#FEF3C7] text-[#D97706]"
                                : "border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F8FAFC]"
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
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              isTarget
                                ? "bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E]"
                                : "bg-white border border-[#E2E8F0] text-[#172033] hover:bg-[#EFF6FF]"
                            }`}
                          >
                            {isTarget ? (
                              <>
                                <Check className="h-3.5 w-3.5" />{" "}
                                {isEn ? "Active Target" : "Sasaran Aktif"}
                              </>
                            ) : (
                              <>
                                <Target className="h-3.5 w-3.5 text-[#2563EB]" />{" "}
                                {isEn ? "Set Goal" : "Jadikan Target"}
                              </>
                            )}
                          </button>

                          <Link
                            href={`/career-map/${rec.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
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
                              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-[11px] font-bold text-[#475569]">
                                <span>{metric.label}</span>
                                <span className="text-[#2563EB]">{metric.val}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#2563EB]"
                                  style={{ width: `${metric.val}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="rounded-2xl bg-[#F8FAFC] p-4 border border-[#E2E8F0] text-xs space-y-3">
                        <div className="flex items-start gap-2.5">
                          <Bot className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="font-bold text-[#172033]">
                              {isEn ? "Recommendation Rationale:" : "Rasionalisasi Kecocokan:"}
                            </p>
                            <p className="text-[#475569] text-[11px] leading-relaxed">
                              {rec.factors.interest_fit}
                              {rec.factors.recommendation_explanation
                                ? `: ${rec.factors.recommendation_explanation}`
                                : ""}
                            </p>
                            {(rec.educationPaths || rec.factors.education_fit) && (
                              <p className="text-[11px] text-[#334155] inline-flex items-center gap-1.5 pt-0.5">
                                <GraduationCap className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                                <strong>{isEn ? "Study Pathway:" : "Jalur Studi:"}</strong>{" "}
                                {rec.educationPaths || rec.factors.education_fit}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
                          {rec.factors.matched_skills && rec.factors.matched_skills.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-[#172033] text-[11px]">
                                {isEn ? "Matched Skills:" : "Kompetensi Cocok:"}
                              </span>
                              {rec.factors.matched_skills.map((s) => (
                                <span
                                  key={s}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[10px] font-semibold text-[#0F766E]"
                                >
                                  <Check className="h-2.5 w-2.5" /> {s}
                                </span>
                              ))}
                            </div>
                          )}

                          {rec.factors.gap_skills && rec.factors.gap_skills.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-[#172033] text-[11px]">
                                {isEn ? "Skills to Develop:" : "Perlu Dikembangkan:"}
                              </span>
                              {rec.factors.gap_skills.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-semibold text-[#D97706]"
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
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                {isEn ? "All Occupations & Study Pathways" : "Katalog Profesi & Jalur Pendidikan"} ({filteredOccupations.length})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredOccupations.map((occ, idx) => {
                const isSaved = savedIdSet.has(occ.id);
                const isTarget = targetCareerId === occ.id;
                const isCompared = compareSlugs.includes(occ.slug);
                const hint = matchHints[occ.id];

                return (
                  <div
                    key={occ.id}
                    className={`rounded-2xl border p-6 shadow-2xs transition-colors flex flex-col justify-between space-y-4 bg-white ${
                      isTarget
                        ? "border-[#0D9488] ring-1 ring-[#0D9488]/30"
                        : "border-[#E2E8F0] hover:border-[#2563EB]"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#64748B]">
                          OCC // {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {hint && (
                            <span className="rounded-full bg-[#CCFBF1] px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                              {hint.matchScore}% FIT
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold text-[#1E40AF] bg-[#EFF6FF] px-2 py-0.5 rounded-full">
                            {occ.hollandCode}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-[#172033] tracking-tight leading-snug">
                        {occ.title}
                      </h3>

                      <p className="text-xs text-[#64748B] line-clamp-3 leading-relaxed">
                        {occ.description}
                      </p>

                      <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1 text-[11px]">
                        <p className="font-bold text-[#172033] inline-flex items-center gap-1">
                          <GraduationCap className="h-3 w-3 text-[#2563EB]" />{" "}
                          {isEn ? "Study Pathway" : "Jalur Pendidikan"}
                        </p>
                        <p className="text-[#475569] line-clamp-2">
                          {occ.educationPaths}
                        </p>
                      </div>

                      {occ.salaryRange && (
                        <p className="text-[11px] font-mono text-[#64748B]">
                          GAJI: <strong className="text-[#172033] font-sans">{occ.salaryRange}</strong>
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompareSlug(occ.slug)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            isCompared
                              ? "border-[#2563EB] bg-[#2563EB] text-white"
                              : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2563EB]"
                          }`}
                        >
                          {isCompared ? "✓ Compare" : "Compare"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSave(occ.id)}
                          className={`rounded-lg border p-1.5 transition-colors cursor-pointer ${
                            isSaved
                              ? "border-[#FDE68A] bg-[#FEF3C7] text-[#D97706]"
                              : "border-[#E2E8F0] text-[#64748B] hover:text-[#172033]"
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
                          className={`rounded-lg border p-1.5 transition-colors cursor-pointer ${
                            isTarget
                              ? "border-[#99F6E4] bg-[#CCFBF1] text-[#0D9488]"
                              : "border-[#E2E8F0] text-[#64748B] hover:border-[#2563EB] hover:text-[#2563EB]"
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
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline transition-colors"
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
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {isEn
                  ? "CAREER GOAL MANAGEMENT & SAVED PATHWAYS"
                  : "MANAJEMEN SASARAN & RENCANA KARIER TERSIMPAN"}
              </span>
            </div>

            {isGuest ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center space-y-3">
                <p className="text-sm font-bold text-[#172033]">
                  {isEn ? "Sign in to manage saved career goals." : "Masuk untuk mengelola sasaran dan daftar karier tersimpan."}
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white"
                >
                  {isEn ? "Sign In" : "Masuk Sekarang"}
                </Link>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
                        <Target className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono font-bold uppercase text-[#64748B]">
                          {isEn ? "PRIMARY CAREER GOAL" : "SASARAN KARIER UTAMA"}
                        </p>
                        <h3 className="text-lg sm:text-xl font-bold text-[#172033]">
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
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#475569] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {isEn ? "Clear Goal" : "Lepas Sasaran"}
                        </button>
                        <Link
                          href="/development-plans"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors"
                        >
                          <Briefcase className="h-3.5 w-3.5" />
                          {isEn ? "Open IDP" : "Susun IDP di DEVELOP"}
                        </Link>
                      </div>
                    )}
                  </div>

                  {careerProfile?.targetCareer && (
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs text-[#475569] space-y-1">
                      <p>
                        <strong className="text-[#172033]">{isEn ? "Recommended Study Pathways:" : "Jalur Pendidikan Relevan:"}</strong>{" "}
                        {careerProfile.targetCareer.educationPaths}
                      </p>
                      <p>
                        <strong className="text-[#172033]">{isEn ? "Cluster:" : "Bidang:"}</strong> {careerProfile.targetCareer.category} ·{" "}
                        <strong className="text-[#2563EB]">Holland:</strong> {careerProfile.targetCareer.hollandCode}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                    {isEn ? `Saved Career Pathways (${savedCareers.length})` : `Jalur Karier Tersimpan (${savedCareers.length})`}
                  </h3>

                  {savedCareers.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center space-y-2">
                      <Bookmark className="h-6 w-6 text-[#94A3B8] mx-auto" />
                      <p className="text-xs font-semibold text-[#64748B]">
                        {isEn
                          ? "No saved pathways yet. Bookmark promising careers from Recommendations or All Occupations."
                          : "Belum ada jalur karier tersimpan."}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {savedCareers.map((item) => (
                        <div
                          key={item.savedCareerId}
                          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs flex flex-col justify-between space-y-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[10px] font-bold text-[#475569]">
                                {item.category}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {item.matchScore !== null && (
                                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#2563EB]">
                                    {item.matchScore}% FIT
                                  </span>
                                )}
                                <span className="font-mono text-[10px] font-bold text-[#64748B]">
                                  {item.hollandCode}
                                </span>
                              </div>
                            </div>

                            <h4 className="text-lg font-bold text-[#172033]">{item.title}</h4>
                            <p className="text-xs text-[#64748B] line-clamp-2">{item.description}</p>
                            <p className="text-[11px] text-[#475569]">
                              <strong className="inline-flex items-center gap-1 text-[#172033]">
                                <GraduationCap className="h-3 w-3 text-[#2563EB]" /> Studi:
                              </strong>{" "}
                              {item.educationPaths}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSetTarget(item.occupationId)}
                                className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${
                                  targetCareerId === item.occupationId
                                    ? "bg-[#CCFBF1] text-[#0F766E]"
                                    : "bg-[#2563EB] text-white hover:bg-[#1E40AF]"
                                }`}
                              >
                                {targetCareerId === item.occupationId
                                  ? isEn ? "Active Target" : "Target Aktif"
                                  : isEn ? "Set Goal" : "Jadikan Target"}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleCompareSlug(item.slug)}
                                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569] hover:border-[#2563EB] cursor-pointer"
                              >
                                {compareSlugs.includes(item.slug) ? "✓ Compare" : "Compare"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSave(item.occupationId)}
                                className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                                title={isEn ? "Remove" : "Hapus"}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <Link
                              href={`/career-map/${item.slug}`}
                              className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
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

        {/* Interactive Visual Trajectory Explorer */}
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
      </div>

      {/* Floating Compare Tray */}
      {compareSlugs.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-3xl rounded-2xl border border-[#DBEAFE] bg-white text-[#172033] px-5 py-3 shadow-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            <Scale className="h-4 w-4 text-[#2563EB] shrink-0" />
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
                  className="shrink-0 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-1 text-[11px] font-semibold text-[#1E40AF] hover:bg-[#FEE2E2] hover:text-[#DC2626] transition-colors cursor-pointer"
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
              className="text-[11px] font-semibold text-[#64748B] hover:text-[#172033] cursor-pointer"
            >
              {isEn ? "Reset" : "Hapus"}
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              disabled={compareSlugs.length < 2}
              className="rounded-xl bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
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
