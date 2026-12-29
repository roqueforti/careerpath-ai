"use client";

import React, { useState } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Power,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import CreateOpportunityModal from "@/components/match/CreateOpportunityModal";
import {
  COMPETENCY_CATEGORIES,
  EXPECTED_LEVELS,
  IMPORTANCE_LEVELS,
  OCCUPATION_OUTLOOKS,
  OPPORTUNITY_EDUCATION_LEVELS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_WORK_TYPES,
} from "@/lib/admin/validators";
import type {
  AdminCompetencyItem,
  AdminOccupationCompetencyLink,
  AdminOccupationItem,
  AdminOpportunityItem,
} from "./types";

interface AdminCatalogTabProps {
  language: "id" | "en";
  occupations: AdminOccupationItem[];
  competencies: AdminCompetencyItem[];
  opportunities: AdminOpportunityItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

type CatalogSubTab = "occupations" | "competencies" | "opportunities";

export function AdminCatalogTab({
  language,
  occupations,
  competencies,
  opportunities,
  loading,
  onRefresh,
}: AdminCatalogTabProps) {
  const isId = language === "id";
  const t = (idText: string, enText: string) => (isId ? idText : enText);

  const [subTab, setSubTab] = useState<CatalogSubTab>("occupations");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  // Occupation Modal State
  const [occModalOpen, setOccModalOpen] = useState(false);
  const [editingOccId, setEditingOccId] = useState<string | null>(null);
  const [occTitle, setOccTitle] = useState("");
  const [occCategory, setOccCategory] = useState("Teknologi Informasi & Rekayasa");
  const [occHolland, setOccHolland] = useState("IRC");
  const [occOutlook, setOccOutlook] = useState("VERY_HIGH");
  const [occDesc, setOccDesc] = useState("");
  const [occEduPaths, setOccEduPaths] = useState("");
  const [occExplore, setOccExplore] = useState("");
  const [occOnet, setOccOnet] = useState("");
  const [occKbji, setOccKbji] = useState("");
  const [occKbli, setOccKbli] = useState("");
  const [occSalary, setOccSalary] = useState("");
  const [occGrowth, setOccGrowth] = useState("");
  const [occSector, setOccSector] = useState("");
  const [occCompetencyLinks, setOccCompetencyLinks] = useState<AdminOccupationCompetencyLink[]>([]);
  const [pickerCompId, setPickerCompId] = useState("");
  const [pickerLevel, setPickerLevel] = useState("INTERMEDIATE");
  const [pickerImportance, setPickerImportance] = useState("IMPORTANT");

  // Competency Modal State
  const [compModalOpen, setCompModalOpen] = useState(false);
  const [editingCompId, setEditingCompId] = useState<string | null>(null);
  const [compName, setCompName] = useState("");
  const [compCode, setCompCode] = useState("");
  const [compCategory, setCompCategory] = useState("TECHNICAL");
  const [compLevel, setCompLevel] = useState("INTERMEDIATE");
  const [compStdRef, setCompStdRef] = useState("");
  const [compDesc, setCompDesc] = useState("");

  // Opportunity Create & Edit Modal State
  const [createOppOpen, setCreateOppOpen] = useState(false);
  const [editOppItem, setEditOppItem] = useState<AdminOpportunityItem | null>(null);
  const [oppTitle, setOppTitle] = useState("");
  const [oppType, setOppType] = useState("INTERNSHIP");
  const [oppOrg, setOppOrg] = useState("");
  const [oppLoc, setOppLoc] = useState("");
  const [oppWorkType, setOppWorkType] = useState("HYBRID");
  const [oppEduLevel, setOppEduLevel] = useState("MAHASISWA");
  const [oppDesc, setOppDesc] = useState("");
  const [oppReqs, setOppReqs] = useState("");
  const [oppDeadline, setOppDeadline] = useState("");
  const [oppUrl, setOppUrl] = useState("");
  const [oppIsActive, setOppIsActive] = useState(true);

  const q = search.trim().toLowerCase();
  const filteredOccupations = occupations.filter(
    (o) =>
      !q ||
      o.title.toLowerCase().includes(q) ||
      o.category.toLowerCase().includes(q) ||
      o.hollandCode.toLowerCase().includes(q) ||
      (o.onetCode && o.onetCode.toLowerCase().includes(q))
  );
  const filteredCompetencies = competencies.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
  );
  const filteredOpportunities = opportunities.filter(
    (op) =>
      !q ||
      op.title.toLowerCase().includes(q) ||
      op.organization.toLowerCase().includes(q) ||
      op.type.toLowerCase().includes(q)
  );

  function openNewOcc() {
    setEditingOccId(null);
    setOccTitle("");
    setOccCategory("Teknologi Informasi & Rekayasa");
    setOccHolland("IRC");
    setOccOutlook("VERY_HIGH");
    setOccDesc("");
    setOccEduPaths("");
    setOccExplore("");
    setOccOnet("");
    setOccKbji("");
    setOccKbli("");
    setOccSalary("");
    setOccGrowth("");
    setOccSector("");
    setOccCompetencyLinks([]);
    setOccModalOpen(true);
  }

  function openEditOcc(o: AdminOccupationItem) {
    setEditingOccId(o.id);
    setOccTitle(o.title);
    setOccCategory(o.category);
    setOccHolland(o.hollandCode);
    setOccOutlook(o.outlook);
    setOccDesc(o.description);
    setOccEduPaths(o.educationPaths);
    setOccExplore(o.explorationActivities);
    setOccOnet(o.onetCode || "");
    setOccKbji(o.kbjiCode || "");
    setOccKbli(o.kbliCode || "");
    setOccSalary(o.salaryRange || "");
    setOccGrowth(o.growthRate || "");
    setOccSector(o.industrySector || "");
    setOccCompetencyLinks(o.competencies.map((c) => ({ ...c })));
    setOccModalOpen(true);
  }

  function addCompetencyToOcc() {
    if (!pickerCompId) return;
    const found = competencies.find((c) => c.id === pickerCompId);
    if (!found) return;
    setOccCompetencyLinks((prev) => {
      const next = prev.filter((item) => item.competencyId !== pickerCompId);
      next.push({
        competencyId: found.id,
        competencyName: found.name,
        competencyCode: found.code,
        expectedLevel: pickerLevel,
        importance: pickerImportance,
      });
      return next;
    });
    setPickerCompId("");
  }

  async function handleSaveOccupation(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const endpoint = editingOccId
        ? `/api/admin/catalog/occupations/${editingOccId}`
        : "/api/admin/catalog/occupations";
      const res = await fetch(endpoint, {
        method: editingOccId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: occTitle,
          category: occCategory,
          hollandCode: occHolland,
          outlook: occOutlook,
          description: occDesc,
          educationPaths: occEduPaths,
          explorationActivities: occExplore,
          onetCode: occOnet || null,
          kbjiCode: occKbji || null,
          kbliCode: occKbli || null,
          salaryRange: occSalary || null,
          growthRate: occGrowth || null,
          industrySector: occSector || null,
          competencies: occCompetencyLinks.map((c) => ({
            competencyId: c.competencyId,
            expectedLevel: c.expectedLevel,
            importance: c.importance,
          })),
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal menyimpan okupasi.", "Failed saving occupation.") });
      } else {
        setOccModalOpen(false);
        setFeedback({
          type: "ok",
          msg: editingOccId
            ? t("Okupasi & pemetaan kompetensi diperbarui.", "Occupation and skill mapping updated.")
            : t("Okupasi baru ditambahkan ke katalog O*NET/KBJI.", "New occupation added to catalog."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat menyimpan okupasi.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  function openNewComp() {
    setEditingCompId(null);
    setCompName("");
    setCompCode("");
    setCompCategory("TECHNICAL");
    setCompLevel("INTERMEDIATE");
    setCompStdRef("");
    setCompDesc("");
    setCompModalOpen(true);
  }

  function openEditComp(c: AdminCompetencyItem) {
    setEditingCompId(c.id);
    setCompName(c.name);
    setCompCode(c.code);
    setCompCategory(c.category);
    setCompLevel(c.proficiencyLevel || "INTERMEDIATE");
    setCompStdRef(c.standardRef || "");
    setCompDesc(c.description);
    setCompModalOpen(true);
  }

  async function handleSaveCompetency(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const endpoint = editingCompId
        ? `/api/admin/catalog/competencies/${editingCompId}`
        : "/api/admin/catalog/competencies";
      const res = await fetch(endpoint, {
        method: editingCompId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: compName,
          code: compCode,
          category: compCategory,
          proficiencyLevel: compLevel,
          standardRef: compStdRef || null,
          description: compDesc,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal menyimpan kompetensi.", "Save failed.") });
      } else {
        setCompModalOpen(false);
        setFeedback({
          type: "ok",
          msg: editingCompId
            ? t("Unit kompetensi SKKNI diperbarui.", "Competency unit updated.")
            : t("Unit kompetensi SKKNI baru berhasil dibuat.", "Competency unit created."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat menyimpan kompetensi.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  function openEditOpp(op: AdminOpportunityItem) {
    setEditOppItem(op);
    setOppTitle(op.title);
    setOppType(op.type);
    setOppOrg(op.organization);
    setOppLoc(op.location);
    setOppWorkType(op.workType);
    setOppEduLevel(op.educationLevel);
    setOppDesc(op.description);
    setOppReqs(op.requirements.join("\n"));
    setOppDeadline(op.deadline ? op.deadline.slice(0, 10) : "");
    setOppUrl(op.url);
    setOppIsActive(op.isActive);
  }

  async function handleToggleOppActive(op: AdminOpportunityItem) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/catalog/opportunities/${op.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !op.isActive }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal mengubah status peluang.", "Toggle failed.") });
      } else {
        setFeedback({
          type: "ok",
          msg: !op.isActive
            ? t(`Peluang "${op.title}" diaktifkan kembali.`, `Opportunity activated.`)
            : t(`Peluang "${op.title}" dinonaktifkan dari daftar publik.`, `Opportunity archived.`),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveOppEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editOppItem) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/catalog/opportunities/${editOppItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: oppTitle,
          type: oppType,
          organization: oppOrg,
          location: oppLoc,
          workType: oppWorkType,
          educationLevel: oppEduLevel,
          description: oppDesc,
          requirements: oppReqs
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          deadline: oppDeadline || null,
          url: oppUrl,
          isActive: oppIsActive,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", msg: json.error || t("Gagal menyimpan peluang.", "Save failed.") });
      } else {
        setEditOppItem(null);
        setFeedback({
          type: "ok",
          msg: t("Data peluang & status publikasi diperbarui.", "Opportunity updated."),
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", msg: t("Kesalahan jaringan saat memperbarui peluang.", "Network error.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              {t("Master Katalog Okupasi, SKKNI & Peluang", "Master Career Catalog & Opportunities")}
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              {t(
                "Kelola standar okupasi O*NET/KBJI, unit kompetensi SKKNI, dan daftar peluang aktif/arsip.",
                "Manage O*NET/KBJI occupations, SKKNI competency taxonomy, and published opportunities."
              )}
            </p>
          </div>
          {subTab === "occupations" && (
            <button
              type="button"
              onClick={openNewOcc}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-bold text-[#09111F] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t("Tambah Okupasi", "Add Occupation")}
            </button>
          )}
          {subTab === "competencies" && (
            <button
              type="button"
              onClick={openNewComp}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-bold text-[#09111F] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t("Tambah Kompetensi", "Add Competency")}
            </button>
          )}
          {subTab === "opportunities" && (
            <button
              type="button"
              onClick={() => setCreateOppOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-white px-4 py-2 text-xs font-bold text-[#09111F] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t("Publikasikan Peluang", "Publish Opportunity")}
            </button>
          )}
        </div>

        {/* Subtabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: "occupations" as const,
                label: `${t("Okupasi O*NET", "Occupations")} (${occupations.length})`,
                icon: Compass,
              },
              {
                id: "competencies" as const,
                label: `${t("Kompetensi SKKNI", "Competencies")} (${competencies.length})`,
                icon: Award,
              },
              {
                id: "opportunities" as const,
                label: `${t("Peluang & Beasiswa", "Opportunities")} (${opportunities.length})`,
                icon: Briefcase,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = subTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                    active
                      ? "bg-[#EFF6FF] text-[#09111F] border-white"
                      : "bg-white/5 text-white/75 border-white/12 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="catalog-search" className="sr-only">
              {t("Cari di master katalog", "Search catalog")}
            </label>
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="catalog-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Cari judul, kode, atau kategori...", "Search title, code, or category...")}
              className="w-full h-9 pl-10 pr-4 rounded-full border border-white/15 bg-white/5 text-xs text-white placeholder:text-white/40"
            />
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs flex items-center justify-between gap-2 ${
            feedback.type === "ok"
              ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
              : "border-rose-400/30 bg-rose-500/15 text-rose-100"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            {feedback.msg}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label={t("Tutup notifikasi", "Dismiss")}
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading && occupations.length === 0 ? (
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 p-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#93C5FD]" />
        </div>
      ) : null}

      {/* SUBTAB 1: OCCUPATIONS */}
      {subTab === "occupations" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredOccupations.map((occ) => (
            <article
              key={occ.id}
              className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#0640E5]/25 border border-[#93C5FD]/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#93C5FD]">
                      RIASEC: {occ.hollandCode}
                    </span>
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                      {occ.outlook}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditOcc(occ)}
                    aria-label={`${t("Sunting", "Edit")} ${occ.title}`}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    {t("Sunting", "Edit")}
                  </button>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{occ.title}</h3>
                  <p className="text-xs text-[#FDE68A] font-medium mt-0.5">{occ.category}</p>
                </div>

                <p className="text-xs text-white/70 line-clamp-2 leading-relaxed">{occ.description}</p>

                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-white/60">
                  {occ.onetCode && <span>O*NET: {occ.onetCode}</span>}
                  {occ.kbjiCode && <span>· KBJI: {occ.kbjiCode}</span>}
                  {occ.salaryRange && <span>· {occ.salaryRange}</span>}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50 mb-1.5">
                  {t("Kompetensi Prasyarat", "Mapped Competencies")} ({occ.competencies.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {occ.competencies.length === 0 ? (
                    <span className="text-[11px] text-white/45">{t("Belum ada pemetaan kompetensi", "No competencies linked")}</span>
                  ) : (
                    occ.competencies.slice(0, 6).map((c) => (
                      <span
                        key={`${occ.id}-${c.competencyId}`}
                        className="rounded-lg border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] text-white/85"
                      >
                        {c.competencyName} <span className="text-[#93C5FD]">({c.expectedLevel})</span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* SUBTAB 2: COMPETENCIES */}
      {subTab === "competencies" && (
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-white/12 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                <th className="py-2.5 pr-4">{t("Kode", "Code")}</th>
                <th className="py-2.5 px-3">{t("Unit Kompetensi", "Competency")}</th>
                <th className="py-2.5 px-3">{t("Kategori & Level", "Category & Level")}</th>
                <th className="py-2.5 px-3">{t("Acuan Standar", "Standard Ref")}</th>
                <th className="py-2.5 px-3">{t("Okupasi Terkait", "Mapped")}</th>
                <th className="py-2.5 pl-3 text-right">{t("Sunting", "Edit")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {filteredCompetencies.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.03] align-top">
                  <td className="py-3 pr-4 font-mono font-bold text-[#FDE68A]">{c.code}</td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-white/60 line-clamp-1 mt-0.5">{c.description}</p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-[#93C5FD]">
                      {c.category}
                    </span>
                    {c.proficiencyLevel && (
                      <span className="block text-[10px] text-white/55 mt-1">{c.proficiencyLevel}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-[11px] text-white/70">{c.standardRef || "-"}</td>
                  <td className="py-3 px-3 font-mono font-bold text-white">{c.occupationCount}</td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEditComp(c)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      {t("Sunting", "Edit")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SUBTAB 3: OPPORTUNITIES */}
      {subTab === "opportunities" && (
        <div className="rounded-3xl border border-white/14 bg-[#0F1B33]/85 backdrop-blur-xl p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-white/12 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                <th className="py-2.5 pr-4">{t("Peluang & Penyelenggara", "Opportunity & Provider")}</th>
                <th className="py-2.5 px-3">{t("Jenis & Mode", "Type & Mode")}</th>
                <th className="py-2.5 px-3">{t("Jenjang & Deadline", "Level & Deadline")}</th>
                <th className="py-2.5 px-3">{t("Disimpan", "Saved")}</th>
                <th className="py-2.5 px-3">{t("Status", "Status")}</th>
                <th className="py-2.5 pl-3 text-right">{t("Tindakan", "Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {filteredOpportunities.map((op) => (
                <tr key={op.id} className="hover:bg-white/[0.03] align-top">
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-white">{op.title}</p>
                    <p className="text-[11px] text-white/60 mt-0.5">{op.organization} · {op.location}</p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-[#93C5FD]">
                      {op.type}
                    </span>
                    <span className="block text-[10px] text-white/55 mt-1">{op.workType}</span>
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-white/85">{op.educationLevel}</p>
                    <p className="text-[11px] font-mono text-[#FDE68A]">
                      {op.deadline ? op.deadline.slice(0, 10) : t("Terbuka", "Rolling")}
                    </p>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-white">{op.savedCount}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        op.isActive
                          ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                          : "border-white/20 bg-white/5 text-white/55"
                      }`}
                    >
                      {op.isActive ? t("AKTIF", "ACTIVE") : t("ARSIP", "INACTIVE")}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <a
                        href={op.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t("Buka tautan", "Open external link")} ${op.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 hover:text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEditOpp(op)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        {t("Edit", "Edit")}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleOppActive(op)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          op.isActive
                            ? "border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
                            : "border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        {op.isActive ? t("Arsipkan", "Archive") : t("Aktifkan", "Activate")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Occupation Modal */}
      {occModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="occ-modal-title"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-white/18 bg-[#0F1B33] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="occ-modal-title" className="text-base font-bold">
                {editingOccId ? t("Sunting Okupasi & Pemetaan SKKNI", "Edit Occupation") : t("Tambah Okupasi Baru", "Add Occupation")}
              </h3>
              <button
                type="button"
                onClick={() => setOccModalOpen(false)}
                aria-label={t("Tutup modal", "Close")}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOccupation} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="occ-title" className="block font-semibold text-white/80 mb-1">
                    {t("Judul Okupasi", "Occupation Title")}
                  </label>
                  <input
                    id="occ-title"
                    required
                    value={occTitle}
                    onChange={(e) => setOccTitle(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="occ-cat" className="block font-semibold text-white/80 mb-1">
                    {t("Kategori Bidang", "Category")}
                  </label>
                  <input
                    id="occ-cat"
                    required
                    value={occCategory}
                    onChange={(e) => setOccCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="occ-holland" className="block font-semibold text-white/80 mb-1">
                    {t("Kode Holland (3 Huruf)", "Holland Code")}
                  </label>
                  <input
                    id="occ-holland"
                    required
                    maxLength={3}
                    value={occHolland}
                    onChange={(e) => setOccHolland(e.target.value.toUpperCase())}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white font-mono uppercase"
                    placeholder="IRC"
                  />
                </div>
                <div>
                  <label htmlFor="occ-outlook" className="block font-semibold text-white/80 mb-1">
                    Outlook
                  </label>
                  <select
                    id="occ-outlook"
                    value={occOutlook}
                    onChange={(e) => setOccOutlook(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {OCCUPATION_OUTLOOKS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="occ-onet" className="block font-semibold text-white/80 mb-1">
                    O*NET Code
                  </label>
                  <input
                    id="occ-onet"
                    value={occOnet}
                    onChange={(e) => setOccOnet(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                    placeholder="15-1252.00"
                  />
                </div>
                <div>
                  <label htmlFor="occ-kbji" className="block font-semibold text-white/80 mb-1">
                    KBJI Code
                  </label>
                  <input
                    id="occ-kbji"
                    value={occKbji}
                    onChange={(e) => setOccKbji(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                    placeholder="2512"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="occ-kbli" className="block font-semibold text-white/80 mb-1">
                    KBLI Code
                  </label>
                  <input
                    id="occ-kbli"
                    value={occKbli}
                    onChange={(e) => setOccKbli(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="occ-salary" className="block font-semibold text-white/80 mb-1">
                    {t("Rentang Kompensasi", "Salary Range")}
                  </label>
                  <input
                    id="occ-salary"
                    value={occSalary}
                    onChange={(e) => setOccSalary(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="occ-growth" className="block font-semibold text-white/80 mb-1">
                    {t("Laju Pertumbuhan", "Growth Rate")}
                  </label>
                  <input
                    id="occ-growth"
                    value={occGrowth}
                    onChange={(e) => setOccGrowth(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="occ-sector" className="block font-semibold text-white/80 mb-1">
                  {t("Sektor Industri", "Industry Sector")}
                </label>
                <input
                  id="occ-sector"
                  value={occSector}
                  onChange={(e) => setOccSector(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div>
                <label htmlFor="occ-desc" className="block font-semibold text-white/80 mb-1">
                  {t("Deskripsi Okupasi", "Description")}
                </label>
                <textarea
                  id="occ-desc"
                  required
                  rows={2}
                  value={occDesc}
                  onChange={(e) => setOccDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="occ-edu" className="block font-semibold text-white/80 mb-1">
                    {t("Jalur Pendidikan", "Education Paths")}
                  </label>
                  <textarea
                    id="occ-edu"
                    required
                    rows={2}
                    value={occEduPaths}
                    onChange={(e) => setOccEduPaths(e.target.value)}
                    className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="occ-explore" className="block font-semibold text-white/80 mb-1">
                    {t("Aktivitas Eksplorasi", "Exploration Activities")}
                  </label>
                  <textarea
                    id="occ-explore"
                    required
                    rows={2}
                    value={occExplore}
                    onChange={(e) => setOccExplore(e.target.value)}
                    className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
              </div>

              {/* Competency Linker */}
              <div className="rounded-2xl border border-white/14 bg-white/[0.04] p-3.5 space-y-3">
                <p className="font-bold text-white/90">
                  {t("Pemetaan Unit Kompetensi Prasyarat", "Required Competency Mapping")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <select
                    aria-label={t("Pilih kompetensi", "Select competency")}
                    value={pickerCompId}
                    onChange={(e) => setPickerCompId(e.target.value)}
                    className="sm:col-span-5 h-9 px-2.5 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    <option value="">{t("— Tambah Kompetensi —", "— Add Competency —")}</option>
                    {competencies.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{c.code}] {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("Target kemahiran", "Expected proficiency")}
                    value={pickerLevel}
                    onChange={(e) => setPickerLevel(e.target.value)}
                    className="sm:col-span-3 h-9 px-2 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {EXPECTED_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("Tingkat kepentingan", "Importance level")}
                    value={pickerImportance}
                    onChange={(e) => setPickerImportance(e.target.value)}
                    className="sm:col-span-2 h-9 px-2 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {IMPORTANCE_LEVELS.map((imp) => (
                      <option key={imp} value={imp}>
                        {imp}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addCompetencyToOcc}
                    className="sm:col-span-2 h-9 rounded-xl bg-[#0640E5] hover:bg-[#1E5AF7] text-white font-semibold cursor-pointer"
                  >
                    {t("Tautkan", "Link")}
                  </button>
                </div>

                {occCompetencyLinks.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {occCompetencyLinks.map((link) => (
                      <span
                        key={link.competencyId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#93C5FD]/30 bg-[#0640E5]/20 px-2.5 py-1 text-[11px] text-white"
                      >
                        <span>
                          {link.competencyName || link.competencyId} · {link.expectedLevel} ({link.importance})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setOccCompetencyLinks((prev) =>
                              prev.filter((i) => i.competencyId !== link.competencyId)
                            )
                          }
                          aria-label={t("Hapus pemetaan", "Remove mapping")}
                          className="text-rose-200 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setOccModalOpen(false)}
                  className="h-9 px-4 rounded-full border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  {t("Batal", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t("Simpan Okupasi", "Save Occupation")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Competency Modal */}
      {compModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="comp-modal-title"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-white/18 bg-[#0F1B33] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="comp-modal-title" className="text-base font-bold">
                {editingCompId ? t("Sunting Unit Kompetensi SKKNI", "Edit Competency") : t("Tambah Unit Kompetensi", "Add Competency")}
              </h3>
              <button
                type="button"
                onClick={() => setCompModalOpen(false)}
                aria-label={t("Tutup", "Close")}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCompetency} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="comp-code" className="block font-semibold text-white/80 mb-1">
                    {t("Kode Kompetensi", "Competency Code")}
                  </label>
                  <input
                    id="comp-code"
                    required
                    value={compCode}
                    onChange={(e) => setCompCode(e.target.value.toUpperCase())}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white font-mono uppercase"
                    placeholder="SKKNI-PY-01"
                  />
                </div>
                <div>
                  <label htmlFor="comp-cat" className="block font-semibold text-white/80 mb-1">
                    {t("Kategori", "Category")}
                  </label>
                  <select
                    id="comp-cat"
                    value={compCategory}
                    onChange={(e) => setCompCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {COMPETENCY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="comp-name" className="block font-semibold text-white/80 mb-1">
                  {t("Nama Kompetensi", "Competency Name")}
                </label>
                <input
                  id="comp-name"
                  required
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="comp-level" className="block font-semibold text-white/80 mb-1">
                    {t("Tingkat Kemahiran Default", "Default Level")}
                  </label>
                  <select
                    id="comp-level"
                    value={compLevel}
                    onChange={(e) => setCompLevel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {EXPECTED_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="comp-std" className="block font-semibold text-white/80 mb-1">
                    {t("Acuan Standar (SKKNI/SFIA)", "Standard Reference")}
                  </label>
                  <input
                    id="comp-std"
                    value={compStdRef}
                    onChange={(e) => setCompStdRef(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="comp-desc" className="block font-semibold text-white/80 mb-1">
                  {t("Deskripsi Unit", "Description")}
                </label>
                <textarea
                  id="comp-desc"
                  required
                  rows={3}
                  value={compDesc}
                  onChange={(e) => setCompDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setCompModalOpen(false)}
                  className="h-9 px-4 rounded-full border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  {t("Batal", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t("Simpan Kompetensi", "Save Competency")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Opportunity Edit Modal */}
      {editOppItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09111F]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="opp-edit-modal-title"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-white/18 bg-[#0F1B33] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="opp-edit-modal-title" className="text-base font-bold">
                {t("Sunting Peluang & Status Publikasi", "Edit Opportunity")}
              </h3>
              <button
                type="button"
                onClick={() => setEditOppItem(null)}
                aria-label={t("Tutup", "Close")}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOppEdit} className="space-y-3 text-xs">
              <div>
                <label htmlFor="edit-opp-title" className="block font-semibold text-white/80 mb-1">
                  {t("Judul Peluang", "Opportunity Title")}
                </label>
                <input
                  id="edit-opp-title"
                  required
                  value={oppTitle}
                  onChange={(e) => setOppTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-opp-org" className="block font-semibold text-white/80 mb-1">
                    {t("Penyelenggara", "Organization")}
                  </label>
                  <input
                    id="edit-opp-org"
                    required
                    value={oppOrg}
                    onChange={(e) => setOppOrg(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="edit-opp-loc" className="block font-semibold text-white/80 mb-1">
                    {t("Lokasi", "Location")}
                  </label>
                  <input
                    id="edit-opp-loc"
                    required
                    value={oppLoc}
                    onChange={(e) => setOppLoc(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="edit-opp-type" className="block font-semibold text-white/80 mb-1">
                    {t("Jenis", "Type")}
                  </label>
                  <select
                    id="edit-opp-type"
                    value={oppType}
                    onChange={(e) => setOppType(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {OPPORTUNITY_TYPES.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="edit-opp-work" className="block font-semibold text-white/80 mb-1">
                    Mode
                  </label>
                  <select
                    id="edit-opp-work"
                    value={oppWorkType}
                    onChange={(e) => setOppWorkType(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {OPPORTUNITY_WORK_TYPES.map((wt) => (
                      <option key={wt} value={wt}>
                        {wt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="edit-opp-edu" className="block font-semibold text-white/80 mb-1">
                    {t("Jenjang", "Level")}
                  </label>
                  <select
                    id="edit-opp-edu"
                    value={oppEduLevel}
                    onChange={(e) => setOppEduLevel(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-white/15 bg-[#09111F] text-white"
                  >
                    {OPPORTUNITY_EDUCATION_LEVELS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="edit-opp-deadline" className="block font-semibold text-white/80 mb-1">
                    Deadline
                  </label>
                  <input
                    id="edit-opp-deadline"
                    type="date"
                    value={oppDeadline}
                    onChange={(e) => setOppDeadline(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl border border-white/15 bg-white/5 text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-opp-url" className="block font-semibold text-white/80 mb-1">
                  {t("Tautan Pendaftaran Resmi", "Official Application URL")}
                </label>
                <input
                  id="edit-opp-url"
                  type="url"
                  required
                  value={oppUrl}
                  onChange={(e) => setOppUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div>
                <label htmlFor="edit-opp-desc" className="block font-semibold text-white/80 mb-1">
                  {t("Deskripsi", "Description")}
                </label>
                <textarea
                  id="edit-opp-desc"
                  required
                  rows={2}
                  value={oppDesc}
                  onChange={(e) => setOppDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <div>
                <label htmlFor="edit-opp-reqs" className="block font-semibold text-white/80 mb-1">
                  {t("Persyaratan (satu per baris)", "Requirements (one per line)")}
                </label>
                <textarea
                  id="edit-opp-reqs"
                  rows={2}
                  value={oppReqs}
                  onChange={(e) => setOppReqs(e.target.value)}
                  className="w-full p-3 rounded-xl border border-white/15 bg-white/5 text-white"
                />
              </div>

              <label htmlFor="edit-opp-active" className="flex items-center gap-2 text-white/85 cursor-pointer pt-1">
                <input
                  id="edit-opp-active"
                  type="checkbox"
                  checked={oppIsActive}
                  onChange={(e) => setOppIsActive(e.target.checked)}
                />
                {t("Publikasikan peluang sebagai AKTIF di modul Peluang", "Publish opportunity as ACTIVE")}
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditOppItem(null)}
                  className="h-9 px-4 rounded-full border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  {t("Batal", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 px-5 rounded-full bg-[#EFF6FF] hover:bg-white text-[#09111F] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t("Simpan Perubahan", "Save Opportunity")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {createOppOpen && (
        <CreateOpportunityModal
          competencies={competencies.map((c) => ({ id: c.id, name: c.name, category: c.category }))}
          isEn={!isId}
          onClose={() => setCreateOppOpen(false)}
          onCreated={async () => {
            setFeedback({
              type: "ok",
              msg: t("Peluang karier baru berhasil dipublikasikan.", "New opportunity published."),
            });
            await onRefresh();
          }}
        />
      )}
    </div>
  );
}
