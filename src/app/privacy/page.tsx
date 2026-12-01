import type { Metadata } from "next";
import { LegalDocumentClient } from "@/components/landing/LegalDocumentClient";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi, pengelolaan persetujuan pengguna, perlindungan data siswa, dan agregasi analitik institusi pada CareerPath AI-Assisted Mentoring.",
};

const PRIVACY_SECTIONS = [
  {
    headingId: "Data yang Dikumpulkan",
    headingEn: "Data We Collect",
    bodyId:
      "CareerPath mengumpulkan data profil akun (nama, alamat email, jenjang pendidikan), respons asesmen minat dan kompetensi, target karier, rencana pengembangan individu (IDP), serta bukti karya portofolio yang Anda unggah atau tautkan secara sadar.",
    bodyEn:
      "CareerPath collects account profile details (name, email address, educational level), interest and competency assessment responses, career targets, Individual Development Plans (IDP), and portfolio evidence you deliberately submit.",
  },
  {
    headingId: "Tujuan Pemrosesan & Integrasi AI",
    headingEn: "Processing Purpose & AI Context",
    bodyId:
      "Data asesmen, IDP, dan portofolio digunakan untuk menghitung kecocokan karier secara deterministik, mendukung refleksi kontekstual AI Career Mentor, dan memfasilitasi bimbingan terstruktur bersama guru BK, dosen, atau mentor Anda.",
    bodyEn:
      "Assessment, IDP, and portfolio records are used to compute deterministic career matches, power context-aware AI Career Mentor reflections, and support structured mentoring with your school counselors, lecturers, or mentors.",
  },
  {
    headingId: "Privasi Institusi & Kontrol Visibilitas",
    headingEn: "Institutional Privacy & Visibility Controls",
    bodyId:
      "Dasbor analitik sekolah dan perguruan tinggi menampilkan data secara agregat (distribusi tingkat kematangan karier L1–L4 dan kesenjangan kompetensi umum) tanpa membuka percakapan AI pribadi atau artefak privat peserta.",
    bodyEn:
      "School and university analytics dashboards display aggregate statistics (L1–L4 career maturity distribution and common skill gaps) without exposing private AI mentor conversations or non-public student artifacts.",
  },
  {
    headingId: "Keamanan & Hak Pengguna",
    headingEn: "Security & User Rights",
    bodyId:
      "Kata sandi di-hash menggunakan bcrypt, sesi dikelola melalui token terenkripsi pada cookie HttpOnly, dan setiap operasi penting dicatat pada audit log. Anda berhak memperbarui profil, mengatur visibilitas portofolio, atau meminta penghapusan akun melalui kontak@careerpath.id.",
    bodyEn:
      "Passwords are hashed with bcrypt, sessions use encrypted tokens in HttpOnly cookies, and key operations are recorded in audit logs. You can update your profile, control portfolio visibility, or request account deletion via kontak@careerpath.id.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentClient
      badgeId="Tata Kelola Data & Privasi"
      badgeEn="Data Governance & Privacy"
      titleId="Kebijakan Privasi CareerPath"
      titleEn="CareerPath Privacy Policy"
      subtitleId="Komitmen CareerPath AI-Assisted Mentoring dalam melindungi data pribadi pelajar, mahasiswa, mentor, dan institusi pendidikan."
      subtitleEn="CareerPath AI-Assisted Mentoring's commitment to safeguarding personal records for students, university learners, mentors, and educational institutions."
      sections={PRIVACY_SECTIONS}
    />
  );
}
