"use client";

import React, { useState } from "react";
import { X, UploadCloud, Link2, Save, ShieldCheck } from "lucide-react";

export interface CompetencyOption {
  id: string;
  name: string;
  code: string;
  category: string;
}

export interface EditablePortfolioItem {
  id: string;
  title: string;
  description: string;
  category: "PROJECT" | "CERTIFICATE" | "EXPERIENCE" | "ORGANIZATION" | "WRITING";
  role?: string | null;
  projectUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  toolsUsed: string[];
  isPublic: boolean;
}

interface PortfolioItemModalProps {
  editItem: EditablePortfolioItem | null;
  competencies: CompetencyOption[];
  isEn: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function PortfolioItemModal({
  editItem,
  competencies,
  isEn,
  onClose,
  onSaved,
}: PortfolioItemModalProps) {
  const isEdit = Boolean(editItem);

  const [title, setTitle] = useState(editItem?.title || "");
  const [category, setCategory] = useState<EditablePortfolioItem["category"]>(
    editItem?.category || "PROJECT"
  );
  const [role, setRole] = useState(editItem?.role || "");
  const [description, setDescription] = useState(editItem?.description || "");
  const [startDate, setStartDate] = useState(editItem?.startDate || "");
  const [endDate, setEndDate] = useState(editItem?.endDate || "");
  const [toolsUsed, setToolsUsed] = useState(editItem?.toolsUsed.join(", ") || "");
  const [projectUrl, setProjectUrl] = useState(editItem?.projectUrl || "");
  const [isPublic, setIsPublic] = useState(editItem ? editItem.isPublic : true);

  // Evidence fields on create
  const [competencyId, setCompetencyId] = useState("");
  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [evidenceCategory, setEvidenceCategory] = useState("PROJECT_ARTIFACT");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setErrorMsg(isEn ? "Title and description are required." : "Judul dan deskripsi wajib diisi.");
      return;
    }

    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
      setErrorMsg(
        isEn ? "File exceeds 5 MB maximum limit." : "Ukuran file melebihi batas maksimum 5 MB."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      let res: Response;
      if (isEdit && editItem) {
        res = await fetch(`/api/portfolio/items/${editItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            category,
            role: role.trim() || null,
            projectUrl: projectUrl.trim() || null,
            startDate: startDate || null,
            endDate: endDate || null,
            toolsUsed: toolsUsed.trim(),
            isPublic,
          }),
        });
      } else {
        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("description", description.trim());
        formData.append("category", category);
        if (role.trim()) formData.append("role", role.trim());
        if (projectUrl.trim()) formData.append("projectUrl", projectUrl.trim());
        if (startDate) formData.append("startDate", startDate);
        if (endDate) formData.append("endDate", endDate);
        if (toolsUsed.trim()) formData.append("toolsUsed", toolsUsed.trim());
        formData.append("isPublic", String(isPublic));
        if (competencyId) formData.append("competencyId", competencyId);
        if (evidenceCategory) formData.append("evidenceCategory", evidenceCategory);
        if (evidenceTitle.trim()) formData.append("evidenceTitle", evidenceTitle.trim());
        if (projectUrl.trim()) formData.append("evidenceUrl", projectUrl.trim());
        if (selectedFile) formData.append("file", selectedFile);

        res = await fetch("/api/portfolio/items", {
          method: "POST",
          body: formData,
        });
      }

      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal menyimpan entri portofolio.");
        return;
      }

      await onSaved();
      onClose();
    } catch {
      setErrorMsg(isEn ? "Network error while saving." : "Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[28px] border border-stone-200 bg-white p-7 shadow-2xl dark:border-stone-800 dark:bg-stone-900 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
          <h3 className="text-base font-black text-stone-950 dark:text-white">
            {isEdit
              ? isEn ? "Edit Portfolio Entry" : "Edit Entri Portofolio"
              : isEn ? "Create Portfolio Entry & Upload Evidence" : "Tambah Karya & Unggah Bukti Kompetensi"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-950 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
              {isEn ? "Entry / Project Title *" : "Judul Karya / Proyek *"}
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Aplikasi Analisis Prediksi Sentimen Pelanggan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl border border-[#E4E7EC] bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 focus:border-[#0F7680] focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
                {isEn ? "Category *" : "Kategori *"}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EditablePortfolioItem["category"])}
                className="w-full rounded-2xl border border-[#E4E7EC] bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 focus:border-[#0F7680] focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-white cursor-pointer"
              >
                <option value="PROJECT">PROJECT: Proyek Mandiri / Tim</option>
                <option value="CERTIFICATE">CERTIFICATE: Sertifikat & Lisensi</option>
                <option value="EXPERIENCE">EXPERIENCE: Magang / Pengalaman Kerja</option>
                <option value="ORGANIZATION">ORGANIZATION: Kepemimpinan / Organisasi</option>
                <option value="WRITING">WRITING: Publikasi / Karya Tulis</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
                {isEn ? "Role & Responsibilities" : "Peran & Tanggung Jawab"}
              </label>
              <input
                type="text"
                placeholder="Contoh: Lead Backend Engineer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-2xl border border-[#E4E7EC] bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 focus:border-[#0F7680] focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
                {isEn ? "Start Date" : "Tanggal Mulai"}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
                {isEn ? "End Date" : "Tanggal Selesai"}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
              {isEn ? "Description & Measurable Impact *" : "Deskripsi & Dampak Karya *"}
            </label>
            <textarea
              rows={3}
              required
              placeholder="Jelaskan permasalahan, metode yang digunakan, dan capaian terukur..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-[#E4E7EC] bg-stone-50/80 p-3 text-xs text-stone-900 focus:border-[#0F7680] focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
                {isEn ? "Tools / Stack (comma-separated)" : "Tools / Teknologi (pisahkan koma)"}
              </label>
              <input
                type="text"
                placeholder="Python, SQL, Next.js, Figma"
                value={toolsUsed}
                onChange={(e) => setToolsUsed(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-900 dark:text-stone-200 mb-1">
                {isEn ? "External Repository / Project URL" : "Tautan Repositori / Karya Eksternal"}
              </label>
              <input
                type="url"
                placeholder="https://github.com/username/project"
                value={projectUrl}
                onChange={(e) => setProjectUrl(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-2.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />
            </div>
          </div>

          {!isEdit && (
            <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F7680]">
                  {isEn
                    ? "SUPPORTING EVIDENCE & COMPETENCY LINK"
                    : "UNGGAH BUKTI DOKUMEN & KAITKAN KOMPETENSI"}
                </span>
                <span className="text-[10px] text-stone-400">PDF, PNG, JPG, WEBP, DOCX, MD (Max 5MB)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                    {isEn ? "Connected Competency" : "Kompetensi Terkait (Skill Passport)"}
                  </label>
                  <select
                    value={competencyId}
                    onChange={(e) => setCompetencyId(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs dark:border-stone-700 dark:bg-stone-900"
                  >
                    <option value="">{isEn ? "-- Optional Competency --" : "-- Opsional: Pilih Kompetensi --"}</option>
                    {competencies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                    {isEn ? "Evidence Category" : "Kategori Bukti"}
                  </label>
                  <select
                    value={evidenceCategory}
                    onChange={(e) => setEvidenceCategory(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs dark:border-stone-700 dark:bg-stone-900"
                  >
                    <option value="PROJECT_ARTIFACT">PROJECT_ARTIFACT (Artefak Proyek)</option>
                    <option value="CERTIFICATE">CERTIFICATE (Sertifikat Resmi)</option>
                    <option value="DOCUMENT">DOCUMENT (Laporan / Dokumen Teknis)</option>
                    <option value="SUPPORTING_MATERIAL">SUPPORTING_MATERIAL (Materi Pendukung)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                  {isEn ? "Evidence Document Title" : "Judul Dokumen Bukti"}
                </label>
                <input
                  type="text"
                  placeholder="Misal: Sertifikat Kelulusan / Dokumentasi Arsitektur PDF"
                  value={evidenceTitle}
                  onChange={(e) => setEvidenceTitle(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs dark:border-stone-700 dark:bg-stone-900"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                  {isEn ? "Upload Secure Evidence File" : "Unggah Berkas Bukti (Penyimpanan Privat)"}
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.txt,.md"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-dashed border-stone-300 bg-white px-3 py-2 text-xs dark:border-stone-700 dark:bg-stone-900"
                />
                {selectedFile && (
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                    ✓ {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
                  </p>
                )}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 dark:text-stone-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-[#CFD3DB] text-[#0F7680]"
            />
            {isEn
              ? "Include in Public Portfolio Preview (uncheck to keep private)"
              : "Tampilkan dalam Pratinjau Portofolio Publik (hapus centang untuk menjadikannya privat)"}
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-200 px-5 py-2 text-xs font-semibold text-stone-600 hover:text-stone-950 dark:border-stone-700 dark:text-stone-300 cursor-pointer"
          >
            {isEn ? "Cancel" : "Batal"}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F7680] px-6 py-2 text-xs font-bold text-white hover:bg-[#0A5A62] disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {submitting
              ? isEn ? "Saving..." : "Menyimpan..."
              : isEdit
                ? isEn ? "Save Changes" : "Simpan Perubahan"
                : isEn ? "Save to PROVE" : "Simpan ke Portofolio"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface AttachEvidenceModalProps {
  portfolioItem: { id: string; title: string } | null;
  competencies: CompetencyOption[];
  isEn: boolean;
  onClose: () => void;
  onUploaded: () => Promise<void>;
}

export function AttachEvidenceModal({
  portfolioItem,
  competencies,
  isEn,
  onClose,
  onUploaded,
}: AttachEvidenceModalProps) {
  const [title, setTitle] = useState("");
  const [evidenceCategory, setEvidenceCategory] = useState("CERTIFICATE");
  const [competencyId, setCompetencyId] = useState("");
  const [mode, setMode] = useState<"FILE" | "URL">("FILE");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!portfolioItem) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!portfolioItem) return;
    if (mode === "FILE" && !selectedFile) {
      setErrorMsg(isEn ? "Please choose a file to upload." : "Pilih berkas terlebih dahulu.");
      return;
    }
    if (mode === "URL" && !externalUrl.trim()) {
      setErrorMsg(isEn ? "Please enter a valid URL." : "Masukkan tautan URL yang valid.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      let res: Response;
      if (mode === "FILE" && selectedFile) {
        const formData = new FormData();
        formData.append("portfolioItemId", portfolioItem.id);
        formData.append("title", title.trim() || selectedFile.name);
        formData.append("evidenceCategory", evidenceCategory);
        if (competencyId) formData.append("competencyId", competencyId);
        formData.append("file", selectedFile);

        res = await fetch("/api/portfolio/evidence", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/portfolio/evidence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            portfolioItemId: portfolioItem.id,
            title: title.trim() || "Tautan Bukti Eksternal",
            evidenceCategory,
            competencyId: competencyId || null,
            externalUrl: externalUrl.trim(),
          }),
        });
      }

      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengunggah bukti.");
        return;
      }

      await onUploaded();
      onClose();
    } catch {
      setErrorMsg(isEn ? "Upload failed." : "Gagal mengunggah berkas.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-[28px] border border-stone-200 bg-white p-7 shadow-2xl dark:border-stone-800 dark:bg-stone-900 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-[#0F7680]" />
            <h3 className="text-sm font-black text-stone-950 dark:text-white">
              {isEn ? "Upload Supporting Evidence" : "Unggah Bukti Pendukung"}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-950 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="rounded-xl bg-stone-50 dark:bg-stone-800 p-3 font-bold text-stone-900 dark:text-white">
          {portfolioItem.title}
        </p>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("FILE")}
            className={`flex-1 rounded-full py-2 font-bold border cursor-pointer ${
              mode === "FILE"
                ? "border-[#0A2540] bg-[#0A2540] text-white"
                : "border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300"
            }`}
          >
            <UploadCloud className="inline h-3.5 w-3.5 mr-1" />
            {isEn ? "File Upload" : "Unggah File"}
          </button>
          <button
            type="button"
            onClick={() => setMode("URL")}
            className={`flex-1 rounded-full py-2 font-bold border cursor-pointer ${
              mode === "URL"
                ? "border-[#0A2540] bg-[#0A2540] text-white"
                : "border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300"
            }`}
          >
            <Link2 className="inline h-3.5 w-3.5 mr-1" />
            {isEn ? "External URL" : "Tautan URL"}
          </button>
        </div>

        <div>
          <label className="block font-bold mb-1">{isEn ? "Document Title *" : "Judul Dokumen *"}</label>
          <input
            type="text"
            required
            placeholder="Misal: Sertifikat TensorFlow Developer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-700 dark:bg-stone-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold mb-1">{isEn ? "Evidence Category" : "Kategori Bukti"}</label>
            <select
              value={evidenceCategory}
              onChange={(e) => setEvidenceCategory(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-700 dark:bg-stone-800"
            >
              <option value="CERTIFICATE">CERTIFICATE</option>
              <option value="DOCUMENT">DOCUMENT</option>
              <option value="PROJECT_ARTIFACT">PROJECT_ARTIFACT</option>
              <option value="SUPPORTING_MATERIAL">SUPPORTING_MATERIAL</option>
            </select>
          </div>
          <div>
            <label className="block font-bold mb-1">{isEn ? "Link Competency" : "Kompetensi"}</label>
            <select
              value={competencyId}
              onChange={(e) => setCompetencyId(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-700 dark:bg-stone-800"
            >
              <option value="">{isEn ? "-- Optional --" : "-- Opsional --"}</option>
              {competencies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mode === "FILE" ? (
          <div>
            <label className="block font-bold mb-1">
              {isEn ? "Select File (PDF, PNG, JPG, WEBP, DOCX, TXT, MD · Max 5MB)" : "Pilih File (PDF, PNG, JPG, WEBP, DOCX, TXT, MD · Maks 5MB)"}
            </label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.txt,.md"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-dashed border-stone-300 p-3 bg-stone-50 dark:border-stone-700 dark:bg-stone-800"
            />
          </div>
        ) : (
          <div>
            <label className="block font-bold mb-1">URL Dokumen / Repositori *</label>
            <input
              type="url"
              placeholder="https://..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-700 dark:bg-stone-800"
            />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-200 px-4 py-2 font-semibold cursor-pointer"
          >
            {isEn ? "Cancel" : "Batal"}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F7680] px-5 py-2 font-bold text-white hover:bg-[#0A5A62] disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {submitting ? (isEn ? "Uploading..." : "Mengunggah...") : isEn ? "Save Evidence" : "Simpan Bukti"}
          </button>
        </div>
      </form>
    </div>
  );
}
