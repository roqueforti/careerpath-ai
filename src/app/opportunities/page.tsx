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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] selection:bg-[#2563EB] selection:text-white pb-16 font-sans">
      <div className="border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex whitespace-nowrap gap-5 text-xs font-medium text-[#64748B] items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-semibold text-[#2563EB] border border-[#2563EB]/20">
            <Radio className="h-3.5 w-3.5 text-[#2563EB]" />
            MODUL 05 · PELUANG KARIER
          </span>
          <span>{isEn ? "Internships · Scholarships · Entry Roles" : "Magang · Beasiswa · Karier"}</span>
          <span className="text-[#CBD5E1]">|</span>
          <span className="text-[#172033] font-semibold">
            {isEn ? "Open Opportunities:" : "Peluang Terbuka:"} {opportunities.length}
          </span>
          <span className="text-[#CBD5E1]">|</span>
          <span>
            {isEn ? "Saved:" : "Tersimpan:"} <strong className="text-[#172033]">{savedCount}</strong>
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 space-y-8">
        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E2E8F0] pb-6 lg:pb-0 lg:pr-8 space-y-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-[#EFF6FF] border border-[#2563EB]/20 text-[#2563EB] px-3 py-1 rounded-full">
                      MATCH ENGINE · 2026
                    </span>
                    <span className="text-[11px] font-semibold text-[#0D9488] bg-[#CCFBF1]/70 border border-[#0D9488]/20 px-3 py-1 rounded-full">
                      COMPETENCY &amp; PROVE MATCHING
                    </span>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {isEn ? "Publish Opportunity" : "Tambah Peluang"}
                    </button>
                  )}
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
                    {isEn ? "Career Opportunities &" : "Peluang Karier &"}{" "}
                    <span className="text-[#2563EB]">
                      {isEn ? "Scholarship Radar" : "Beasiswa Terpadu"}
                    </span>
                  </h1>
                  <p className="mt-2.5 text-sm text-[#64748B] max-w-xl leading-relaxed">
                    {isEn
                      ? "Discover internships, scholarships, training, and employment matched objectively against your Career Profile, Skill Passport evidence, and academic qualifications."
                      : "Temukan peluang magang, beasiswa, pelatihan, dan karier kerja yang dicocokkan secara transparan terhadap profil karier, Paspor Kompetensi PROVE, dan jenjang pendidikanmu."}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <span className="text-[11px] uppercase font-bold text-[#64748B] tracking-wider block">
                    {isEn ? "OPPORTUNITY CATEGORY" : "KATEGORI PELUANG"}
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
                    {types.map((t) => (
                      <button
                        key={t.val}
                        type="button"
                        onClick={() => setTypeFilter(t.val)}
                        className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full transition-colors cursor-pointer font-semibold border ${
                          typeFilter === t.val
                            ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                            : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#172033]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}

                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => setSavedOnly(!savedOnly)}
                        className={`shrink-0 inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-colors cursor-pointer font-semibold border ${
                          savedOnly
                            ? "bg-[#172554] text-white border-[#172554]"
                            : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#172033]"
                        }`}
                      >
                        <Bookmark className={`h-3 w-3 ${savedOnly ? "fill-white" : ""}`} />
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
                        className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full transition-colors cursor-pointer font-semibold border ${
                          eduFilter === e
                            ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/30"
                            : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#172033]"
                        }`}
                      >
                        {e === "SEMUA" ? (isEn ? "ALL LEVELS" : "SEMUA JENJANG") : e}
                      </button>
                    ))}

                    <select
                      aria-label={isEn ? "Filter work mode" : "Filter mode kerja"}
                      value={workTypeFilter}
                      onChange={(e) => setWorkTypeFilter(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#172033] cursor-pointer focus:bg-white focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="ALL">{isEn ? "All Modes" : "Semua Mode"}</option>
                      <option value="REMOTE">REMOTE</option>
                      <option value="HYBRID">HYBRID</option>
                      <option value="ON_SITE">ON_SITE</option>
                    </select>

                    {isAuthenticated && (
                      <select
                        aria-label={isEn ? "Sort opportunities" : "Urutkan peluang"}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as "MATCH" | "DEADLINE")}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#172033] cursor-pointer focus:bg-white focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="MATCH">{isEn ? "Sort: Match Score" : "Urut: Kecocokan"}</option>
                        <option value="DEADLINE">{isEn ? "Sort: Deadline" : "Urut: Tenggat"}</option>
                      </select>
                    )}
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
                    <input
                      type="text"
                      aria-label={isEn ? "Search opportunities" : "Cari peluang"}
                      placeholder={
                        isEn
                          ? "Search position, organization, location, or skill..."
                          : "Cari posisi, penyelenggara, lokasi, atau kualifikasi..."
                      }
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-xs font-medium text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 space-y-5 h-full flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                    {isEn ? "OPPORTUNITIES IN RADAR" : "RINGKASAN RADAR PELUANG"}
                  </span>
                  <span className="rounded-full bg-[#CCFBF1] border border-[#0D9488]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                    {isAuthenticated ? "PERSONALIZED MATCHING" : "PUBLIC CATALOG"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-3xl font-extrabold text-[#172033] flex items-baseline gap-2 tabular-nums">
                      {sortedOpportunities.length}
                      <span className="text-xs font-bold text-[#2563EB] uppercase">
                        {isEn ? "VERIFIED ITEMS" : "PELUANG AKTIF"}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                      {isEn
                        ? "Deterministic scoring connected to PROVE Skill Passport."
                        : "Skoring kesesuaian terhubung langsung ke Skill Passport PROVE."}
                    </p>
                  </div>
                  <Link
                    href="/portfolio"
                    className="shrink-0 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors"
                  >
                    Skill Passport
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center pt-1">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <span className="font-mono text-[10px] font-semibold text-[#64748B] block uppercase">OPEN</span>
                    <span className="text-xl font-extrabold text-[#172033] tabular-nums">
                      {opportunities.length}
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#0D9488]/25 bg-[#CCFBF1]/45 p-3">
                    <span className="font-mono text-[10px] font-semibold text-[#0F766E] block uppercase">ELIGIBLE</span>
                    <span className="text-xl font-extrabold text-[#0D9488] tabular-nums">{eligibleCount}</span>
                  </div>
                  <div className="rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF] p-3">
                    <span className="font-mono text-[10px] font-semibold text-[#2563EB] block uppercase">SAVED</span>
                    <span className="text-xl font-extrabold text-[#1E40AF] tabular-nums">{savedCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Documented Matching Methodology Banner */}
        <MatchMethodologyBanner methodology={methodology} isEn={isEn} />

        {/* 3. Opportunity Ledger */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-[#2563EB] rounded-full" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                {isEn ? `OPPORTUNITY CATALOG (${sortedOpportunities.length})` : `KATALOG PELUANG (${sortedOpportunities.length})`}
              </h2>
            </div>
            <span className="font-mono text-[11px] font-medium text-[#64748B]">
              TRANSPARENT MULTI-FACTOR MATCHING
            </span>
          </div>

          <div className="mb-4">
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
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm hover:border-[#2563EB]/40 hover:shadow-md transition-all relative overflow-hidden group"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#E2E8F0] group-hover:bg-[#2563EB] transition-colors" />

                  <div className="pl-2 sm:pl-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#64748B]">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            opp.type === "INTERNSHIP"
                              ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/25"
                              : opp.type === "SCHOLARSHIP"
                                ? "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/25"
                                : opp.type === "TRAINING"
                                  ? "bg-[#E0E7FF] text-[#1E40AF] border-[#1E40AF]/25"
                                  : "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/25"
                          }`}
                        >
                          {opp.type === "JOB" ? "EMPLOYMENT" : opp.type}
                        </span>
                        <span className="font-mono text-[10px] font-semibold bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] px-2.5 py-0.5 rounded-full">
                          {opp.workType}
                        </span>
                        <span className="font-mono text-[10px] font-medium text-[#64748B]">
                          {opp.educationLevel}
                        </span>
                        {opp.proveMatchScore !== null && opp.proveMatchScore !== undefined && (
                          <span
                            className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              opp.matchStatus === "ELIGIBLE"
                                ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/30"
                                : opp.matchStatus === "POTENTIAL_MATCH"
                                  ? "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/30"
                                  : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                            }`}
                          >
                            MATCH: {opp.proveMatchScore}% ({opp.matchStatus})
                          </span>
                        )}
                      </div>

                      <div>
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="text-lg sm:text-xl font-bold tracking-tight text-[#172033] group-hover:text-[#2563EB] transition-colors"
                        >
                          {opp.title}
                        </Link>
                        <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider mt-0.5">
                          {opp.organization}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed max-w-4xl line-clamp-2">
                        {opp.description}
                      </p>

                      {opp.compatibilityExplanation && (
                        <p className="text-xs font-medium text-[#172033] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 py-2">
                          {opp.compatibilityExplanation}
                        </p>
                      )}

                      {((opp.matchedCompetencies?.length || 0) > 0 ||
                        (opp.missingCompetencies?.length || 0) > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                          {opp.matchedCompetencies?.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-[#CCFBF1] border border-[#0D9488]/25 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F766E]"
                            >
                              ✓ {c}
                            </span>
                          ))}
                          {opp.missingCompetencies?.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-[#FEF3C7] border border-[#D97706]/25 px-2.5 py-0.5 text-[10px] font-semibold text-[#B45309]"
                            >
                              Gap: {c}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] pt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" /> {opp.location}
                        </span>
                        {opp.deadline && (
                          <span className="flex items-center gap-1 text-[#2563EB] font-semibold">
                            <Calendar className="h-3.5 w-3.5" />
                            {isEn ? "DEADLINE:" : "TENGGAT:"} {opp.deadline} ({opp.availabilityStatus})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E2E8F0]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleSave(opp.id)}
                          title={opp.isSaved ? "Hapus dari Simpanan" : "Simpan Peluang"}
                          className={`h-9 w-9 flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                            opp.isSaved
                              ? "bg-[#EFF6FF] border-[#2563EB]/30 text-[#2563EB]"
                              : "bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${opp.isSaved ? "fill-[#2563EB]" : ""}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDiagnosis(opp)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                        >
                          <Bot className="h-3.5 w-3.5" />
                          {isEn ? "Analyze Fit" : "Audit Kelayakan"}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 px-3.5 py-2 text-xs font-semibold text-[#172033] transition-colors"
                        >
                          {isEn ? "Details" : "Lihat Detail"} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <a
                          href={opp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] hover:bg-[#DBEAFE] px-3.5 py-2 text-xs font-semibold text-[#1E40AF] transition-colors"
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
            <div className="rounded-3xl border border-dashed border-[#CBD5E1] p-12 sm:p-16 text-center bg-white space-y-4">
              <Briefcase className="h-12 w-12 text-[#94A3B8] mx-auto mb-2" />
              <h3 className="text-lg font-bold text-[#172033]">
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
                className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                RESET FILTER
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Audit Modal */}
      {diagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label="Audit Kelayakan Peluang">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] text-[#172033] space-y-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
                  AUDIT KELAYAKAN · {activeOpp?.organization}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDiagModalOpen(false)}
                className="text-xs font-semibold text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                {isEn ? "CLOSE" : "TUTUP"}
              </button>
            </div>

            {diagLoading ? (
              <div className="p-12 text-center space-y-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent mx-auto" />
                <p className="font-mono text-xs text-[#64748B] font-semibold uppercase tracking-wider">
                  {isEn ? "Evaluating requirements & PROVE passport..." : "Menganalisis prasyarat & Paspor PROVE..."}
                </p>
              </div>
            ) : diagnosis ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
                  <div>
                    <span className="font-mono text-[10px] uppercase font-bold text-[#64748B] block">
                      {isEn ? "ELIGIBILITY STATUS" : "STATUS KELAYAKAN"}
                    </span>
                    <span
                      className={`inline-block mt-1 font-mono text-xs font-bold px-3 py-1 rounded-full border ${
                        diagnosis.status === "ELIGIBLE"
                          ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/30"
                          : diagnosis.status === "POTENTIAL_MATCH"
                            ? "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/30"
                            : "bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/25"
                      }`}
                    >
                      {diagnosis.status}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#64748B] block">
                      {isEn ? "MATCH SCORE" : "SKOR FIT"}
                    </span>
                    <span className="text-3xl font-extrabold text-[#172033] tabular-nums">
                      {diagnosis.matchPercentage}%
                    </span>
                  </div>
                </div>

                {diagnosis.compatibilityExplanation && (
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {diagnosis.compatibilityExplanation}
                  </p>
                )}

                <div className="space-y-2">
                  <h4 className="font-mono text-[11px] font-bold uppercase text-[#0D9488] flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                    {isEn ? "Fulfilled:" : "Prasyarat Terpenuhi:"}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#172033]">
                    {diagnosis.fulfilledRequirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 bg-[#CCFBF1]/45 border border-[#0D9488]/20 p-2.5 rounded-xl">
                        <Check className="h-3.5 w-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-[11px] font-bold uppercase text-[#D97706] flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-[#D97706]" />
                    {isEn ? "Missing / Needs Evidence:" : "Perlu Dilengkapi:"}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#172033]">
                    {diagnosis.unfulfilledRequirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 bg-[#FEF3C7]/60 border border-[#D97706]/25 p-2.5 rounded-xl">
                        <span className="text-[#D97706] font-bold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                    {diagnosis.unfulfilledRequirements.length === 0 && (
                      <li className="text-[#0D9488] font-bold text-xs">
                        {isEn ? "All requirements fulfilled!" : "Semua prasyarat telah terpenuhi!"}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="rounded-2xl bg-[#EFF6FF] border border-[#2563EB]/20 p-3.5 text-xs text-[#172033] space-y-1.5">
                  <span className="font-mono text-[10px] uppercase font-bold text-[#2563EB] block">
                    {isEn ? "RECOMMENDED ACTIONS:" : "REKOMENDASI TINDAK LANJUT:"}
                  </span>
                  <p className="leading-relaxed text-[#475569]">{diagnosis.actionableRecommendations}</p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-[#64748B]">
                {isEn
                  ? "Sign in to view your personalized compatibility analysis."
                  : "Silakan masuk ke akun untuk melihat hasil audit kecocokan personal."}
              </div>
            )}

            <div className="flex justify-between pt-3 border-t border-[#E2E8F0]">
              {activeOpp && (
                <Link
                  href={`/opportunities/${activeOpp.id}`}
                  onClick={() => setDiagModalOpen(false)}
                  className="rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 text-xs font-semibold text-white"
                >
                  {isEn ? "Open Full Detail" : "Buka Detail Lengkap"}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setDiagModalOpen(false)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] px-5 py-2 text-xs font-semibold text-[#172033] cursor-pointer"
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
