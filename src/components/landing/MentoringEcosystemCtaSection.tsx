"use client";

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { guardProtectedHref } from "@/lib/auth/gate-href";
import {
  ClosingElevationMotif,
  InstitutionArchitecturalMotif,
  MentoringWaveMotif,
} from "@/components/landing/CareerMotifs";

export function MentoringEcosystemCtaSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const { t } = useLanguage();

  const stakeholders = [
    {
      role: t("Siswa dan Mahasiswa", "Students and Undergraduates"),
      desc: t(
        "Menyelesaikan asesmen minat, membandingkan okupasi O*NET, menjalankan rencana IDP, dan menyusun Skill Passport.",
        "Complete interest assessments, compare O*NET occupations, track IDP milestones, and build Skill Passports."
      ),
      href: "/register",
      linkText: t("Buat akun belajar", "Create student account"),
    },
    {
      role: t("Guru BK dan Dosen Pembimbing", "Counselors and Faculty Advisors"),
      desc: t(
        "Meninjau catatan bimbingan, memberi umpan balik asinkron pada dokumen dan video, serta memantau progres mahasiswa binaan.",
        "Review advising records, leave asynchronous feedback on documents and videos, and monitor mentee readiness."
      ),
      href: "/mentoring",
      linkText: t("Buka portal mentor", "Open mentor portal"),
    },
    {
      role: t("Alumni dan Praktisi Industri", "Alumni and Industry Mentors"),
      desc: t(
        "Membagikan tinjauan standar lapangan dan memverifikasi bukti proyek nyata di dalam Skill Passport peserta.",
        "Provide field reviews and verify submitted project artifacts inside learner Skill Passports."
      ),
      href: "/mentoring",
      linkText: t("Dampingi talenta", "Review mentee artifacts"),
    },
    {
      role: t("Pusat Karier Sekolah dan Kampus", "School and University Career Centers"),
      desc: t(
        "Memantau sebaran kematangan karier L1 sampai L4 lintas angkatan beserta kesenjangan keterampilan utama secara agregat.",
        "Monitor cross-cohort L1 to L4 career maturity distribution and aggregated skill gaps across cohorts."
      ),
      href: "/institution",
      linkText: t("Portal analitik institusi", "Institution analytics"),
    },
  ];

  return (
    <>
      <section id="mentoring" className="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-[#E5E8EF] scroll-mt-16">
        <MentoringWaveMotif />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight">
                  {t(
                    "Refleksi AI yang terikat konteks profil, dilanjutkan verifikasi mentor manusia",
                    "Profile-grounded AI guidance verified by human advisors"
                  )}
                </h2>
                <p className="text-sm text-[#4B5565] leading-relaxed">
                  {t(
                    "AI Career Mentor hanya membaca rekaman yang Anda miliki dan tidak mengarang pencapaian palsu. Pengesahan akhir bukti kompetensi tetap berada di tangan guru BK, dosen, atau praktisi.",
                    "AI Career Mentor reads strictly from your authorized profile records without fabricating achievements, while final artifact validation remains with authorized human advisors."
                  )}
                </p>
              </div>

              <div className="divide-y divide-[#E5E8EF] border-y border-[#E5E8EF] text-sm">
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-4">
                  <span className="font-semibold text-[#111827]">
                    {t("Konteks privat", "Private profile context")}
                  </span>
                  <span className="text-[#4B5565]">
                    {t(
                      "Mengambil skor RIASEC, target karier, status IDP, dan isi portofolio sesuai hak akses pemilik akun.",
                      "Retrieves your RIASEC scores, target career, IDP state, and portfolio under owner authorization."
                    )}
                  </span>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-4">
                  <span className="font-semibold text-[#111827]">
                    {t("Latihan & ulasan CV", "Interview & CV feedback")}
                  </span>
                  <span className="text-[#4B5565]">
                    {t(
                      "Simulasi wawancara terstruktur dan evaluasi CV yang ditautkan ke celah keahlian di modul Develop.",
                      "Structured interview practice and CV critique tied directly to skill gaps in Develop."
                    )}
                  </span>
                </div>
                <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-4">
                  <span className="font-semibold text-[#111827]">
                    {t("Bimbingan asinkron", "Asynchronous advising")}
                  </span>
                  <span className="text-[#4B5565]">
                    {t(
                      "Tanya jawab pesan, utas diskusi, pemberian tugas bertenggat, dan persetujuan bukti karya.",
                      "Direct discussion threads, milestone tasks with deadlines, and artifact verification."
                    )}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={guardProtectedHref("/ai-mentor", isAuthenticated)}
                  className="h-10 inline-flex items-center gap-2 rounded-[8px] bg-[#115E3F] hover:bg-[#0D4A31] px-4 text-xs font-semibold text-white"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                  <span>{t("Buka AI Career Mentor", "Open AI Career Mentor")}</span>
                </Link>
                <Link
                  href={guardProtectedHref("/mentoring", isAuthenticated)}
                  className="h-10 inline-flex items-center gap-2 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F5F7FA] px-4 text-xs font-semibold text-[#111827]"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#5B6472]" strokeWidth={1.5} aria-hidden="true" />}
                  <span>{t("Portal Human Mentoring", "Human Mentoring Portal")}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl bg-[#F5F7FA] border border-[#E5E8EF] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#111827]">
                    {t("Jejak handoff AI ke pembimbing", "AI-to-advisor handoff record")}
                  </span>
                  <span className="rounded-[6px] bg-[#FEF3C7] border border-[#F59E0B]/40 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                    RBAC Guarded
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="rounded-[10px] bg-white border border-[#E5E8EF] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#111827]">
                        {t("01 Ringkasan AI berbasis konteks", "01 Context-grounded AI reflection")}
                      </span>
                      <span className="font-mono text-[11px] text-[#5B6472]">RIASEC + O*NET</span>
                    </div>
                    <p className="text-xs text-[#4B5565] leading-relaxed">
                      {t(
                        "\"Berdasarkan profil Investigative dan target Data Engineer, selesaikan modul dasar SQL Query dan unggah repositori proyek ke Skill Passport.\"",
                        "\"Based on your Investigative profile and Data Engineer target, complete the SQL Query milestone and attach the project repository to your Skill Passport.\""
                      )}
                    </p>
                  </div>

                  <div className="rounded-[10px] bg-white border border-[#E5E8EF] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0E4D34]">
                        {t("02 Tinjauan & persetujuan pembimbing", "02 Authorized advisor sign-off")}
                      </span>
                      <span className="font-mono text-[11px] text-[#0E4D34]">
                        {t("Terverifikasi", "Approved")}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B5565] leading-relaxed">
                      {t(
                        "Pembimbing memeriksa dokumen bukti proyek dan mengesahkan poin kompetensi untuk pemeringkatan di modul Match.",
                        "Advisors inspect uploaded evidence files and approve competency credits used for opportunity ranking in Match."
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ecosystem" className="bg-[#F5F7FA] py-14 sm:py-20 scroll-mt-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="relative overflow-hidden rounded-xl bg-[#ECF5F0] border border-[#A7F3D0] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <InstitutionArchitecturalMotif />
            <div className="relative z-10 max-w-2xl space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight">
                {t(
                  "Portal Analitik untuk Sekolah, Madrasah & Perguruan Tinggi",
                  "Analytics Portal for Schools & University Career Centers"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {t(
                  "Pantau distribusi kematangan L1-L4 lintas angkatan, progres IDP, serta penugasan pembimbing BK dan dosen dalam satu tempat.",
                  "Track cross-cohort L1-L4 readiness, IDP progress, and counselor or faculty assignments in one portal."
                )}
              </p>
            </div>
            <Link
              href={guardProtectedHref("/institution", isAuthenticated)}
              className="relative z-10 shrink-0 h-10 inline-flex items-center justify-center gap-2 rounded-[8px] bg-white hover:bg-[#FEF3C7] border border-[#115E3F]/30 px-4 text-xs font-semibold text-[#0E4D34]"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#C2410C]" strokeWidth={1.5} aria-hidden="true" />}
              <span>{t("Buka portal institusi", "Open institution portal")}</span>
            </Link>
          </div>
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#111827] tracking-tight">
              {t("Peran pengguna dalam ekosistem", "User roles across the ecosystem")}
            </h2>
            <div className="rounded-xl border border-[#E5E8EF] bg-white divide-y divide-[#E5E8EF]">
              {stakeholders.map((item) => {
                const target =
                  item.href === "/register"
                    ? isAuthenticated
                      ? "/dashboard"
                      : "/register"
                    : guardProtectedHref(item.href, isAuthenticated);
                return (
                  <div
                    key={item.role}
                    className="p-4 sm:px-6 grid grid-cols-1 md:grid-cols-[240px_1fr_auto] gap-2 md:gap-6 items-start md:items-center"
                  >
                    <div className="text-sm font-semibold text-[#111827]">{item.role}</div>
                    <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">{item.desc}</p>
                    <Link
                      href={target}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#115E3F] hover:underline whitespace-nowrap pt-1 md:pt-0"
                    >
                      {!isAuthenticated && item.href !== "/register" && (
                        <Lock className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      )}
                      <span>
                        {item.href === "/register" && isAuthenticated
                          ? t("Buka dashboard", "Open dashboard")
                          : item.linkText}
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-[#0B462E] p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <ClosingElevationMotif />
            <div className="relative z-10 max-w-2xl space-y-2">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                {t("Mulai susun portofolio karier terukur hari ini", "Start building a verifiable career dossier today")}
              </h2>
              <p className="text-xs sm:text-sm text-[#D1FAE5] leading-relaxed">
                {t(
                  "Buat akun untuk menyelesaikan asesmen RIASEC, menelusuri katalog O*NET dan KBJI, menyusun IDP, dan mengunggah bukti karya.",
                  "Create an account to complete RIASEC assessments, explore O*NET and KBJI pathways, plan an IDP, and verify portfolio evidence."
                )}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-4 shrink-0">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="h-10 px-5 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center shadow-xs"
                >
                  {t("Lanjut ke dashboard", "Go to dashboard")}
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="h-10 px-5 rounded-[8px] bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center shadow-xs"
                  >
                    {t("Daftar gratis", "Register free")}
                  </Link>
                  <Link
                    href="/login"
                    className="text-xs font-semibold text-[#FEF3C7] hover:text-white py-2"
                  >
                    {t("Masuk akun", "Sign in")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
