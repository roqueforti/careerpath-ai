"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Briefcase,
  Search,
  Calendar,
  MapPin,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Check,
  Radio,
  ArrowUpRight,
  ArrowRight,
  Plus,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import MatchMethodologyBanner, {
  MatchMethodologyInfo,
} from "@/components/match/MatchMethodologyBanner";
import CreateOpportunityModal from "@/components/match/CreateOpportunityModal";

interface OpportunityItem {
  id: string;
  title: string;
  type: "INTERNSHIP" | "SCHOLARSHIP" | "TRAINING" | "JOB";
  organization: string;
  location: string;
  workType: "REMOTE" | "HYBRID" | "ON_SITE";
  educationLevel: string;
  description: string;
  requirements: string[];
  deadline?: string | null;
  availabilityStatus: "OPEN" | "CLOSING_SOON" | "EXPIRED";
  url: string;
  isActive: boolean;
  isSaved?: boolean;
  proveMatchScore?: number | null;
  matchStatus?: "ELIGIBLE" | "POTENTIAL_MATCH" | "NOT_ELIGIBLE" | null;
  compatibilityExplanation?: string | null;
  matchedCompetencies?: string[];
  missingCompetencies?: string[];
}

interface DiagnosisResult {
  status: "ELIGIBLE" | "POTENTIAL_MATCH" | "NOT_ELIGIBLE";
  matchPercentage: number;
  breakdown?: {
    competencyEvidence: number;
    educationFit: number;
    careerGoalAlignment: number;
    portfolioReadiness: number;
  };
  compatibilityExplanation?: string;
  fulfilledRequirements: string[];
  unfulfilledRequirements: string[];
  recommendedActions?: Array<{ title: string; reason: string; href: string }>;
  actionableRecommendations: string;
}

export default function OpportunitiesPage() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [methodology, setMethodology] = useState<MatchMethodologyInfo | null>(null);
  const [competenciesCatalog, setCompetenciesCatalog] = useState<
    Array<{ id: string; name: string; category: string }>
  >([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [typeFilter, setTypeFilter] = useState("ALL");
  const [workTypeFilter, setWorkTypeFilter] = useState("ALL");
  const [eduFilter, setEduFilter] = useState("SEMUA");
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"MATCH" | "DEADLINE">("MATCH");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshNonce, setRefreshNonce] = useState(0);

  // Diagnostic modal state
  const [diagModalOpen, setDiagModalOpen] = useState(false);
  const [diagLoading, setDiagLoading] = useState(false);
  const [activeOpp, setActiveOpp] = useState<OpportunityItem | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadOpportunities() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          type: typeFilter,
          workType: workTypeFilter,
          educationLevel: eduFilter,
          search,
          savedOnly: savedOnly ? "1" : "0",
        });

        const res = await fetch(`/api/opportunities?${params.toString()}`);
        if (!cancelled && res.ok) {
          const json = await res.json();
          setOpportunities(json.opportunities || []);
          setMethodology(json.methodology ?? null);
          setCompetenciesCatalog(json.competenciesCatalog || []);
          setIsAuthenticated(Boolean(json.summary?.isAuthenticated));
          setUserRole(json.summary?.userRole ?? null);
        }
      } catch (err) {
        console.error("Error loading opportunities:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadOpportunities();
    return () => {
      cancelled = true;
    };
  }, [typeFilter, workTypeFilter, eduFilter, savedOnly, search, refreshNonce]);

  const sortedOpportunities = useMemo(() => {
    const copy = [...opportunities];
    if (sortBy === "MATCH" && isAuthenticated) {
      copy.sort((a, b) => (b.proveMatchScore ?? -1) - (a.proveMatchScore ?? -1));
    }
    return copy;
  }, [opportunities, sortBy, isAuthenticated]);

  const savedCount = useMemo(
    () => opportunities.filter((o) => o.isSaved).length,
    [opportunities]
  );
  const eligibleCount = useMemo(
    () => opportunities.filter((o) => o.matchStatus === "ELIGIBLE").length,
    [opportunities]
  );

  async function handleToggleSave(oppId: string) {
    try {
      const res = await fetch("/api/opportunities/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId: oppId }),
      });
      if (res.ok) {
        const json = await res.json();
        setOpportunities((prev) =>
          prev.map((o) => (o.id === oppId ? { ...o, isSaved: json.isSaved } : o))
        );
      }
    } catch (err) {
      console.error("Error saving opportunity:", err);
    }
  }

  async function handleOpenDiagnosis(opp: OpportunityItem) {
    setActiveOpp(opp);
    setDiagModalOpen(true);
    setDiagLoading(true);
    setDiagnosis(null);

    try {
      const res = await fetch(`/api/opportunities/${opp.id}/eligibility`);
      if (res.ok) {
        const json = await res.json();
        setDiagnosis(json.diagnosis);
      }
    } catch (err) {
      console.error("Error fetching diagnosis:", err);
    } finally {
      setDiagLoading(false);
    }
  }

  const types = [
    { label: isEn ? "ALL OPPORTUNITIES" : "SEMUA PELUANG", val: "ALL" },
    { label: isEn ? "INTERNSHIP" : "MAGANG / INTERNSHIP", val: "INTERNSHIP" },
    { label: isEn ? "SCHOLARSHIP" : "BEASISWA", val: "SCHOLARSHIP" },
    { label: isEn ? "EMPLOYMENT" : "KARIER / KERJA", val: "JOB" },
    { label: isEn ? "TRAINING" : "PELATIHAN", val: "TRAINING" },
  ];

  const eduLevels = ["SEMUA", "SMP", "SMA_SMK", "MAHASISWA"];
  const isAdmin = userRole === "PLATFORM_ADMIN" || userRole === "INSTITUTION_ADMIN";

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 selection:bg-red-600 selection:text-white pb-16 font-sans">
      {/* 1. Telemetry Strip */}
      <div className="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-6 font-mono text-[11px] font-bold uppercase tracking-widest text-stone-600 dark:text-stone-400 items-center">
          <span className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-red-600 animate-pulse" />
            MODUL MATCH // OPPORTUNITY RADAR
          </span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span>INTERNSHIP · SCHOLARSHIP · EMPLOYMENT</span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span className="text-red-600 font-black">OPEN OPPORTUNITIES: {opportunities.length}</span>
          <span className="text-stone-300 dark:text-stone-700">/</span>
          <span>SAVED: {savedCount}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* 2. Editorial Masthead & Filter HUD */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800 pb-8 lg:pb-0 lg:pr-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-stone-900 text-white dark:bg-white dark:text-stone-950 px-2.5 py-1 rounded">
                    MATCH ENGINE // 2026
                  </span>
                  <span className="font-mono text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                    COMPETENCY & PROVE MATCHING
                  </span>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isEn ? "Publish Opportunity" : "Tambah Peluang"}
                  </button>
                )}
              </div>

              <div>
                <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-stone-950 dark:text-white leading-[0.94]">
                  RADAR ON <br />
                  <span className="text-red-600 underline decoration-red-200 underline-offset-8">
                    OPPORTUNITY.
                  </span>
                </h1>
                <p className="mt-4 text-sm text-stone-600 dark:text-stone-400 max-w-xl leading-relaxed">
                  {isEn
                    ? "Discover internships, scholarships, training, and employment matched objectively against your Career Profile, Skill Passport evidence, and academic qualifications."
                    : "Temukan peluang magang, beasiswa, pelatihan, dan karier kerja yang dicocokkan secara transparan terhadap profil karier, Paspor Kompetensi PROVE, dan jenjang pendidikanmu."}
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="space-y-2 pt-1">
                <span className="font-mono text-[10px] uppercase font-bold text-stone-400 tracking-wider block">
                  {isEn ? "OPPORTUNITY CATEGORY" : "KATEGORI PELUANG"}
                </span>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
                  {types.map((t) => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setTypeFilter(t.val)}
                      className={`shrink-0 font-mono text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-bold ${
                        typeFilter === t.val
                          ? "bg-stone-950 text-white shadow-xs dark:bg-white dark:text-stone-950"
                          : "bg-white text-stone-600 border border-stone-200 hover:border-stone-900 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}

                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => setSavedOnly(!savedOnly)}
                      className={`shrink-0 inline-flex items-center gap-1.5 font-mono text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-bold border ${
                        savedOnly
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-stone-600 border-stone-200 hover:border-red-600 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-700"
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${savedOnly ? "fill-white" : ""}`} />
                      {isEn ? `SAVED (${savedCount})` : `TERSIMPAN (${savedCount})`}
                    </button>
                  )}
                </div>
              </div>

              {/* Education, WorkType, Sort & Search */}
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {eduLevels.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setEduFilter(e)}
                      className={`shrink-0 font-mono text-[11px] px-3 py-1.5 rounded-full transition-all cursor-pointer font-bold ${
                        eduFilter === e
                          ? "bg-red-600 text-white"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300"
                      }`}
                    >
                      {e === "SEMUA" ? (isEn ? "ALL LEVELS" : "SEMUA JENJANG") : e}
                    </button>
                  ))}

                  <select
                    value={workTypeFilter}
                    onChange={(e) => setWorkTypeFilter(e.target.value)}
                    className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-mono font-bold text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 cursor-pointer"
                  >
                    <option value="ALL">{isEn ? "All Modes" : "Semua Mode"}</option>
                    <option value="REMOTE">REMOTE</option>
                    <option value="HYBRID">HYBRID</option>
                    <option value="ON_SITE">ON_SITE</option>
                  </select>

                  {isAuthenticated && (
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as "MATCH" | "DEADLINE")}
                      className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-mono font-bold text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 cursor-pointer"
                    >
                      <option value="MATCH">{isEn ? "Sort: Match Score" : "Urut: Kecocokan"}</option>
                      <option value="DEADLINE">{isEn ? "Sort: Deadline" : "Urut: Tenggat"}</option>
                    </select>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute left-3.5 top-3 h-3.5 w-3.5 text-stone-400" />
                  <input
                    type="text"
                    placeholder={
                      isEn
                        ? "Search position, organization, location, or skill..."
                        : "Cari posisi, penyelenggara, lokasi, atau kualifikasi..."
                    }
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-full border border-stone-200 bg-white pl-9 pr-4 py-2.5 text-xs font-medium text-stone-900 focus:border-red-600 focus:outline-none dark:border-stone-800 dark:bg-stone-900 dark:text-white shadow-2xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Dashboard Metrics & Exhibit Card */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="relative h-64 sm:h-72 rounded-3xl overflow-hidden border border-stone-200/90 dark:border-stone-800 shadow-xl group">
              <Image
                src="/collaborative_mentoring_sofa.jpg"
                alt="Students reviewing matched internships and scholarships"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />

              <div className="absolute top-4 left-4 bg-stone-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white font-mono text-[11px] font-bold flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {isAuthenticated ? "PERSONALIZED MATCHING ACTIVE" : "PUBLIC CATALOG VIEW"}
              </div>

              <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-4 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-lg flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                    OPPORTUNITIES IN RADAR
                  </span>
                  <div className="text-2xl font-black text-stone-950 dark:text-white flex items-baseline gap-2">
                    {sortedOpportunities.length} ITEMS
                    <span className="text-xs font-bold text-red-600">VERIFIED</span>
                  </div>
                </div>
                <Link
                  href="/portfolio"
                  className="rounded-full bg-stone-950 dark:bg-white dark:text-stone-950 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-600 transition-colors"
                >
                  PROVE Passport
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-stone-200/80 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
                <span className="font-mono text-[10px] text-stone-400 block uppercase">OPEN</span>
                <span className="text-xl font-black text-stone-950 dark:text-white">
                  {opportunities.length}
                </span>
              </div>
              <div className="rounded-2xl border border-stone-200/80 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
                <span className="font-mono text-[10px] text-emerald-600 block uppercase">ELIGIBLE</span>
                <span className="text-xl font-black text-emerald-600">{eligibleCount}</span>
              </div>
              <div className="rounded-2xl border border-stone-200/80 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
                <span className="font-mono text-[10px] text-red-600 block uppercase">SAVED</span>
                <span className="text-xl font-black text-red-600">{savedCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Documented Matching Methodology Banner */}
        <MatchMethodologyBanner methodology={methodology} isEn={isEn} />

        {/* 3. Opportunity Ledger */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-red-600 rounded-full" />
              <h2 className="text-sm font-black font-mono uppercase tracking-widest text-stone-950 dark:text-white">
                TALENT OPPORTUNITY LEDGER ({sortedOpportunities.length})
              </h2>
            </div>
            <span className="font-mono text-[11px] text-stone-500">
              TRANSPARENT MULTI-FACTOR MATCHING
            </span>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-red-600 border-t-transparent mx-auto mb-3" />
              <span className="font-mono text-xs uppercase tracking-widest text-stone-500 font-bold">
                {isEn ? "Calculating Compatibility..." : "Mengalkulasi Kecocokan Peluang..."}
              </span>
            </div>
          ) : sortedOpportunities.length > 0 ? (
            <div className="space-y-3.5">
              {sortedOpportunities.map((opp, idx) => (
                <div
                  key={opp.id}
                  className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 sm:p-7 shadow-2xs hover:shadow-md transition-all relative overflow-hidden group"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-stone-200 dark:bg-stone-700 group-hover:bg-red-600 transition-colors" />

                  <div className="pl-3 sm:pl-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-black uppercase text-stone-400">
                          MATCH // #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            opp.type === "INTERNSHIP"
                              ? "bg-stone-900 text-white border-stone-900"
                              : opp.type === "SCHOLARSHIP"
                                ? "bg-amber-100 text-amber-900 border-amber-300"
                                : opp.type === "TRAINING"
                                  ? "bg-red-100 text-red-900 border-red-200"
                                  : "bg-emerald-100 text-emerald-900 border-emerald-300"
                          }`}
                        >
                          {opp.type === "JOB" ? "EMPLOYMENT" : opp.type}
                        </span>
                        <span className="font-mono text-[10px] font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 px-2.5 py-0.5 rounded-full">
                          {opp.workType}
                        </span>
                        <span className="font-mono text-[10px] text-stone-500">
                          {opp.educationLevel}
                        </span>
                        {opp.proveMatchScore !== null && opp.proveMatchScore !== undefined && (
                          <span
                            className={`font-mono text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                              opp.matchStatus === "ELIGIBLE"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : opp.matchStatus === "POTENTIAL_MATCH"
                                  ? "bg-amber-50 text-amber-800 border-amber-200"
                                  : "bg-stone-100 text-stone-700 border-stone-200"
                            }`}
                          >
                            MATCH: {opp.proveMatchScore}% ({opp.matchStatus})
                          </span>
                        )}
                      </div>

                      <div>
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white group-hover:text-red-600 transition-colors"
                        >
                          {opp.title}
                        </Link>
                        <p className="text-xs font-bold text-red-600 uppercase tracking-wider font-mono mt-0.5">
                          {opp.organization}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-4xl line-clamp-2">
                        {opp.description}
                      </p>

                      {opp.compatibilityExplanation && (
                        <p className="text-[11px] font-medium text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-950/60 border border-stone-200/70 dark:border-stone-800 rounded-xl px-3 py-2">
                          {opp.compatibilityExplanation}
                        </p>
                      )}

                      {((opp.matchedCompetencies?.length || 0) > 0 ||
                        (opp.missingCompetencies?.length || 0) > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                          {opp.matchedCompetencies?.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800"
                            >
                              ✓ {c}
                            </span>
                          ))}
                          {opp.missingCompetencies?.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-800"
                            >
                              Gap: {c}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-stone-500 pt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-stone-400" /> {opp.location}
                        </span>
                        {opp.deadline && (
                          <span className="flex items-center gap-1 text-red-600 font-bold">
                            <Calendar className="h-3.5 w-3.5" />
                            {isEn ? "DEADLINE:" : "TENGGAT:"} {opp.deadline} ({opp.availabilityStatus})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-100 dark:border-stone-800">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleSave(opp.id)}
                          title={opp.isSaved ? "Hapus dari Simpanan" : "Simpan Peluang"}
                          className={`h-10 w-10 flex items-center justify-center rounded-full border transition-all cursor-pointer ${
                            opp.isSaved
                              ? "bg-red-50 border-red-300 text-red-600"
                              : "bg-white border-stone-200 text-stone-400 hover:text-stone-900 hover:border-stone-900 dark:bg-stone-800 dark:border-stone-700"
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${opp.isSaved ? "fill-red-600" : ""}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDiagnosis(opp)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2.5 font-mono text-xs font-black uppercase tracking-wider text-white shadow-sm hover:bg-red-700 transition-all cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {isEn ? "Analyze Fit" : "Audit Kelayakan"}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-4 py-2 font-mono text-xs font-bold text-stone-900 dark:text-white hover:border-stone-950"
                        >
                          {isEn ? "Details" : "Detail"} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <a
                          href={opp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-stone-300 dark:border-stone-700 bg-stone-950 dark:bg-white px-4 py-2 font-mono text-xs font-bold text-white dark:text-stone-950 hover:bg-red-600 hover:border-red-600"
                        >
                          {isEn ? "Apply" : "Daftar"} <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-stone-300 dark:border-stone-700 p-12 sm:p-16 text-center bg-white dark:bg-stone-900 space-y-4">
              <Briefcase className="h-12 w-12 text-stone-400 mx-auto mb-2" />
              <h3 className="text-xl font-black text-stone-950 dark:text-white">
                {isEn ? "NO OPPORTUNITIES MATCH THIS FILTER" : "TIDAK ADA PELUANG DENGAN FILTER INI"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("ALL");
                  setWorkTypeFilter("ALL");
                  setEduFilter("SEMUA");
                  setSavedOnly(false);
                  setSearch("");
                }}
                className="rounded-full bg-stone-950 px-5 py-2 font-mono text-xs font-bold text-white hover:bg-red-600 cursor-pointer"
              >
                RESET FILTER
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Audit Modal */}
      {diagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-stone-900 p-7 sm:p-8 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-600" />
                <h3 className="font-mono text-sm font-black uppercase tracking-wider text-stone-950 dark:text-white">
                  MATCH AUDIT // {activeOpp?.organization}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDiagModalOpen(false)}
                className="font-mono text-xs text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                TUTUP
              </button>
            </div>

            {diagLoading ? (
              <div className="p-12 text-center space-y-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-600 border-t-transparent mx-auto" />
                <p className="font-mono text-xs text-stone-500 font-bold uppercase tracking-wider">
                  {isEn ? "Evaluating requirements & PROVE passport..." : "Menganalisis prasyarat & Paspor PROVE..."}
                </p>
              </div>
            ) : diagnosis ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-stone-50 dark:bg-stone-950/60 p-4 border border-stone-200 dark:border-stone-800">
                  <div>
                    <span className="font-mono text-[10px] uppercase font-bold text-stone-500 block">
                      {isEn ? "ELIGIBILITY STATUS" : "STATUS KELAYAKAN"}
                    </span>
                    <span
                      className={`inline-block mt-1 font-mono text-xs font-black px-3 py-1 rounded-full border ${
                        diagnosis.status === "ELIGIBLE"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : diagnosis.status === "POTENTIAL_MATCH"
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : "bg-red-100 text-red-800 border-red-200"
                      }`}
                    >
                      {diagnosis.status}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-[10px] uppercase font-bold text-stone-500 block">
                      {isEn ? "MATCH SCORE" : "SKOR FIT"}
                    </span>
                    <span className="text-3xl font-black text-stone-950 dark:text-white font-mono">
                      {diagnosis.matchPercentage}%
                    </span>
                  </div>
                </div>

                {diagnosis.compatibilityExplanation && (
                  <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                    {diagnosis.compatibilityExplanation}
                  </p>
                )}

                <div className="space-y-2">
                  <h4 className="font-mono text-[11px] font-black uppercase text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    {isEn ? "Fulfilled:" : "Prasyarat Terpenuhi:"}
                  </h4>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300">
                    {diagnosis.fulfilledRequirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 bg-emerald-50/50 dark:bg-emerald-950/30 p-2 rounded-xl">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-[11px] font-black uppercase text-amber-700 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    {isEn ? "Missing / Needs Evidence:" : "Perlu Dilengkapi:"}
                  </h4>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300">
                    {diagnosis.unfulfilledRequirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 bg-amber-50/50 dark:bg-amber-950/30 p-2 rounded-xl">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                    {diagnosis.unfulfilledRequirements.length === 0 && (
                      <li className="text-emerald-700 font-bold text-xs">
                        {isEn ? "All requirements fulfilled!" : "Semua prasyarat telah terpenuhi!"}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="rounded-2xl bg-stone-100 dark:bg-stone-800 p-3.5 text-xs text-stone-700 dark:text-stone-300 space-y-2">
                  <span className="font-mono text-[10px] uppercase font-black text-stone-950 dark:text-white block">
                    {isEn ? "RECOMMENDED ACTIONS:" : "REKOMENDASI TINDAK LANJUT:"}
                  </span>
                  <p className="leading-relaxed">{diagnosis.actionableRecommendations}</p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-stone-500">
                {isEn
                  ? "Sign in to view your personalized compatibility analysis."
                  : "Silakan masuk ke akun untuk melihat hasil audit kecocokan personal."}
              </div>
            )}

            <div className="flex justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
              {activeOpp && (
                <Link
                  href={`/opportunities/${activeOpp.id}`}
                  onClick={() => setDiagModalOpen(false)}
                  className="rounded-full bg-red-600 px-5 py-2 font-mono text-xs font-bold text-white"
                >
                  {isEn ? "Open Full Detail" : "Buka Detail Lengkap"}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setDiagModalOpen(false)}
                className="rounded-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 px-5 py-2 font-mono text-xs font-bold text-stone-800 dark:text-white cursor-pointer"
              >
                {isEn ? "Close" : "Tutup"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <CreateOpportunityModal
          competencies={competenciesCatalog}
          isEn={isEn}
          onClose={() => setShowCreateModal(false)}
          onCreated={async () => setRefreshNonce((n) => n + 1)}
        />
      )}
    </div>
  );
}
