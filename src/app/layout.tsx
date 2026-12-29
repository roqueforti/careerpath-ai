import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import { connection } from "next/server";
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
    default: "Kutub | Platform Bimbingan Karier Terstruktur Siswa & Mahasiswa",
    template: "%s | Kutub",
  },
  description:
    "Kutub adalah platform bimbingan karier berbasis O*NET, KBJI, Holland RIASEC, Individual Development Plan, Skill Passport, dan bimbingan mentor terintegrasi.",
  keywords: [
    "Kutub",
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
    title: "Kutub | Navigasi Karier Berbasis Bukti",
    description:
      "Petakan minat, tutup kesenjangan keahlian, verifikasi portofolio, dan capai kesiapan karier terukur di Kutub.",
    type: "website",
    locale: "id_ID",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Opt RootLayout into dynamic SSR per request so Next.js attaches the CSP nonce from proxy.ts
  await connection();

  try {
    await seedDatabase();
  } catch (err) {
    // Degrade gracefully rather than failing public SSR if DB pool is briefly saturated
    console.error("Database startup initialization check:", err);
  }

  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${ibmPlexMono.variable} h-full antialiased font-sans overflow-x-clip`}>
      <body className="min-h-full w-full max-w-full overflow-x-clip flex flex-col bg-[#09111F] text-white font-sans">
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
