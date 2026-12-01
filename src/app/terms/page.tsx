import type { Metadata } from "next";
import { LegalDocumentClient } from "@/components/landing/LegalDocumentClient";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan platform CareerPath AI-Assisted Mentoring bagi siswa, mahasiswa, mentor, dan institusi pendidikan.",
};

const TERMS_SECTIONS = [
  {
    headingId: "Ruang Lingkup Layanan",
    headingEn: "Scope of Service",
    bodyId:
      "CareerPath AI-Assisted Mentoring menyediakan layanan bimbingan karier berbasis lima modul resmi (ASSESS, MAP, DEVELOP, PROVE, dan MATCH) bagi pelajar SMP/MTs, SMA/SMK/MA, mahasiswa, mahasiswa akhir, mentor, serta institusi pendidikan.",
    bodyEn:
      "CareerPath AI-Assisted Mentoring delivers career guidance through five official modules (ASSESS, MAP, DEVELOP, PROVE, and MATCH) for secondary school students, university students, mentors, and educational institutions.",
  },
  {
    headingId: "Akun Pengguna & Etika Penggunaan",
    headingEn: "User Accounts & Acceptable Use",
    bodyId:
      "Pengguna wajib memberikan informasi profil yang akurat, menjaga kerahasiaan kredensial akun, serta mengunggah atau menautkan bukti karya orisinal pada Digital Skill Passport tanpa memalsukan sertifikat atau pengalaman.",
    bodyEn:
      "Users must provide accurate profile information, safeguard account credentials, and submit authentic work artifacts in their Digital Skill Passport without fabricating certificates or experiences.",
  },
  {
    headingId: "Peran AI Career Mentor & Human-in-the-Loop",
    headingEn: "AI Career Mentor & Human Oversight",
    bodyId:
      "Rekomendasi AI bersifat asistif dan informasional untuk mendukung refleksi belajar serta perencanaan karier. Keputusan akademik, validasi kompetensi formal, dan bimbingan profesional tetap berada di bawah pertimbangan pengguna dan mentor manusia.",
    bodyEn:
      "AI recommendations are assistive and informational to support learning reflection and career planning. Formal academic choices, competency validation, and professional mentoring decisions remain under human mentor and user judgment.",
  },
  {
    headingId: "Standar Taksonomi & Pembaruan Ketentuan",
    headingEn: "Standards & Policy Updates",
    bodyId:
      "Referensi okupasi mengacu pada klasifikasi standar internasional O*NET dan klasifikasi baku jabatan nasional KBJI. Untuk pertanyaan institusional atau dukungan akun, hubungi kontak@careerpath.id.",
    bodyEn:
      "Occupation data aligns with standardized O*NET and national KBJI classifications. For institutional inquiries or account support, contact kontak@careerpath.id.",
  },
];

export default function TermsPage() {
  return (
    <LegalDocumentClient
      badgeId="Ketentuan Layanan Platform"
      badgeEn="Platform Terms of Service"
      titleId="Syarat dan Ketentuan CareerPath"
      titleEn="CareerPath Terms and Conditions"
      subtitleId="Pedoman penggunaan layanan CareerPath AI-Assisted Mentoring untuk seluruh pemangku kepentingan ekosistem pendidikan dan karier."
      subtitleEn="Usage guidelines governing CareerPath AI-Assisted Mentoring across all education and career stakeholders."
      sections={TERMS_SECTIONS}
    />
  );
}
