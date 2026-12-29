"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Briefcase,
  Search,
  Calendar,
  MapPin,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Bot,
  Check,
  Radio,
  ArrowUpRight,
  ArrowRight,
  Plus,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { KoriCompanionBanner, KoriLoadingView } from "@/components/KoriMascot";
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
  const openCount = useMemo(
    () => opportunities.filter((o) => o.availabilityStatus !== "EXPIRED").length,
    [opportunities]
  );

  const formatEduLevel = (edu: string) => {
    if (edu === "SEMUA") return isEn ? "All Levels" : "Semua Jenjang";
    if (edu === "SMA_SMK") return "SMA / SMK / MA";
    if (edu === "MAHASISWA") return isEn ? "University" : "Mahasiswa";
    if (edu === "MAHASISWA_AKHIR") return isEn ? "Final Year" : "Mahasiswa Akhir";
    if (edu === "SMP") return "SMP / MTs";
    return edu;
  };

  const formatWorkType = (wt: OpportunityItem["workType"]) => {
    if (wt === "ON_SITE") return isEn ? "On-Site" : "Tatap Muka";
    if (wt === "HYBRID") return "Hybrid";
    return "Remote";
  };

  const formatMatchStatus = (st: "ELIGIBLE" | "POTENTIAL_MATCH" | "NOT_ELIGIBLE") => {
    if (st === "ELIGIBLE") return isEn ? "Eligible" : "Siap Lamar";
    if (st === "POTENTIAL_MATCH") return isEn ? "Potential Match" : "Potensi Cocok";
    return isEn ? "Missing Prereqs" : "Perlu Lengkapi Syarat";
  };

  const formatAvailability = (av: OpportunityItem["availabilityStatus"]) => {
    if (av === "OPEN") return isEn ? "Open" : "Buka";
    if (av === "CLOSING_SOON") return isEn ? "Closing Soon" : "Segera Tutup";
    return isEn ? "Closed" : "Tutup";
  };

  return (
    <div className="min-h-screen bg-[#09111F] text-white selection:bg-[#0640E5] selection:text-white pb-16 font-sans">
      <div className="border-b border-white/10 bg-[#0B1426]/90 backdrop-blur-xl text-white overflow-x-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-5 text-xs font-semibold text-white/75 items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0640E5]/28 px-3 py-0.5 text-[11px] font-bold text-[#DBEAFE] border border-[#93C5FD]/30">
            <Radio className="h-3.5 w-3.5 text-[#93C5FD]" />
            MODUL 05 · MATCH
          </span>
          <span>{isEn ? "Internships · Scholarships · Roles" : "Magang · Beasiswa · Karier"}</span>
          <span className="text-white/25">|</span>
          <span className="text-[#93C5FD] font-bold">{isEn ? "Open:" : "Peluang Terbuka:"} {openCount}</span>
          <span className="text-white/25">|</span>
          <span>{isEn ? "Saved:" : "Tersimpan:"} <strong className="text-white">{savedCount}</strong></span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/12 pb-8 lg:pb-0 lg:pr-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-white/10 border border-white/18 text-white px-2.5 py-1 rounded-full">
                    {isEn ? "MATCH ENGINE · LIVE" : "MATCH ENGINE · AKTIF"}
                  </span>
                  <span className="text-[11px] font-bold text-[#DBEAFE] bg-[#0640E5]/28 border border-[#93C5FD]/30 px-2.5 py-1 rounded-full">
                    COMPETENCY &amp; PROVE MATCHING
                  </span>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-1.5 text-xs font-semibold text-[#09111F] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isEn ? "Publish Opportunity" : "Tambah Peluang"}
                  </button>
                )}
              </div>

              <div>
                <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-white leading-[0.94]">
                  RADAR ON <br />
                  <span className="text-[#93C5FD]">
                    OPPORTUNITY.
                  </span>
                </h1>
                <p className="mt-4 text-sm text-white/70 max-w-xl leading-relaxed">
                  {isEn
                    ? "Discover internships, scholarships, training, and employment matched objectively against your Career Profile, Skill Passport evidence, and academic qualifications."
                    : "Temukan peluang magang, beasiswa, pelatihan, dan karier kerja yang dicocokkan secara transparan terhadap profil karier, Paspor Kompetensi PROVE, dan jenjang pendidikanmu."}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <span className="text-[11px] uppercase font-bold text-white/55 tracking-wider block">
                  {isEn ? "OPPORTUNITY CATEGORY" : "KATEGORI PELUANG"}
                </span>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
                  {types.map((t) => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setTypeFilter(t.val)}
                      className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full transition-colors cursor-pointer font-bold border ${
                        typeFilter === t.val
                          ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                          : "bg-white/6 text-white/80 border-white/18 hover:bg-white/12"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}

                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => setSavedOnly(!savedOnly)}
                      className={`shrink-0 inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-colors cursor-pointer font-bold border ${
                        savedOnly
                          ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                          : "bg-white/6 text-white/80 border-white/18 hover:bg-white/12"
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${savedOnly ? "fill-[#09111F]" : ""}`} />
                      {isEn ? `SAVED (${savedCount})` : `TERSIMPAN (${savedCount})`}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {eduLevels.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setEduFilter(e)}
                      className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full transition-colors cursor-pointer font-bold border ${
                        eduFilter === e
                          ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                          : "bg-white/6 text-white/75 border-white/14 hover:bg-white/12"
                      }`}
                    >
                      {formatEduLevel(e)}
                    </button>
                  ))}

                  <select
                    id="opp-work-type-filter"
                    name="workTypeFilter"
                    aria-label={isEn ? "Filter work mode" : "Filter mode kerja"}
                    value={workTypeFilter}
                    onChange={(e) => setWorkTypeFilter(e.target.value)}
                    className="rounded-full border border-white/18 bg-[#09111F]/75 px-3.5 py-1.5 text-[11px] font-bold text-white cursor-pointer focus:border-[#5B83F6] focus:outline-none"
                  >
                    <option value="ALL">{isEn ? "All Modes" : "Semua Mode"}</option>
                    <option value="REMOTE">Remote</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="ON_SITE">{isEn ? "On-Site" : "Tatap Muka"}</option>
                  </select>

                  {isAuthenticated && (
                    <select
                      id="opp-sort-select"
                      name="sortBy"
                      aria-label={isEn ? "Sort opportunities" : "Urutkan peluang"}
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as "MATCH" | "DEADLINE")}
                      className="rounded-full border border-white/18 bg-[#09111F]/75 px-3.5 py-1.5 text-[11px] font-bold text-white cursor-pointer focus:border-[#5B83F6] focus:outline-none"
                    >
                      <option value="MATCH">{isEn ? "Sort: Match Score" : "Urut: Kecocokan"}</option>
                      <option value="DEADLINE">{isEn ? "Sort: Deadline" : "Urut: Tenggat"}</option>
                    </select>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute left-3.5 top-3 h-3.5 w-3.5 text-white/45" />
                  <input
                    id="opp-search-input"
                    name="opportunitySearch"
                    type="text"
                    aria-label={isEn ? "Search opportunities" : "Cari peluang"}
                    placeholder={
                      isEn
                        ? "Search position, organization, location, or skill..."
                        : "Cari posisi, penyelenggara, lokasi, atau kualifikasi..."
                    }
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-[10px] border border-white/18 bg-[#09111F]/75 pl-9 pr-4 py-2.5 text-xs font-medium text-white placeholder:text-white/40 focus:border-[#5B83F6] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl shadow-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#DBEAFE]">
                  OPPORTUNITIES IN RADAR
                </span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                  {isAuthenticated ? "PERSONALIZED MATCHING ACTIVE" : "PUBLIC CATALOG VIEW"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-2xl font-black text-white flex items-baseline gap-2 tabular-nums">
                    {sortedOpportunities.length} ITEMS
                    <span className="text-xs font-bold text-[#93C5FD]">VERIFIED</span>
                  </div>
                  <p className="text-[11px] text-white/70 mt-0.5">
                    {isEn
                      ? "Deterministic scoring connected to PROVE Skill Passport."
                      : "Skoring kesesuaian terhubung langsung ke Skill Passport PROVE."}
                  </p>
                </div>
                <Link
                  href="/portfolio"
                  className="shrink-0 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-[11px] font-semibold text-[#09111F] transition-colors"
                >
                  PROVE Passport
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center pt-1">
                <div className="rounded-2xl border border-white/14 bg-white/6 p-3">
                  <span className="font-mono text-[10px] text-white/60 block uppercase">{isEn ? "OPEN" : "BUKA"}</span>
                  <span className="text-xl font-black text-white tabular-nums">
                    {openCount}
                  </span>
                </div>
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3">
                  <span className="font-mono text-[10px] text-emerald-200 block uppercase">ELIGIBLE</span>
                  <span className="text-xl font-black text-emerald-300 tabular-nums">{eligibleCount}</span>
                </div>
                <div className="rounded-2xl border border-[#93C5FD]/30 bg-[#0640E5]/28 p-3">
                  <span className="font-mono text-[10px] text-[#DBEAFE] block uppercase">SAVED</span>
                  <span className="text-xl font-black text-white tabular-nums">{savedCount}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Documented Matching Methodology Banner */}
        <MatchMethodologyBanner methodology={methodology} isEn={isEn} />

        {/* 3. Opportunity Ledger */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/12 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-[#5B83F6] rounded-full" />
              <h2 className="text-sm font-black font-mono uppercase tracking-widest text-white">
                TALENT OPPORTUNITY LEDGER ({sortedOpportunities.length})
              </h2>
            </div>
            <span className="font-mono text-[11px] text-white/55">
              TRANSPARENT MULTI-FACTOR MATCHING
            </span>
          </div>

          <div className="mb-6">
            <KoriCompanionBanner
              badge="Kori · MATCH"
              step={6}
              message={
                isEn
                  ? "Kori ranks scholarships, internships, and entry roles using your verified competencies and Skill Passport."
                  : "Kori memeringkat beasiswa, magang, dan lowongan kerja berdasarkan bukti kompetensi dan Skill Passport milikmu."
              }
            />
          </div>

          {loading ? (
            <KoriLoadingView
              compact
              title={isEn ? "Kori is matching your opportunities…" : "Kori sedang mencocokkan peluang terbaik…"}
              subtitle={isEn ? "Scoring role fit and requirements." : "Menghitung kesesuaian syarat posisi."}
            />
          ) : sortedOpportunities.length > 0 ? (
            <div className="space-y-3.5">
              {sortedOpportunities.map((opp, idx) => (
                <div
                  key={opp.id}
                  className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-7 shadow-xl hover:border-white/30 transition-colors relative overflow-hidden group"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-white/15 group-hover:bg-[#5B83F6] transition-colors" />

                  <div className="pl-3 sm:pl-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-black uppercase text-white/55">
                          MATCH // #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            opp.type === "INTERNSHIP"
                              ? "bg-[#EFF6FF] text-[#09111F] border-[#EFF6FF]"
                              : opp.type === "SCHOLARSHIP"
                                ? "bg-amber-500/15 text-[#FDE68A] border-amber-400/30"
                                : opp.type === "TRAINING"
                                  ? "bg-[#0640E5]/28 text-[#DBEAFE] border-[#93C5FD]/30"
                                  : "bg-emerald-500/15 text-emerald-200 border-emerald-400/30"
                          }`}
                        >
                          {opp.type === "JOB" ? "EMPLOYMENT" : opp.type}
                        </span>
                        <span className="font-mono text-[10px] font-bold bg-white/8 border border-white/14 text-white/85 px-2.5 py-0.5 rounded-full">
                          {formatWorkType(opp.workType)}
                        </span>
                        <span className="font-mono text-[10px] text-white/55">
                          {formatEduLevel(opp.educationLevel)}
                        </span>
                        {opp.proveMatchScore !== null && opp.proveMatchScore !== undefined && opp.matchStatus && (
                          <span
                            className={`font-mono text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                              opp.matchStatus === "ELIGIBLE"
                                ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/30"
                                : opp.matchStatus === "POTENTIAL_MATCH"
                                  ? "bg-amber-500/15 text-[#FDE68A] border-amber-400/30"
                                  : "bg-white/8 text-white/75 border-white/18"
                            }`}
                          >
                            {isEn ? "FIT" : "COCOK"}: {opp.proveMatchScore}% · {formatMatchStatus(opp.matchStatus)}
                          </span>
                        )}
                      </div>

                      <div>
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-[#93C5FD] transition-colors"
                        >
                          {opp.title}
                        </Link>
                        <p className="text-xs font-bold text-[#93C5FD] uppercase tracking-wider font-mono mt-0.5">
                          {opp.organization}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-4xl line-clamp-2">
                        {opp.description}
                      </p>

                      {opp.compatibilityExplanation && (
                        <p className="text-[11px] font-medium text-white/80 bg-white/6 border border-white/12 rounded-xl px-3 py-2">
                          {opp.compatibilityExplanation}
                        </p>
                      )}

                      {((opp.matchedCompetencies?.length || 0) > 0 ||
                        (opp.missingCompetencies?.length || 0) > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                          {opp.matchedCompetencies?.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200"
                            >
                              ✓ {c}
                            </span>
                          ))}
                          {opp.missingCompetencies?.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-bold text-[#FDE68A]"
                            >
                              Gap: {c}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-white/60 pt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-white/50" /> {opp.location}
                        </span>
                        {opp.deadline && (
                          <span className="flex items-center gap-1 text-[#93C5FD] font-bold">
                            <Calendar className="h-3.5 w-3.5" />
                            {isEn ? "DEADLINE:" : "TENGGAT:"} {opp.deadline} ({formatAvailability(opp.availabilityStatus)})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/12">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleSave(opp.id)}
                          title={opp.isSaved ? "Hapus dari Simpanan" : "Simpan Peluang"}
                          className={`h-10 w-10 flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
                            opp.isSaved
                              ? "bg-[#0640E5]/28 border-[#93C5FD]/40 text-[#93C5FD]"
                              : "bg-white/8 border-white/18 text-white/70 hover:text-white hover:bg-white/15"
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${opp.isSaved ? "fill-[#93C5FD]" : ""}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDiagnosis(opp)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#09111F] transition-colors cursor-pointer"
                        >
                          <Bot className="h-3.5 w-3.5" />
                          {isEn ? "Analyze Fit" : "Audit Kelayakan"}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-4 py-2 font-mono text-xs font-bold text-white"
                        >
                          {isEn ? "Details" : "Detail"} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <a
                          href={opp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/35 hover:bg-[#0640E5]/55 px-4 py-2 font-mono text-xs font-bold text-white"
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
            <div className="rounded-3xl border border-dashed border-white/20 p-12 sm:p-16 text-center bg-[#0F1B33]/60 space-y-4">
              <Briefcase className="h-12 w-12 text-white/35 mx-auto mb-2" />
              <h3 className="text-xl font-black text-white">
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
                className="rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2 font-mono text-xs font-semibold text-[#09111F] cursor-pointer"
              >
                RESET FILTER
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Audit Modal */}
      {diagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040914]/80 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Audit Kelayakan Peluang">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-[#0F1B33]/95 backdrop-blur-2xl p-7 sm:p-8 shadow-2xl border border-white/18 text-white space-y-5">
            <div className="flex items-center justify-between border-b border-white/12 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#5B83F6]" />
                <h3 className="font-mono text-sm font-black uppercase tracking-wider text-white">
                  MATCH AUDIT // {activeOpp?.organization}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDiagModalOpen(false)}
                className="font-mono text-xs text-white/60 hover:text-white cursor-pointer"
              >
                TUTUP
              </button>
            </div>

            {diagLoading ? (
              <div className="p-12 text-center space-y-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5B83F6] border-t-transparent mx-auto" />
                <p className="font-mono text-xs text-white/60 font-bold uppercase tracking-wider">
                  {isEn ? "Evaluating requirements & PROVE passport..." : "Menganalisis prasyarat & Paspor PROVE..."}
                </p>
              </div>
            ) : diagnosis ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-white/6 p-4 border border-white/12">
                  <div>
                    <span className="font-mono text-[10px] uppercase font-bold text-white/55 block">
                      {isEn ? "ELIGIBILITY STATUS" : "STATUS KELAYAKAN"}
                    </span>
                    <span
                      className={`inline-block mt-1 font-mono text-xs font-black px-3 py-1 rounded-full border ${
                        diagnosis.status === "ELIGIBLE"
                          ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/30"
                          : diagnosis.status === "POTENTIAL_MATCH"
                            ? "bg-amber-500/15 text-[#FDE68A] border-amber-400/30"
                            : "bg-red-500/15 text-red-200 border-red-400/35"
                      }`}
                    >
                      {formatMatchStatus(diagnosis.status)}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-[10px] uppercase font-bold text-white/55 block">
                      {isEn ? "MATCH SCORE" : "SKOR FIT"}
                    </span>
                    <span className="text-3xl font-black text-white font-mono">
                      {diagnosis.matchPercentage}%
                    </span>
                  </div>
                </div>

                {diagnosis.compatibilityExplanation && (
                  <p className="text-xs text-white/80 leading-relaxed">
                    {diagnosis.compatibilityExplanation}
                  </p>
                )}

                <div className="space-y-2">
                  <h4 className="font-mono text-[11px] font-black uppercase text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    {isEn ? "Fulfilled:" : "Prasyarat Terpenuhi:"}
                  </h4>
                  <ul className="space-y-1 text-xs text-white/85">
                    {diagnosis.fulfilledRequirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 bg-emerald-500/15 border border-emerald-400/25 p-2 rounded-xl">
                        <Check className="h-3.5 w-3.5 text-emerald-300 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-[11px] font-black uppercase text-[#FDE68A] flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-[#FDE68A]" />
                    {isEn ? "Missing / Needs Evidence:" : "Perlu Dilengkapi:"}
                  </h4>
                  <ul className="space-y-1 text-xs text-white/85">
                    {diagnosis.unfulfilledRequirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 bg-amber-500/15 border border-amber-400/25 p-2 rounded-xl">
                        <span className="text-[#FDE68A] font-bold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                    {diagnosis.unfulfilledRequirements.length === 0 && (
                      <li className="text-emerald-300 font-bold text-xs">
                        {isEn ? "All requirements fulfilled!" : "Semua prasyarat telah terpenuhi!"}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="rounded-2xl bg-white/6 border border-white/12 p-3.5 text-xs text-white/80 space-y-2">
                  <span className="font-mono text-[10px] uppercase font-black text-white block">
                    {isEn ? "RECOMMENDED ACTIONS:" : "REKOMENDASI TINDAK LANJUT:"}
                  </span>
                  <p className="leading-relaxed">{diagnosis.actionableRecommendations}</p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-white/60">
                {isEn
                  ? "Sign in to view your personalized compatibility analysis."
                  : "Silakan masuk ke akun untuk melihat hasil audit kecocokan personal."}
              </div>
            )}

            <div className="flex justify-between pt-3 border-t border-white/12">
              {activeOpp && (
                <Link
                  href={`/opportunities/${activeOpp.id}`}
                  onClick={() => setDiagModalOpen(false)}
                  className="rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2 font-mono text-xs font-semibold text-[#09111F]"
                >
                  {isEn ? "Open Full Detail" : "Buka Detail Lengkap"}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setDiagModalOpen(false)}
                className="rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-5 py-2 font-mono text-xs font-bold text-white cursor-pointer"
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
