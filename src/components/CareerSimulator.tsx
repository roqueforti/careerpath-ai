"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Briefcase,
  Layers,
  Printer,
  Copy,
  Check,
  Server,
  Zap,
  Compass,
  User,
  X,
  Target,
  Clock,
  ShieldCheck,
  GraduationCap,
  FileCheck,
  Users,
  Award,
  ChevronRight,
  ExternalLink,
  BookOpen,
  Building2,
  CheckCircle,
  BarChart3,
  Globe,
  Info,
  Calendar,
  Save,
  RefreshCw,
  Database,
  Workflow,
} from "lucide-react";
import CareerExplorerGraph from "@/components/CareerExplorerGraph";

export interface GrandDesignResult {
  success: boolean;
  execution: {
    status: string;
    statusCode: number;
    processingTimeMs: number;
    processedAt: string;
    engineVersion: string;
  };
  careerJourney: {
    level: string;
    title: string;
    readinessScore: number;
    ruleExplanation: string;
  };
  userProfile: {
    fullName: string;
    educationLevel: string;
    interests: string[];
    skills: string[];
    personalityTraits: string[];
    targetCareerWish: string;
  };
  modules: {
    assess: {
      title: string;
      hollandCode: string;
      dimensions: string;
      summary: string;
    };
    map: {
      title: string;
      primaryCareer: {
        id: string;
        title: string;
        slug: string;
        category: string;
        hollandCode: string;
        fitPercentage: number;
        salaryRange: string;
        outlook: string;
        description: string;
        whyFit: string;
        educationPaths: string;
        explorationActivities: string;
      };
      alternativeCareers: Array<{
        id: string;
        title: string;
        slug: string;
        category: string;
        fitPercentage: number;
        salaryRange?: string;
        outlook?: string;
        description: string;
        hollandCode: string;
      }>;
    };
    develop: {
      title: string;
      planTitle: string;
      idpRoadmap: Array<{
        phase: string;
        period: string;
        focus: string;
        tasks: string[];
      }>;
      recommendedCertifications: string[];
    };
    prove: {
      title: string;
      passportStatus: {
        claimed: number;
        evidenceBacked: number;
        mentorValidated: number;
      };
      matchedSkills: string[];
      gapSkills: string[];
      portfolioEvidences?: Array<{
        title: string;
        type: string;
        organization: string;
        verificationStatus: string;
        projectUrl: string;
        role: string;
      }>;
    };
    match: {
      title: string;
      curatedOpportunities: Array<{
        id: string;
        title: string;
        type: string;
        organization: string;
        location: string;
        salaryRange?: string;
        eligibility: string;
        url: string;
        description: string;
      }>;
    };
  };
  mentoring: {
    aiMentor: {
      provider?: string;
      role: string;
      guidance: string;
      reflectionPrompt: string;
    };
    humanMentor: {
      role: string;
      inTheLoopNote: string;
      actionableTask: string;
    };
  };
  principles: string[];
}

const INTEREST_OPTIONS = [
  "Teknologi Informasi & Rekayasa Perangkat Lunak",
  "Sains Data, AI & Big Data Analytics",
  "Desain Produk, UI/UX & Interaksi Visual",
  "Infrastruktur Cloud, DevOps & Keamanan Siber",
  "Manajemen Sistem Informasi & Bisnis Digital",
  "Robotika, Mekatronika & Manufaktur Presisi",
  "Keuangan Kuantitatif & Sistem Perbankan",
  "Pendidikan Digital & Pelatihan Vokasi",
];

const SKILL_CATEGORIES = [
  {
    category: "Web & Frontend",
    skills: ["Next.js & React.js", "TypeScript & JavaScript", "Tailwind CSS", "Vue.js", "HTML5/CSS3"],
  },
  {
    category: "Backend & Systems",
    skills: ["Laravel & PHP", "Node.js & Express", "Python & Django", "RESTful API Architecture", "Docker & Linux"],
  },
  {
    category: "Database & Data",
    skills: ["PostgreSQL", "MySQL", "Prisma ORM", "Redis", "Database Optimization"],
  },
  {
    category: "Design & Professional",
    skills: ["Figma UI/UX", "Problem Solving", "Git & GitHub Workflow", "Scrum / Agile", "Technical Documentation"],
  },
];

const PERSONALITY_TRAITS = [
  { code: "I", name: "Investigative", desc: "Berpikir analitis, riset empiris, memecahkan arsitektur algoritma kompleks." },
  { code: "R", name: "Realistic", desc: "Praktek teknik nyata, rekayasa perangkat lunak, perakitan dan konfigurasi sistem." },
  { code: "E", name: "Enterprising", desc: "Kepemimpinan teknis (Tech Lead), inisiatif inovasi, presentasi dan persuasi proyek." },
  { code: "C", name: "Conventional", desc: "Ketertiban kode, standarisasi arsitektur, kepatuhan dokumentasi dan QA." },
  { code: "A", name: "Artistic", desc: "Kreativitas visual, user-centric design, inovasi pengalaman antarmuka." },
  { code: "S", name: "Social", desc: "Kolaborasi tim lintas disiplin, mentoring rekan sejawat, komunikasi empati." },
];

export default function CareerSimulator({
  initialTab = "assess",
}: {
  initialTab?: "overview" | "assess" | "idp" | "passport" | "match" | "mentor";
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "assess" | "idp" | "passport" | "match" | "mentor">(initialTab);

  // User Profile Form State - Starts CLEAN and EMPTY for authentic usage
  const [fullName, setFullName] = useState("");
  const [educationLevel, setEducationLevel] = useState("MAHASISWA");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState("");
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [targetCareerWish, setTargetCareerWish] = useState("");

  // Result state
  const [result, setResult] = useState<GrandDesignResult | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Check if current user is logged in to pre-fill their name
  useEffect(() => {
    async function loadCurrentUser() {
      try {
        const res = await fetch("/api/auth/me?optional=1");
        if (res.ok) {
          const data = await res.json();
          if (data?.authenticated && data?.user?.fullName) {
            setFullName(data.user.fullName);
            if (data.user.educationLevel) {
              setEducationLevel(data.user.educationLevel);
            }
          }
        }
      } catch {
        // Guest user
      }
    }

    loadCurrentUser();

    void Promise.resolve().then(() => {
      try {
        const stored = localStorage.getItem("careerpath_grand_design_result");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.success && parsed?.modules?.map?.primaryCareer) {
            setResult(parsed);
            if (initialTab === "overview") {
              setActiveTab("overview");
            }
          }
        }
      } catch {
        // Storage empty
      }
    });
  }, [initialTab]);

  function handleLoadSampleData() {
    setFullName("Budi Pratama");
    setEducationLevel("MAHASISWA_AKHIR");
    setSelectedInterests([
      "Teknologi Informasi & Rekayasa Perangkat Lunak",
      "Desain Produk, UI/UX & Interaksi Visual",
    ]);
    setSelectedSkills([
      "Next.js & React.js",
      "TypeScript & JavaScript",
      "Laravel & PHP",
      "Tailwind CSS",
      "PostgreSQL",
      "Figma UI/UX",
      "Git & GitHub Workflow",
    ]);
    setSelectedTraits(["I", "E", "R"]);
    setTargetCareerWish("Full-Stack Web Developer & Tech Lead");
    setValidationError(null);
  }

  function handleResetForm() {
    setFullName("");
    setEducationLevel("MAHASISWA");
    setSelectedInterests([]);
    setSelectedSkills([]);
    setSelectedTraits([]);
    setTargetCareerWish("");
    setValidationError(null);
    setResult(null);
    localStorage.removeItem("careerpath_grand_design_result");
    setActiveTab("assess");
  }

  async function handleUpdateAssessment(e: React.FormEvent) {
    e.preventDefault();
    setValidationError(null);

    if (selectedInterests.length === 0 && selectedSkills.length === 0) {
      setValidationError("Silakan pilih minimal 1 bidang minat atau 1 keahlian teknis untuk memulai pemetaan.");
      return;
    }

    setIsUpdating(true);
    setSaveSuccessNotice(false);

    try {
      const response = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim() || "Calon Profesional Muda",
          educationLevel,
          interests: selectedInterests,
          skills: selectedSkills,
          personalityTraits: selectedTraits.map((t) => {
            const match = PERSONALITY_TRAITS.find((p) => p.code === t);
            return match ? `${match.name} (${match.desc})` : t;
          }),
          targetCareerWish: targetCareerWish.trim() || "Eksplorasi Jalur Terbaik",
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal memperbarui analisis karier.");
      }

      const data: GrandDesignResult = await response.json();
      setResult(data);
      localStorage.setItem("careerpath_grand_design_result", JSON.stringify(data));
      setSaveSuccessNotice(true);
      setTimeout(() => setSaveSuccessNotice(false), 3500);
      setActiveTab("overview");
    } catch (err: unknown) {
      console.error("Update error:", err);
      setValidationError(err instanceof Error ? err.message : "Gagal memproses data asesmen.");
    } finally {
      setIsUpdating(false);
    }
  }

  function toggleInterest(interest: string) {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  }

  function toggleSkill(skill: string) {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  }

  function addCustomSkill() {
    const trimmed = customSkillInput.trim();
    if (trimmed && !selectedSkills.includes(trimmed)) {
      setSelectedSkills([...selectedSkills, trimmed]);
      setCustomSkillInput("");
    }
  }

  function toggleTrait(code: string) {
    if (selectedTraits.includes(code)) {
      setSelectedTraits(selectedTraits.filter((t) => t !== code));
    } else {
      setSelectedTraits([...selectedTraits, code]);
    }
  }

  function handleCopySummary() {
    if (!result) return;
    const summaryText = `CAREERPATH AI - HASIL REKOMENDASI KARIER
Peserta: ${result.userProfile.fullName} (${result.careerJourney.level})
Kematangan Karier: ${result.careerJourney.readinessScore}/100
Rekomendasi Profesi: ${result.modules.map.primaryCareer.title} (${result.modules.map.primaryCareer.fitPercentage}% Match)
Kategori O*NET: ${result.modules.map.primaryCareer.category} | Gaji Pasar: ${result.modules.map.primaryCareer.salaryRange}
IDP Rencana Aksi: ${result.modules.develop.planTitle}
Keahlian Dikuasai: ${result.modules.prove.matchedSkills.join(", ")}
Skill Gaps: ${result.modules.prove.gapSkills.join(", ")}
Peluang Terkurasi: ${result.modules.match.curatedOpportunities.map((o) => o.title).join("; ")}
Catatan AI Mentor: ${result.mentoring.aiMentor.guidance}`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden font-sans text-[#172033]">
      {/* Tab Navigation Header */}
      <section className="bg-white/95 backdrop-blur-xl border-b border-[#E2E8F0] sticky top-16 z-20 shadow-xs w-full max-w-full">
        <div className="max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 w-full max-w-full">
          <div className="flex items-center gap-2 overflow-x-auto py-2.5 text-xs font-semibold w-full max-w-full no-scrollbar">
            <button
              onClick={() => setActiveTab("assess")}
              className={`px-4 py-2 rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 border ${
                activeTab === "assess"
                  ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                  : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#475569]"
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              <span>Formulir Asesmen &amp; Input Kompetensi</span>
            </button>

            {result && (
              <>
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`px-4 py-2 rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 border ${
                    activeTab === "overview"
                      ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#475569]"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Ringkasan &amp; Peta Karier O*NET</span>
                </button>

                <button
                  onClick={() => setActiveTab("idp")}
                  className={`px-4 py-2 rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 border ${
                    activeTab === "idp"
                      ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#475569]"
                  }`}
                >
                  <Target className="h-3.5 w-3.5" />
                  <span>Rencana Aksi (IDP 3 Fase)</span>
                </button>

                <button
                  onClick={() => setActiveTab("passport")}
                  className={`px-4 py-2 rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 border ${
                    activeTab === "passport"
                      ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#475569]"
                  }`}
                >
                  <FileCheck className="h-3.5 w-3.5" />
                  <span>Skill Passport &amp; Bukti Portofolio</span>
                </button>

                <button
                  onClick={() => setActiveTab("match")}
                  className={`px-4 py-2 rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 border ${
                    activeTab === "match"
                      ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#475569]"
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>Peluang Industri Terkurasi</span>
                </button>

                <button
                  onClick={() => setActiveTab("mentor")}
                  className={`px-4 py-2 rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 border ${
                    activeTab === "mentor"
                      ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#475569]"
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>AI Career Mentor</span>
                </button>
              </>
            )}

            {result && (
              <button
                type="button"
                onClick={handleResetForm}
                className="ml-auto px-3.5 py-1.5 rounded-full border border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                title="Mulai Ulang Asesmen Bersih"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Asesmen</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Success alert notice */}
      {saveSuccessNotice && (
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-4 rounded-xl bg-[#CCFBF1] border border-[#0D9488]/25 text-[#0F766E] text-xs font-semibold flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
            <span>Analisis berhasil disinkronkan dengan Taksonomi O*NET v31.0 &amp; KBJI 2026!</span>
          </div>
        </div>
      )}

      <main className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {activeTab === "assess" && (
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-9 shadow-sm space-y-7 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                  <Target className="h-3.5 w-3.5 text-[#2563EB]" />
                  Modul 01 ASSESS · Input Minat &amp; Kompetensi
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
                  Formulir Pemetaan Karier Presisi
                </h1>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                  Masukkan profil pendidikan, minat industri, dan keahlian untuk memetakan keselarasan okupasi O*NET dan IDP Anda.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleData}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 text-[#172033] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Isi Sampel Vokasi</span>
                </button>
              </div>
            </div>

            {validationError && (
              <div className="p-4 rounded-xl bg-[#FEE2E2] border border-[#DC2626]/25 text-[#DC2626] text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{validationError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateAssessment} className="space-y-6">
              {/* Field 1: Nama & Jenjang */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172033]">
                    Nama Lengkap Anda:
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Pratama"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-3.5 text-xs sm:text-sm text-[#172033] placeholder:text-[#94A3B8] font-medium focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172033]">
                    Jenjang Perjalanan Karier:
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-3.5 text-xs sm:text-sm font-medium text-[#172033] focus:bg-white focus:border-[#2563EB] focus:outline-none cursor-pointer"
                  >
                    <option value="SMP">Level 1: SMP / MTs (L1: EXPLORE - Eksplorasi Minat)</option>
                    <option value="SMA">Level 2: SMA / SMK / MA (L2: PLAN - Pilihan Penjurusan)</option>
                    <option value="MAHASISWA">Level 3: Mahasiswa (L3: DEVELOP - Skill Gap &amp; Magang)</option>
                    <option value="MAHASISWA_AKHIR">Level 4: Mahasiswa Akhir / Freshgrad (L4: READY - Portofolio &amp; Kerja)</option>
                  </select>
                </div>
              </div>

              {/* Field 2: Sektor Industri */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#172033]">
                    Minat Sektor Industri / Bidang Kejuruan:
                  </label>
                  <span className="text-[11px] text-[#2563EB] font-bold">{selectedInterests.length} Terpilih</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {INTEREST_OPTIONS.map((interest) => {
                    const isSelected = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`text-left p-3 rounded-xl border text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-[#EFF6FF] border-[#2563EB]/40 text-[#1E40AF] font-semibold"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#172033]"
                        }`}
                      >
                        <span className="line-clamp-2 pr-2">{interest}</span>
                        <div
                          className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 border ${
                            isSelected ? "bg-[#2563EB] text-white border-[#2563EB] font-bold text-xs" : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isSelected ? "✓" : ""}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field 3: Keahlian Teknis */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#172033]">
                    Keahlian Teknis yang Anda Kuasai:
                  </label>
                  <span className="text-[11px] text-[#2563EB] font-bold">{selectedSkills.length} Aktif</span>
                </div>

                <div className="space-y-3">
                  {SKILL_CATEGORIES.map((cat) => (
                    <div key={cat.category} className="space-y-1.5">
                      <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">{cat.category}:</div>
                      <div className="flex flex-wrap gap-2">
                        {cat.skills.map((skill) => {
                          const isSelected = selectedSkills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => toggleSkill(skill)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border ${
                                isSelected
                                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                                  : "bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]/30"
                              }`}
                            >
                              <span>{isSelected ? "✓" : "+"}</span>
                              <span>{skill}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Custom Skill */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                    placeholder="Ketik keahlian spesifik lain lalu tekan Enter..."
                    className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 px-3.5 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomSkill}
                    className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] text-xs font-semibold transition-colors cursor-pointer hover:bg-[#EFF6FF]"
                  >
                    + Tambah
                  </button>
                </div>
              </div>

              {/* Field 4: Holland RIASEC */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#172033]">
                    Dimensi Karakter Kerja Holland RIASEC (Pilih Yang Dominan):
                  </label>
                  <span className="text-[11px] text-[#64748B]">{selectedTraits.length} Dimensi Terpilih</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PERSONALITY_TRAITS.map((trait) => {
                    const isSelected = selectedTraits.includes(trait.code);
                    return (
                      <button
                        key={trait.code}
                        type="button"
                        onClick={() => toggleTrait(trait.code)}
                        className={`text-left p-3.5 rounded-2xl border text-xs leading-relaxed transition-colors flex items-start justify-between cursor-pointer ${
                          isSelected
                            ? "bg-[#EFF6FF] border-[#2563EB]/40 text-[#172033] font-medium"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`inline-flex items-center justify-center h-6 w-6 rounded-md font-bold text-xs shrink-0 mt-0.5 ${
                              isSelected ? "bg-[#2563EB] text-white" : "bg-white text-[#2563EB] border border-[#E2E8F0]"
                            }`}
                          >
                            {trait.code}
                          </span>
                          <div>
                            <div className="font-bold text-[#172033]">{trait.name}</div>
                            <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{trait.desc}</div>
                          </div>
                        </div>
                        <div
                          className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 ml-2 mt-0.5 border ${
                            isSelected ? "bg-[#2563EB] text-white border-[#2563EB] font-bold text-xs" : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isSelected ? "✓" : ""}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field 5: Aspirasi Karier */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#172033]">
                  Aspirasi / Target Profesi Impian:
                </label>
                <input
                  type="text"
                  value={targetCareerWish}
                  onChange={(e) => setTargetCareerWish(e.target.value)}
                  placeholder="Contoh: Software Engineer, Data Scientist, UI/UX Designer, Cybersecurity..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 px-3.5 text-xs sm:text-sm text-[#172033] placeholder:text-[#94A3B8] font-medium focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-[#64748B]">
                  Data diproses secara deterministik menggunakan Taksonomi O*NET v31.0, KBJI 2026 &amp; Layanan AI.
                </span>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white px-7 py-3 text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Bot className="h-4 w-4" />
                  <span>{isUpdating ? "Menganalisis Kecocokan..." : "Jalankan Analisis Karier Presisi"}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW & PETA KARIER O*NET                       */}
        {/* ========================================================= */}
        {activeTab === "overview" && result && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
              <div>
                <span className="text-[11px] font-bold text-[#2563EB] uppercase tracking-wider">Hasil Analisis Terverifikasi</span>
                <h2 className="text-xl font-extrabold text-[#172033]">
                  Profil Karier: {result.userProfile.fullName}
                </h2>
                <p className="text-xs text-[#64748B]">
                  Status Kematangan: <strong className="text-[#D97706]">{result.careerJourney.title}</strong> (Skor: {result.careerJourney.readinessScore}/100)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopySummary}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#172033] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#0D9488]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Tersalin!" : "Salin Ringkasan"}</span>
                </button>
                <button
                  onClick={() => setActiveTab("assess")}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Target className="h-3.5 w-3.5" />
                  <span>Edit Parameter</span>
                </button>
              </div>
            </div>

            {/* Visual Interactive Career Roadmap */}
            <CareerExplorerGraph
              candidateName={result.userProfile.fullName}
              candidateLevel={result.careerJourney.level}
              candidateRole={result.userProfile.educationLevel}
              targetCareer={result.modules.map.primaryCareer.title}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-4">
              {/* Left 2/3 (col-span-8): Primary Career Card & Alternative Paths */}
              <div className="lg:col-span-8 space-y-6">
                {/* Primary Career Hero Card */}
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-7 space-y-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                        <Compass className="h-3.5 w-3.5 text-[#2563EB]" />
                        Rekomendasi Jalur Karier Utama
                      </span>
                      <span className="text-xs text-[#64748B] font-mono">Standar O*NET v31.0 · KBJI 2026</span>
                    </div>
                    <div className="flex items-center gap-2 bg-[#EFF6FF] border border-[#2563EB]/20 px-3.5 py-1.5 rounded-full">
                      <span className="text-lg font-extrabold text-[#172033]">{result.modules.map.primaryCareer.fitPercentage}%</span>
                      <span className="text-[10px] font-bold text-[#2563EB] uppercase">Kesesuaian</span>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
                      {result.modules.map.primaryCareer.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Kategori: {result.modules.map.primaryCareer.category} · Kode Holland RIASEC:{" "}
                      <span className="font-bold text-[#D97706]">{result.modules.map.primaryCareer.hollandCode}</span>
                    </p>
                  </div>

                  <p className="text-sm text-[#475569] leading-relaxed">
                    {result.modules.map.primaryCareer.description}
                  </p>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#334155] leading-relaxed">
                    <strong className="text-[#2563EB]">Analisis Keselarasan Profil: </strong>
                    {result.modules.map.primaryCareer.whyFit}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                      <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Estimasi Kompensasi Industri:</div>
                      <div className="text-sm sm:text-base font-bold text-[#172033] mt-0.5">
                        {result.modules.map.primaryCareer.salaryRange}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#CCFBF1]/40 border border-[#0D9488]/25">
                      <div className="text-[10px] font-bold text-[#0F766E] uppercase tracking-wider">Prospek Pasar Kerja:</div>
                      <div className="text-sm sm:text-base font-bold text-[#0D9488] mt-0.5 flex items-center gap-1.5">
                        <TrendingUp className="h-4 w-4" />
                        <span>Pertumbuhan Sangat Tinggi (+24% YoY)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alternative Careers Grid */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
                      Jalur Alternatif Terkait (Taksonomi O*NET)
                    </h3>
                    <span className="text-xs text-[#64748B]">Pilihan Profesi Sejenis</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.modules.map.alternativeCareers.map((alt) => (
                      <div
                        key={alt.id}
                        className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between space-y-2"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-[#64748B] uppercase">{alt.category}</span>
                            <span className="text-xs font-bold text-[#2563EB] bg-[#EFF6FF] border border-[#2563EB]/20 px-2.5 py-0.5 rounded-full">
                              {alt.fitPercentage}% Match
                            </span>
                          </div>
                          <div className="font-bold text-sm text-[#172033] mt-1.5">{alt.title}</div>
                          <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                            {alt.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 1/3 (col-span-4): Labor Market Insights & IDP Preview */}
              <div className="lg:col-span-4 space-y-6">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Wawasan Pasar Kerja Terkait
                    </span>
                    <span className="text-[10px] font-bold text-[#0F766E] bg-[#CCFBF1] border border-[#0D9488]/25 px-2.5 py-0.5 rounded-full">
                      Aktif
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="text-[11px] text-[#64748B]">Kebutuhan Sektoral Industri:</div>
                      <div className="font-bold text-[#172033] mt-0.5">
                        {result.modules.map.primaryCareer.category}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#64748B]">Modal Keahlian Terdeteksi:</div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {result.modules.prove.matchedSkills.slice(0, 4).map((sk) => (
                          <span key={sk} className="px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] font-semibold text-[11px] text-[#172033]">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FEF3C7]/60 border border-[#D97706]/25 text-[11px] text-[#172033] leading-relaxed">
                      Profil Anda telah memenuhi <strong className="text-[#B45309]">{result.modules.map.primaryCareer.fitPercentage}% prasyarat teknis</strong> untuk posisi ini.
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-[#2563EB]" />
                      <span className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                        Rencana Aksi IDP
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-[#2563EB] bg-[#EFF6FF] border border-[#2563EB]/20 px-2.5 py-0.5 rounded-full">
                      3 Fase
                    </span>
                  </div>

                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {result.modules.develop.planTitle}
                  </p>

                  <button
                    onClick={() => setActiveTab("idp")}
                    className="w-full text-center py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Buka Rencana Aksi Lengkap ➔
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: INDIVIDUAL DEVELOPMENT PLAN (IDP 3 FASE)           */}
        {/* ========================================================= */}
        {activeTab === "idp" && result && (
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                  <Target className="h-3.5 w-3.5 text-[#2563EB]" />
                  Modul 03 DEVELOP · Rencana Aksi Pengembangan Diri
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                  Individual Development Plan (IDP) 3 Fase
                </h2>
                <p className="text-xs text-[#64748B]">
                  Peta jalan aksi terstruktur untuk persiapan karier dan seleksi rekrutmen industri.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] text-xs font-semibold text-[#172033] transition-colors cursor-pointer"
                >
                  Cetak PDF IDP
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {result.modules.develop.idpRoadmap.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-[#2563EB] uppercase tracking-wider text-xs">
                        {item.phase}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#475569] text-[11px] font-semibold border border-[#E2E8F0]">
                        <Clock className="h-3 w-3" />
                        {item.period}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-[#172033] mb-3">
                      Fokus: {item.focus}
                    </div>

                    <ul className="space-y-2 text-xs text-[#475569]">
                      {item.tasks.map((task, tIdx) => (
                        <li key={tIdx} className="flex items-start gap-2">
                          <span className="text-[#2563EB] font-bold">•</span>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#2563EB]/20 text-xs space-y-2">
              <span className="font-bold text-[#172033] flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#2563EB]" />
                Rekomendasi Sertifikasi Kompetensi Terakreditasi:
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {result.modules.develop.recommendedCertifications.map((cert) => (
                  <span key={cert} className="px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] font-semibold text-[#172033] text-xs">
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: DIGITAL SKILL PASSPORT & BUKTI RIIL                */}
        {/* ========================================================= */}
        {activeTab === "passport" && result && (
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                  <FileCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                  Modul 04 PROVE · Digital Skill Passport
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                  Kompilasi Bukti Portofolio &amp; Keahlian Teruji
                </h2>
              </div>
              <span className="text-xs font-bold text-[#0F766E] bg-[#CCFBF1] px-3 py-1 rounded-full border border-[#0D9488]/25">
                {result.modules.prove.passportStatus.claimed} Keahlian Terklaim
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-[#CCFBF1]/30 border border-[#0D9488]/25 space-y-3">
                <div className="flex items-center gap-2 text-[#0F766E] font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                  <span>Keahlian Dikuasai (Matched Skills):</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.modules.prove.matchedSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#0D9488]/25 text-xs font-semibold text-[#0F766E]"
                    >
                      <span>✓</span>
                      <span>{sk}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#FEF3C7]/45 border border-[#D97706]/25 space-y-3">
                <div className="flex items-center gap-2 text-[#B45309] font-bold text-xs uppercase tracking-wider">
                  <AlertCircle className="h-4 w-4 text-[#D97706]" />
                  <span>Kesenjangan Keahlian (Skill Gap to Close):</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.modules.prove.gapSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D97706]/25 text-xs font-semibold text-[#B45309]"
                    >
                      <span>•</span>
                      <span>{sk}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors shadow-sm"
              >
                <FileCheck className="h-4 w-4" />
                <span>Buka Manajemen Portofolio Lengkap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: CURATED OPPORTUNITIES                              */}
        {/* ========================================================= */}
        {activeTab === "match" && result && (
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                  <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                  Modul 05 MATCH · Kurasi Peluang Industri
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                  Peluang Magang &amp; Karier Selaras
                </h2>
              </div>
              <Link
                href="/opportunities"
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1E40AF] hover:underline flex items-center gap-1"
              >
                <span>Lihat Semua Peluang</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {result.modules.match.curatedOpportunities.map((opp) => (
                <div
                  key={opp.id}
                  className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider">
                      {opp.type} · {opp.location}
                    </span>
                    <h3 className="font-bold text-sm text-[#172033] leading-snug">
                      {opp.title}
                    </h3>
                    <p className="text-xs text-[#64748B] font-medium">{opp.organization}</p>
                    <p className="text-xs text-[#475569] line-clamp-3">
                      {opp.description}
                    </p>
                  </div>

                  <a
                    href={opp.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#172033] hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 transition-colors"
                  >
                    <span>Lamar / Kunjungi Situs</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: AI CAREER MENTOR                                   */}
        {/* ========================================================= */}
        {activeTab === "mentor" && result && (
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                  <Bot className="h-3.5 w-3.5 text-[#2563EB]" />
                  AI &amp; Human Mentoring Ecosystem
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                  Pendampingan Karier AI &amp; Mentor Manusia
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-[#EFF6FF] border border-[#2563EB]/20 space-y-4">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-[#2563EB]" />
                  <h3 className="font-bold text-sm text-[#172033]">
                    {result.mentoring.aiMentor.role}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {result.mentoring.aiMentor.guidance}
                </p>
                <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#475569] italic">
                  {result.mentoring.aiMentor.reflectionPrompt}
                </div>
                <Link
                  href="/ai-mentor"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors shadow-sm"
                >
                  <span>Mulai Chat dengan AI Mentor</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#D97706]" />
                  <h3 className="font-bold text-sm text-[#172033]">
                    {result.mentoring.humanMentor.role}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {result.mentoring.humanMentor.inTheLoopNote}
                </p>
                <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#172033] font-semibold">
                  Tugas: {result.mentoring.humanMentor.actionableTask}
                </div>
                <Link
                  href="/mentoring"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#172033] text-xs font-semibold hover:bg-[#EFF6FF] transition-colors shadow-xs"
                >
                  <span>Buka Forum Diskusi Mentor</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
