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
    default: "Kutub | Platform Bimbingan Karier Pelajar & Mahasiswa Indonesia",
    template: "%s | Kutub",
  },
  description:
    "Kutub adalah platform pengembangan karier edukatif berbasis Holland RIASEC, O*NET, KBJI, Individual Development Plan, Skill Passport, dan bimbingan mentor terintegrasi.",
  keywords: [
    "Kutub",
    "bimbingan karier",
    "pengembangan karier",
    "Holland RIASEC",
    "O*NET",
    "KBJI",
    "Individual Development Plan",
    "Skill Passport",
    "Kori Career Companion",
  ],
  openGraph: {
    title: "Kutub | Temukan Arah, Rancang Masa Depanmu",
    description:
      "Kenali potensi, eksplorasi karier O*NET & KBJI, susun rencana aksi IDP, dan buktikan kompetensi di Skill Passport.",
    type: "website",
    locale: "id_ID",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  try {
    await seedDatabase();
  } catch (err) {
    console.error("Database startup initialization check:", err);
  }

  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${ibmPlexMono.variable} h-full antialiased font-sans overflow-x-clip`}
    >
      <body className="min-h-full w-full max-w-full overflow-x-clip flex flex-col bg-[#F8FAFC] text-[#172033] font-sans">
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
