import type { Metadata } from "next";
import { getPublicLandingData } from "@/lib/services/public-content.service";
import { getCurrentUser } from "@/lib/auth/session";
import { OnePageScrollStage } from "@/components/landing/OnePageScrollStage";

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
    <div className="min-h-screen bg-[#09111F] text-white font-sans selection:bg-[#0640E5] selection:text-white">
      <OnePageScrollStage
        stats={landingData.stats}
        featuredOccupations={landingData.featuredOccupations}
        featuredMentors={landingData.featuredMentors}
        featuredOpportunities={landingData.featuredOpportunities}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
