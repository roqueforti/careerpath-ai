import type { Metadata } from "next";
import { getPublicLandingData } from "@/lib/services/public-content.service";
import { getCurrentUser } from "@/lib/auth/session";
import { HeroAndAboutSection } from "@/components/landing/HeroAndAboutSection";
import { JourneyAndFeaturesSection } from "@/components/landing/JourneyAndFeaturesSection";
import { MentoringEcosystemCtaSection } from "@/components/landing/MentoringEcosystemCtaSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Beranda | Platform Bimbingan Karier Siswa & Mahasiswa",
  description:
    "Platform bimbingan karier terpadu untuk siswa SMP/MTs, SMA/SMK/MA, mahasiswa, dan mahasiswa akhir. Temukan potensi, petakan karier O*NET & KBJI, jalankan IDP, buktikan kompetensi lewat Skill Passport, dan ikuti AI-Assisted Mentoring.",
};

export default async function HomePage() {
  const [landingData, currentUser] = await Promise.all([
    getPublicLandingData(),
    getCurrentUser(),
  ]);
  const isAuthenticated = Boolean(currentUser);

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#24262D] font-sans selection:bg-[#0F7680] selection:text-white">
      <HeroAndAboutSection stats={landingData.stats} isAuthenticated={isAuthenticated} />
      <JourneyAndFeaturesSection
        featuredOccupations={landingData.featuredOccupations}
        isAuthenticated={isAuthenticated}
      />
      <MentoringEcosystemCtaSection isAuthenticated={isAuthenticated} />
    </div>
  );
}
