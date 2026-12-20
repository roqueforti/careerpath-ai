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
      <div className="mx-auto max-w-5xl px-4 py-24 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#0640E5] mx-auto mb-3" />
        <p className="text-xs font-mono font-bold uppercase text-stone-500">
          {isEn ? "Analyzing Opportunity Requirements..." : "Memuat Detail Peluang & Analisis Kecocokan..."}
        </p>
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center space-y-3">
        <p className="text-base font-black text-red-600">
          {isEn ? "Opportunity not found." : "Peluang tidak ditemukan."}
        </p>
        <Link href="/opportunities" className="text-xs font-bold underline">
          {isEn ? "Back to MATCH Radar" : "Kembali ke Katalog MATCH"}
        </Link>
      </div>
    );
  }

  const diag = opp.diagnosis;

  return (
    <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#0B1220] text-[#0B1220] dark:text-stone-100 pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 space-y-8">
        <div>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-1.5 text-xs font-bold text-stone-700 hover:border-stone-950 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEn ? "Back to MATCH Catalog" : "Kembali ke Katalog MATCH"}
          </Link>
        </div>

        {/* Main Banner */}
        <section className="rounded-[28px] border border-stone-200/90 bg-white p-7 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0B1220] text-white px-3 py-1 font-mono text-[10px] font-bold">
                  {opp.type === "JOB" ? "EMPLOYMENT" : opp.type}
                </span>
                <span className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 font-mono text-[10px] font-bold text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300">
                  {opp.workType} · {opp.educationLevel}
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold border ${
                    opp.availabilityStatus === "EXPIRED"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : opp.availabilityStatus === "CLOSING_SOON"
                        ? "border-amber-200 bg-amber-50 text-amber-800"
                        : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {opp.availabilityStatus}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-stone-950 dark:text-white">
                {opp.title}
              </h1>
              <p className="text-sm font-bold text-[#0640E5] uppercase tracking-wider font-mono">
                {opp.organization}
              </p>

              <div className="flex flex-wrap gap-4 text-xs font-mono text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {opp.location}
                </span>
                {opp.deadline && (
                  <span className="inline-flex items-center gap-1 text-[#0640E5] dark:text-[#7DD3FC] font-bold">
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
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold cursor-pointer ${
                    opp.isSaved
                      ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#0640E5]"
                      : "border-[#E2E8F0] bg-white text-stone-800 hover:border-[#0640E5] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${opp.isSaved ? "fill-[#0640E5] text-[#0640E5]" : ""}`} />
                  {opp.isSaved ? (isEn ? "Saved" : "Tersimpan") : isEn ? "Save" : "Simpan"}
                </button>
              )}

              <a
                href={opp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#0640E5] px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-[#1E40AF]"
              >
                {isEn ? "Apply on Official Portal" : "Daftar di Portal Resmi"}{" "}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line pt-2 border-t border-stone-100 dark:border-stone-800">
            {opp.description}
          </p>
        </section>

        {/* Documented Methodology */}
        <MatchMethodologyBanner methodology={methodology} isEn={isEn} />

        {/* Matching Analysis Section */}
        {diag ? (
          <section className="rounded-[28px] border border-stone-200/90 bg-white p-7 sm:p-8 shadow-xs dark:border-stone-800 dark:bg-stone-900 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100 pb-4 dark:border-stone-800">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1E40AF] flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-[#0640E5]" />
                  {isEn ? "PERSONALIZED MATCHING DIAGNOSIS" : "ANALISIS KELAYAKAN & KECOCOKAN"}
                </span>
                <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">
                  {diag.compatibilityExplanation}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`font-mono text-xs font-black px-3 py-1 rounded-full border ${
                    diag.status === "ELIGIBLE"
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : diag.status === "POTENTIAL_MATCH"
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-red-100 text-red-800 border-red-200"
                  }`}
                >
                  {diag.status}
                </span>
                <span className="text-3xl font-black font-mono text-stone-950 dark:text-white">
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
                  className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-950/50 space-y-1.5"
                >
                  <div className="flex justify-between text-[11px] font-bold text-stone-500">
                    <span>{b.label}</span>
                    <span className="text-stone-950 dark:text-white">{b.val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                    <div className="h-full rounded-full bg-[#0640E5]" style={{ width: `${b.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Fulfilled vs Missing Qualifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20 space-y-2.5">
                <h3 className="text-xs font-mono font-black uppercase text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {isEn ? "Matched Qualifications" : "Kualifikasi Terpenuhi"}
                </h3>
                <ul className="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
                  {diag.fulfilledRequirements.map((r, i) => (
                    <li key={i} className="rounded-xl bg-white/80 dark:bg-stone-900 p-2.5 border border-emerald-100 dark:border-emerald-900/40">
                      ✓ {r}
                    </li>
                  ))}
                  {diag.fulfilledRequirements.length === 0 && (
                    <li className="italic text-[#475569]">
                      {isEn ? "No verified qualifications matched yet." : "Belum ada kualifikasi yang terverifikasi."}
                    </li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 dark:border-amber-900/60 dark:bg-amber-950/20 space-y-2.5">
                <h3 className="text-xs font-mono font-black uppercase text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  {isEn ? "Missing Qualifications" : "Kualifikasi Belum Terpenuhi"}
                </h3>
                <ul className="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
                  {diag.unfulfilledRequirements.map((r, i) => (
                    <li key={i} className="rounded-xl bg-white/80 dark:bg-stone-900 p-2.5 border border-amber-100 dark:border-amber-900/40">
                      • {r}
                    </li>
                  ))}
                  {diag.unfulfilledRequirements.length === 0 && (
                    <li className="font-bold text-emerald-700">
                      {isEn ? "All criteria met!" : "Seluruh prasyarat telah terpenuhi!"}
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommended Development Actions */}
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-800 dark:bg-stone-950/60 space-y-3">
              <p className="text-xs font-black text-stone-950 dark:text-white">
                {isEn ? "Recommended Next Actions:" : "Rekomendasi Tindak Lanjut:"}
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-400">{diag.actionableRecommendations}</p>
              {diag.recommendedActions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {diag.recommendedActions.map((act, i) => (
                    <Link
                      key={i}
                      href={act.href}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 hover:border-[#0640E5] transition-colors dark:border-stone-800 dark:bg-stone-900 flex items-center justify-between gap-2 group"
                    >
                      <div>
                        <p className="text-xs font-bold text-stone-950 dark:text-white group-hover:text-[#0640E5]">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-stone-500">{act.reason}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#475569] group-hover:text-[#0640E5] shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="rounded-[28px] border border-stone-200 bg-white p-7 text-center dark:border-stone-800 dark:bg-stone-900 space-y-3">
            <Lock className="h-6 w-6 text-amber-500 mx-auto" />
            <h3 className="text-base font-black text-stone-950 dark:text-white">
              {isEn ? "Sign in for Personalized Compatibility Audit" : "Masuk untuk Audit Kecocokan Personal"}
            </h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              {isEn
                ? "Compare your PROVE Skill Passport, target career, and educational profile against this opportunity."
                : "Bandingkan Skill Passport PROVE, sasaran karier, dan profil pendidikan Anda terhadap peluang ini."}
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#0640E5] px-5 py-2 text-xs font-bold text-white"
            >
              {isEn ? "Sign In" : "Masuk Sekarang"}
            </Link>
          </section>
        )}

        {/* Eligibility Requirements & Linked Competencies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-7 dark:border-stone-800 dark:bg-stone-900 space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-stone-950 dark:text-white">
              {isEn ? "Eligibility Requirements" : "Persyaratan Administrasi & Umum"} ({opp.requirements.length})
            </h3>
            <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
              {opp.requirements.map((req, i) => (
                <li key={i} className="rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3 border border-stone-200/70 dark:border-stone-800">
                  • {req}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-7 dark:border-stone-800 dark:bg-stone-900 space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-stone-950 dark:text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-[#0640E5]" />
              {isEn ? "Mapped Competency Standards" : "Standar Kompetensi Terkait"} ({opp.requiredCompetencies.length})
            </h3>
            {opp.requiredCompetencies.length > 0 ? (
              <div className="space-y-2">
                {opp.requiredCompetencies.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3 text-xs border border-stone-200/70 dark:border-stone-800"
                  >
                    <div>
                      <p className="font-bold text-stone-950 dark:text-white">{c.name}</p>
                      <p className="text-[10px] font-mono text-stone-500">
                        {c.code} · {c.category}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        c.isMandatory
                          ? "bg-[#EFF6FF] text-[#0640E5] border border-[#A7F3D0]"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {c.isMandatory ? "MANDATORY" : "OPTIONAL"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">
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
