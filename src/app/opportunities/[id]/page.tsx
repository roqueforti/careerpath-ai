"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Target,
  Award,
  ArrowRight,
  Lock,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import MatchMethodologyBanner, {
  MatchMethodologyInfo,
} from "@/components/match/MatchMethodologyBanner";

interface OpportunityDetailData {
  id: string;
  title: string;
  type: "INTERNSHIP" | "SCHOLARSHIP" | "TRAINING" | "JOB";
  organization: string;
  location: string;
  workType: string;
  educationLevel: string;
  description: string;
  requirements: string[];
  deadline?: string | null;
  availabilityStatus: "OPEN" | "CLOSING_SOON" | "EXPIRED";
  url: string;
  isSaved?: boolean;
  requiredCompetencies: Array<{
    id: string;
    name: string;
    code: string;
    category: string;
    isMandatory: boolean;
  }>;
  diagnosis?: {
    status: "ELIGIBLE" | "POTENTIAL_MATCH" | "NOT_ELIGIBLE";
    matchPercentage: number;
    breakdown: {
      competencyEvidence: number;
      educationFit: number;
      careerGoalAlignment: number;
      portfolioReadiness: number;
    };
    compatibilityExplanation: string;
    fulfilledRequirements: string[];
    unfulfilledRequirements: string[];
    recommendedActions: Array<{
      title: string;
      reason: string;
      href: string;
    }>;
    actionableRecommendations: string;
  } | null;
}

export default function OpportunityDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || "";
  const { language } = useLanguage();
  const isEn = language === "en";

  const [opp, setOpp] = useState<OpportunityDetailData | null>(null);
  const [methodology, setMethodology] = useState<MatchMethodologyInfo | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savePending, setSavePending] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function loadDetail() {
      try {
        const res = await fetch(`/api/opportunities/${encodeURIComponent(id)}`);
        if (!cancelled && res.ok) {
          const json = await res.json();
          setOpp(json.opportunity ?? null);
          setMethodology(json.methodology ?? null);
          setIsAuthenticated(Boolean(json.isAuthenticated));
        }
      } catch (err) {
        console.error("Failed to load opportunity detail:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleToggleSave() {
    if (!opp || !isAuthenticated) return;
    setSavePending(true);
    try {
      const res = await fetch("/api/opportunities/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId: opp.id }),
      });
      if (res.ok) {
        const json = await res.json();
        setOpp((prev) => (prev ? { ...prev, isSaved: json.isSaved } : prev));
      }
    } finally {
      setSavePending(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#172033] mx-auto px-4 py-24 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] mx-auto mb-3" />
        <p className="text-xs font-mono font-semibold uppercase text-[#64748B]">
          {isEn ? "Analyzing Opportunity Requirements..." : "Memuat Detail Peluang & Analisis Kecocokan..."}
        </p>
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#172033] mx-auto px-4 py-20 text-center space-y-3">
        <p className="text-base font-bold text-[#DC2626]">
          {isEn ? "Opportunity not found." : "Peluang tidak ditemukan."}
        </p>
        <Link href="/opportunities" className="text-xs font-semibold text-[#2563EB] underline">
          {isEn ? "Back to MATCH Radar" : "Kembali ke Katalog MATCH"}
        </Link>
      </div>
    );
  }

  const diag = opp.diagnosis;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 space-y-7">
        <div>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 px-4 py-1.5 text-xs font-semibold text-[#172033] shadow-sm transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#64748B]" />
            {isEn ? "Back to MATCH Catalog" : "Kembali ke Katalog MATCH"}
          </Link>
        </div>

        {/* Main Banner */}
        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#EFF6FF] border border-[#2563EB]/20 text-[#2563EB] px-3 py-1 font-mono text-[10px] font-bold">
                  {opp.type === "JOB" ? "EMPLOYMENT" : opp.type}
                </span>
                <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-[10px] font-semibold text-[#475569]">
                  {opp.workType} · {opp.educationLevel}
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold border ${
                    opp.availabilityStatus === "EXPIRED"
                      ? "border-[#DC2626]/25 bg-[#FEE2E2] text-[#DC2626]"
                      : opp.availabilityStatus === "CLOSING_SOON"
                        ? "border-[#D97706]/25 bg-[#FEF3C7] text-[#B45309]"
                        : "border-[#0D9488]/25 bg-[#CCFBF1] text-[#0F766E]"
                  }`}
                >
                  {opp.availabilityStatus}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172033]">
                {opp.title}
              </h1>
              <p className="text-sm font-bold text-[#2563EB] uppercase tracking-wider">
                {opp.organization}
              </p>

              <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" /> {opp.location}
                </span>
                {opp.deadline && (
                  <span className="inline-flex items-center gap-1 text-[#2563EB] font-semibold">
                    <Calendar className="h-3.5 w-3.5" />
                    {isEn ? "Deadline:" : "Tenggat:"} {opp.deadline}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleToggleSave}
                  disabled={savePending}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                    opp.isSaved
                      ? "border-[#2563EB]/30 bg-[#EFF6FF] text-[#2563EB]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] hover:bg-[#EFF6FF]"
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${opp.isSaved ? "fill-[#2563EB] text-[#2563EB]" : ""}`} />
                  {opp.isSaved ? (isEn ? "Saved" : "Tersimpan") : isEn ? "Save" : "Simpan"}
                </button>
              )}

              <a
                href={opp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors"
              >
                {isEn ? "Apply on Official Portal" : "Daftar di Portal Resmi"}{" "}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line pt-4 border-t border-[#E2E8F0]">
            {opp.description}
          </p>
        </section>

        {/* Documented Methodology */}
        <MatchMethodologyBanner methodology={methodology} isEn={isEn} />

        {/* Matching Analysis Section */}
        {diag ? (
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-[#2563EB]" />
                  {isEn ? "PERSONALIZED MATCHING DIAGNOSIS" : "ANALISIS KELAYAKAN & KECOCOKAN"}
                </span>
                <p className="text-xs text-[#64748B] mt-1">
                  {diag.compatibilityExplanation}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`font-mono text-xs font-bold px-3 py-1 rounded-full border ${
                    diag.status === "ELIGIBLE"
                      ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/30"
                      : diag.status === "POTENTIAL_MATCH"
                        ? "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/30"
                        : "bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/25"
                  }`}
                >
                  {diag.status}
                </span>
                <span className="text-3xl font-extrabold text-[#172033] tabular-nums">
                  {diag.matchPercentage}%
                </span>
              </div>
            </div>

            {/* 4-Factor Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: isEn ? "Competency (45%)" : "Kompetensi (45%)", val: diag.breakdown.competencyEvidence },
                { label: isEn ? "Education (25%)" : "Pendidikan (25%)", val: diag.breakdown.educationFit },
                { label: isEn ? "Career Goal (20%)" : "Sasaran Karier (20%)", val: diag.breakdown.careerGoalAlignment },
                { label: isEn ? "PROVE Portfolio (10%)" : "Portofolio PROVE (10%)", val: diag.breakdown.portfolioReadiness },
              ].map((b) => (
                <div
                  key={b.label}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5"
                >
                  <div className="flex justify-between text-[11px] font-semibold text-[#64748B]">
                    <span>{b.label}</span>
                    <span className="text-[#172033]">{b.val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${b.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Fulfilled vs Missing Qualifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[#0D9488]/25 bg-[#CCFBF1]/35 p-5 space-y-2.5">
                <h3 className="text-xs font-mono font-bold uppercase text-[#0F766E] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                  {isEn ? "Matched Qualifications" : "Kualifikasi Terpenuhi"}
                </h3>
                <ul className="space-y-1.5 text-xs text-[#172033]">
                  {diag.fulfilledRequirements.map((r, i) => (
                    <li key={i} className="rounded-xl bg-white p-2.5 border border-[#0D9488]/20">
                      ✓ {r}
                    </li>
                  ))}
                  {diag.fulfilledRequirements.length === 0 && (
                    <li className="italic text-[#64748B]">
                      {isEn ? "No verified qualifications matched yet." : "Belum ada kualifikasi yang terverifikasi."}
                    </li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D97706]/25 bg-[#FEF3C7]/45 p-5 space-y-2.5">
                <h3 className="text-xs font-mono font-bold uppercase text-[#B45309] flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 text-[#D97706]" />
                  {isEn ? "Missing Qualifications" : "Kualifikasi Belum Terpenuhi"}
                </h3>
                <ul className="space-y-1.5 text-xs text-[#172033]">
                  {diag.unfulfilledRequirements.map((r, i) => (
                    <li key={i} className="rounded-xl bg-white p-2.5 border border-[#D97706]/20">
                      • {r}
                    </li>
                  ))}
                  {diag.unfulfilledRequirements.length === 0 && (
                    <li className="font-bold text-[#0D9488]">
                      {isEn ? "All criteria met!" : "Seluruh prasyarat telah terpenuhi!"}
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommended Development Actions */}
            <div className="rounded-2xl border border-[#2563EB]/20 bg-[#EFF6FF]/60 p-5 space-y-3">
              <p className="text-xs font-bold text-[#172033]">
                {isEn ? "Recommended Next Actions:" : "Rekomendasi Tindak Lanjut:"}
              </p>
              <p className="text-xs text-[#475569]">{diag.actionableRecommendations}</p>
              {diag.recommendedActions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {diag.recommendedActions.map((act, i) => (
                    <Link
                      key={i}
                      href={act.href}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 hover:border-[#2563EB] transition-colors flex items-center justify-between gap-2 group"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#172033] group-hover:text-[#2563EB]">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-[#64748B]">{act.reason}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-7 text-center space-y-3 shadow-sm">
            <Lock className="h-6 w-6 text-[#D97706] mx-auto" />
            <h3 className="text-base font-bold text-[#172033]">
              {isEn ? "Sign in for Personalized Compatibility Audit" : "Masuk untuk Audit Kecocokan Personal"}
            </h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              {isEn
                ? "Compare your PROVE Skill Passport, target career, and educational profile against this opportunity."
                : "Bandingkan Skill Passport PROVE, sasaran karier, dan profil pendidikan Anda terhadap peluang ini."}
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 text-xs font-semibold text-white"
            >
              {isEn ? "Sign In" : "Masuk Sekarang"}
            </Link>
          </section>
        )}

        {/* Eligibility Requirements & Linked Competencies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-7 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#172033]">
              {isEn ? "Eligibility Requirements" : "Persyaratan Administrasi & Umum"} ({opp.requirements.length})
            </h3>
            <ul className="space-y-2 text-xs text-[#475569]">
              {opp.requirements.map((req, i) => (
                <li key={i} className="rounded-xl bg-[#F8FAFC] p-3 border border-[#E2E8F0]">
                  • {req}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-7 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#172033] flex items-center gap-2">
              <Award className="h-4 w-4 text-[#2563EB]" />
              {isEn ? "Mapped Competency Standards" : "Standar Kompetensi Terkait"} ({opp.requiredCompetencies.length})
            </h3>
            {opp.requiredCompetencies.length > 0 ? (
              <div className="space-y-2">
                {opp.requiredCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3 text-xs border border-[#E2E8F0]"
                  >
                    <div>
                      <p className="font-bold text-[#172033]">{c.name}</p>
                      <p className="text-[10px] font-mono text-[#64748B]">
                        {c.code} · {c.category}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        c.isMandatory
                          ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/25"
                          : "bg-white text-[#64748B] border-[#E2E8F0]"
                      }`}
                    >
                      {c.isMandatory ? "MANDATORY" : "OPTIONAL"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">
                {isEn
                  ? "Assessed via general academic & textual qualification matching."
                  : "Dievaluasi berdasarkan kesesuaian jenjang akademik dan uraian prasyarat."}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
