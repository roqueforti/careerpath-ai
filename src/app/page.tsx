import type { Metadata } from "next";
import { getPublicLandingData } from "@/lib/services/public-content.service";
import { getCurrentUser } from "@/lib/auth/session";
import { OnePageScrollStage } from "@/components/landing/OnePageScrollStage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "KUTUB | Platform Pengembangan Karier Pelajar Indonesia",
  description:
    "Platform pengembangan karier edukatif untuk pelajar dan mahasiswa Indonesia: asesmen minat RIASEC, pemetaan okupasi O*NET & KBJI, rencana aksi IDP, Skill Passport, dan ekosistem mentor.",
};

export default async function HomePage() {
  const [landingData, currentUser] = await Promise.all([
    getPublicLandingData(),
    getCurrentUser(),
  ]);
  const isAuthenticated = Boolean(currentUser);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] font-sans selection:bg-[#2563EB] selection:text-white">
      <OnePageScrollStage
        stats={landingData.stats}
        featuredOccupations={landingData.featuredOccupations}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}