"use client";

import React, { useState } from "react";
import { X, Plus } from "lucide-react";

interface CompetencyOption {
  id: string;
  name: string;
  category: string;
}

interface CreateOpportunityModalProps {
  competencies: CompetencyOption[];
  isEn: boolean;
  onClose: () => void;
  onCreated: () => Promise<void>;
}

export default function CreateOpportunityModal({
  competencies,
  isEn,
  onClose,
  onCreated,
}: CreateOpportunityModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"INTERNSHIP" | "SCHOLARSHIP" | "JOB" | "TRAINING">("INTERNSHIP");
  const [organization, setOrganization] = useState("");
  const [location, setLocation] = useState("");
  const [workType, setWorkType] = useState<"REMOTE" | "HYBRID" | "ON_SITE">("HYBRID");
  const [educationLevel, setEducationLevel] = useState<"SMP" | "SMA_SMK" | "MAHASISWA" | "SEMUA">("MAHASISWA");
  const [description, setDescription] = useState("");
  const [requirementsRaw, setRequirementsRaw] = useState("");
  const [deadline, setDeadline] = useState("2026-12-31");
  const [url, setUrl] = useState("");
  const [selectedCompIds, setSelectedCompIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function toggleComp(id: string) {
    setSelectedCompIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const requirements = requirementsRaw
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          type,
          organization,
          location,
          workType,
          educationLevel,
          description,
          requirements,
          deadline: deadline || null,
          url,
          competencyIds: selectedCompIds,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal membuat peluang.");
        return;
      }
      await onCreated();
      onClose();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172033]/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Publikasikan Peluang Baru">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xl text-[#172033] space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
          <h3 className="text-base font-bold text-[#172033]">
            {isEn ? "Publish Curated Opportunity" : "Publikasikan Peluang Baru (MATCH)"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close" : "Tutup"}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEE2E2] px-3.5 py-2.5 font-semibold text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">{isEn ? "Title *" : "Judul Peluang *"}</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">{isEn ? "Organization *" : "Institusi / Penyelenggara *"}</label>
            <input
              type="text"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Kategori</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "INTERNSHIP" | "SCHOLARSHIP" | "JOB" | "TRAINING")}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="INTERNSHIP">INTERNSHIP</option>
              <option value="SCHOLARSHIP">SCHOLARSHIP</option>
              <option value="JOB">EMPLOYMENT</option>
              <option value="TRAINING">TRAINING</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Mode</label>
            <select
              value={workType}
              onChange={(e) => setWorkType(e.target.value as "REMOTE" | "HYBRID" | "ON_SITE")}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="REMOTE">REMOTE</option>
              <option value="HYBRID">HYBRID</option>
              <option value="ON_SITE">ON_SITE</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Jenjang</label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value as "SMP" | "SMA_SMK" | "MAHASISWA" | "SEMUA")}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="MAHASISWA">MAHASISWA</option>
              <option value="SMA_SMK">SMA_SMK</option>
              <option value="SMP">SMP</option>
              <option value="SEMUA">SEMUA</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Tenggat</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">Lokasi *</label>
            <input
              type="text"
              required
              placeholder="Misal: Nasional / Jakarta / Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-semibold text-[#172033] block mb-1.5">URL Pendaftaran Resmi *</label>
            <input
              type="url"
              required
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold text-[#172033] block mb-1.5">Deskripsi Program *</label>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-[#172033] block mb-1.5">Prasyarat (satu per baris)</label>
          <textarea
            rows={2}
            placeholder={"Mahasiswa aktif D4/S1\nPortofolio proyek relevan"}
            value={requirementsRaw}
            onChange={(e) => setRequirementsRaw(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-[#172033] block mb-1.5">Kompetensi Prasyarat Terkait</label>
          <div className="flex flex-wrap gap-1.5">
            {competencies.map((c) => {
              const active = selectedCompIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleComp(c.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
                    active
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2563EB]/40 hover:text-[#172033]"
                  }`}
                >
                  {active ? "✓ " : ""}
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            {isEn ? "Cancel" : "Batal"}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] px-5 py-2 font-semibold text-white shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {submitting ? "Menyimpan..." : isEn ? "Publish" : "Publikasikan"}
          </button>
        </div>
      </form>
    </div>
  );
}
