import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { seedDatabase } from "@/lib/db/seed";
import { Suspense } from "react";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CareerPath AI-Assisted Mentoring | Platform Bimbingan Karier Siswa & Mahasiswa",
    template: "%s | CareerPath AI-Assisted Mentoring",
  },
  description:
    "Platform bimbingan karier terpadu untuk siswa SMP/MTs, SMA/SMK/MA, mahasiswa, hingga lulusan akhir. Temukan potensi, petakan karier O*NET & KBJI, susun IDP, bangun Skill Passport, dan ikuti AI-Assisted Mentoring.",
  keywords: [
    "bimbingan karier",
    "career mentoring",
    "Holland RIASEC",
    "O*NET",
    "KBJI",
    "Individual Development Plan",
    "Skill Passport",
    "AI Career Mentor",
  ],
  openGraph: {
    title: "CareerPath AI-Assisted Mentoring",
    description:
      "Membantu siswa dan mahasiswa menemukan potensi, mengembangkan kompetensi, dan mempersiapkan masa depan karier secara terukur.",
    type: "website",
    locale: "id_ID",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Ensure database schema and seed data are ready
  try {
    await seedDatabase();
  } catch (err) {
    console.error("Database startup initialization check:", err);
  }

  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${ibmPlexMono.variable} h-full antialiased font-sans overflow-x-hidden`}>
      <body className="min-h-full w-full max-w-full overflow-x-hidden flex flex-col bg-[#F5F7FA] text-[#111827] font-sans">
        <Suspense fallback={null}>
          <LanguageProvider>
            <AppShell>
              {children}
              <Footer />
            </AppShell>
          </LanguageProvider>
        </Suspense>
      </body>
    </html>
  );
}
