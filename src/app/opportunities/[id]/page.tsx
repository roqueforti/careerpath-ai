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
      <div className="min-h-screen bg-[#09111F] text-white mx-auto px-4 py-24 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#5B83F6] mx-auto mb-3" />
        <p className="text-xs font-mono font-bold uppercase text-white/60">
          {isEn ? "Analyzing Opportunity Requirements..." : "Memuat Detail Peluang & Analisis Kecocokan..."}
        </p>
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="min-h-screen bg-[#09111F] text-white mx-auto px-4 py-20 text-center space-y-3">
        <p className="text-base font-black text-red-300">
          {isEn ? "Opportunity not found." : "Peluang tidak ditemukan."}
        </p>
        <Link href="/opportunities" className="text-xs font-bold text-[#93C5FD] underline">
          {isEn ? "Back to MATCH Radar" : "Kembali ke Katalog MATCH"}
        </Link>
      </div>
    );
  }

  const diag = opp.diagnosis;

  return (
    <div className="min-h-screen bg-[#09111F] text-white pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 space-y-8">
        <div>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/8 hover:bg-white/15 px-4 py-1.5 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEn ? "Back to MATCH Catalog" : "Kembali ke Katalog MATCH"}
          </Link>
        </div>

        {/* Main Banner */}
        <section className="rounded-3xl border border-white/25 bg-gradient-to-br from-[#5B83F6]/28 via-[#1B4CE2]/24 to-[#0B1736]/75 backdrop-blur-2xl p-7 sm:p-8 shadow-2xl space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#EFF6FF] text-[#09111F] px-3 py-1 font-mono text-[10px] font-bold">
                  {opp.type === "JOB" ? "EMPLOYMENT" : opp.type}
                </span>
                <span className="rounded-full border border-white/18 bg-white/8 px-3 py-1 font-mono text-[10px] font-bold text-white/85">
                  {opp.workType === "ON_SITE" ? (isEn ? "On-Site" : "Tatap Muka") : opp.workType} ·{" "}
                  {opp.educationLevel === "SMA_SMK" ? "SMA / SMK / MA" : opp.educationLevel === "SEMUA" ? (isEn ? "All Levels" : "Semua Jenjang") : opp.educationLevel}
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold border ${
                    opp.availabilityStatus === "EXPIRED"
                      ? "border-red-400/35 bg-red-500/15 text-red-200"
                      : opp.availabilityStatus === "CLOSING_SOON"
                        ? "border-amber-400/30 bg-amber-500/15 text-[#FDE68A]"
                        : "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                  }`}
                >
                  {opp.availabilityStatus === "OPEN"
                    ? isEn ? "Open" : "Buka"
                    : opp.availabilityStatus === "CLOSING_SOON"
                      ? isEn ? "Closing Soon" : "Segera Tutup"
                      : isEn ? "Closed" : "Tutup"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                {opp.title}
              </h1>
              <p className="text-sm font-bold text-[#93C5FD] uppercase tracking-wider font-mono">
                {opp.organization}
              </p>

              <div className="flex flex-wrap gap-4 text-xs font-mono text-white/65">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {opp.location}
                </span>
                {opp.deadline && (
                  <span className="inline-flex items-center gap-1 text-[#93C5FD] font-bold">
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
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold cursor-pointer transition-colors ${
                    opp.isSaved
                      ? "border-[#93C5FD]/40 bg-[#0640E5]/35 text-[#DBEAFE]"
                      : "border-white/20 bg-white/8 text-white hover:bg-white/15"
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${opp.isSaved ? "fill-[#93C5FD] text-[#93C5FD]" : ""}`} />
                  {opp.isSaved ? (isEn ? "Saved" : "Tersimpan") : isEn ? "Save" : "Simpan"}
                </button>
              )}

              <a
                href={opp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#09111F] transition-colors"
              >
                {isEn ? "Apply on Official Portal" : "Daftar di Portal Resmi"}{" "}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line pt-4 border-t border-white/12">
            {opp.description}
          </p>
        </section>

        {/* Documented Methodology */}
        <MatchMethodologyBanner methodology={methodology} isEn={isEn} />

        {/* Matching Analysis Section */}
        {diag ? (
          <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/12 pb-4">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#93C5FD] flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-[#93C5FD]" />
                  {isEn ? "PERSONALIZED MATCHING DIAGNOSIS" : "ANALISIS KELAYAKAN & KECOCOKAN"}
                </span>
                <p className="text-xs text-white/75 mt-1">
                  {diag.compatibilityExplanation}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`font-mono text-xs font-black px-3 py-1 rounded-full border ${
                    diag.status === "ELIGIBLE"
                      ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/30"
                      : diag.status === "POTENTIAL_MATCH"
                        ? "bg-amber-500/15 text-[#FDE68A] border-amber-400/30"
                        : "bg-red-500/15 text-red-200 border-red-400/35"
                  }`}
                >
                  {diag.status === "ELIGIBLE"
                    ? isEn ? "Eligible" : "Siap Lamar"
                    : diag.status === "POTENTIAL_MATCH"
                      ? isEn ? "Potential Match" : "Potensi Cocok"
                      : isEn ? "Missing Prereqs" : "Perlu Lengkapi Syarat"}
                </span>
                <span className="text-3xl font-black font-mono text-white">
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
                  className="rounded-2xl border border-white/12 bg-white/5 p-3.5 space-y-1.5"
                >
                  <div className="flex justify-between text-[11px] font-bold text-white/60">
                    <span>{b.label}</span>
                    <span className="text-white">{b.val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/12 overflow-hidden">
                    <div className="h-full rounded-full bg-[#5B83F6]" style={{ width: `${b.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Fulfilled vs Missing Qualifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-5 space-y-2.5">
                <h3 className="text-xs font-mono font-black uppercase text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  {isEn ? "Matched Qualifications" : "Kualifikasi Terpenuhi"}
                </h3>
                <ul className="space-y-1.5 text-xs text-white/85">
                  {diag.fulfilledRequirements.map((r, i) => (
                    <li key={i} className="rounded-xl bg-[#09111F]/65 p-2.5 border border-emerald-400/20">
                      ✓ {r}
                    </li>
                  ))}
                  {diag.fulfilledRequirements.length === 0 && (
                    <li className="italic text-white/55">
                      {isEn ? "No verified qualifications matched yet." : "Belum ada kualifikasi yang terverifikasi."}
                    </li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5 space-y-2.5">
                <h3 className="text-xs font-mono font-black uppercase text-[#FDE68A] flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 text-[#FDE68A]" />
                  {isEn ? "Missing Qualifications" : "Kualifikasi Belum Terpenuhi"}
                </h3>
                <ul className="space-y-1.5 text-xs text-white/85">
                  {diag.unfulfilledRequirements.map((r, i) => (
                    <li key={i} className="rounded-xl bg-[#09111F]/65 p-2.5 border border-amber-400/20">
                      • {r}
                    </li>
                  ))}
                  {diag.unfulfilledRequirements.length === 0 && (
                    <li className="font-bold text-emerald-300">
                      {isEn ? "All criteria met!" : "Seluruh prasyarat telah terpenuhi!"}
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommended Development Actions */}
            <div className="rounded-2xl border border-white/12 bg-white/5 p-5 space-y-3">
              <p className="text-xs font-black text-white">
                {isEn ? "Recommended Next Actions:" : "Rekomendasi Tindak Lanjut:"}
              </p>
              <p className="text-xs text-white/70">{diag.actionableRecommendations}</p>
              {diag.recommendedActions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {diag.recommendedActions.map((act, i) => (
                    <Link
                      key={i}
                      href={act.href}
                      className="rounded-xl border border-white/14 bg-[#09111F]/65 p-3.5 hover:border-[#5B83F6] transition-colors flex items-center justify-between gap-2 group"
                    >
                      <div>
                        <p className="text-xs font-bold text-white group-hover:text-[#93C5FD]">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-white/55">{act.reason}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-white/55 group-hover:text-[#93C5FD] shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-7 text-center space-y-3">
            <Lock className="h-6 w-6 text-[#FDE68A] mx-auto" />
            <h3 className="text-base font-black text-white">
              {isEn ? "Sign in for Personalized Compatibility Audit" : "Masuk untuk Audit Kecocokan Personal"}
            </h3>
            <p className="text-xs text-white/65 max-w-md mx-auto">
              {isEn
                ? "Compare your PROVE Skill Passport, target career, and educational profile against this opportunity."
                : "Bandingkan Skill Passport PROVE, sasaran karier, dan profil pendidikan Anda terhadap peluang ini."}
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-white px-5 py-2 text-xs font-semibold text-[#09111F]"
            >
              {isEn ? "Sign In" : "Masuk Sekarang"}
            </Link>
          </section>
        )}

        {/* Eligibility Requirements & Linked Competencies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-7 space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              {isEn ? "Eligibility Requirements" : "Persyaratan Administrasi & Umum"} ({opp.requirements.length})
            </h3>
            <ul className="space-y-2 text-xs text-white/80">
              {opp.requirements.map((req, i) => (
                <li key={i} className="rounded-xl bg-white/5 p-3 border border-white/12">
                  • {req}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-6 sm:p-7 space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-[#93C5FD]" />
              {isEn ? "Mapped Competency Standards" : "Standar Kompetensi Terkait"} ({opp.requiredCompetencies.length})
            </h3>
            {opp.requiredCompetencies.length > 0 ? (
              <div className="space-y-2">
                {opp.requiredCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-xs border border-white/12"
                  >
                    <div>
                      <p className="font-bold text-white">{c.name}</p>
                      <p className="text-[10px] font-mono text-white/55">
                        {c.code} · {c.category}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        c.isMandatory
                          ? "bg-[#0640E5]/28 text-[#DBEAFE] border-[#93C5FD]/30"
                          : "bg-white/10 text-white/80 border-white/15"
                      }`}
                    >
                      {c.isMandatory ? "MANDATORY" : "OPTIONAL"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/60">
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
