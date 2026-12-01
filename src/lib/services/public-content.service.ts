import { getDb } from "@/lib/db/client";

export interface PublicOccupationPreview {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  onetCode: string | null;
  kbjiCode: string | null;
  salaryRange: string | null;
  outlook: string;
}

export interface PublicPlatformStats {
  occupationsCount: number;
  competenciesCount: number;
  assessmentsCount: number;
  opportunitiesCount: number;
}

export interface PublicLandingData {
  stats: PublicPlatformStats;
  featuredOccupations: PublicOccupationPreview[];
}

interface OccupationRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  onet_code: string | null;
  kbji_code: string | null;
  salary_range: string | null;
  outlook: string;
}

/**
 * Fetches live public catalog metrics and featured occupations from the database
 * for the public landing experience, with resilient fallback defaults if tables are empty.
 */
export async function getPublicLandingData(): Promise<PublicLandingData> {
  const fallbackStats: PublicPlatformStats = {
    occupationsCount: 10,
    competenciesCount: 15,
    assessmentsCount: 1,
    opportunitiesCount: 6,
  };

  try {
    const db = getDb();

    const [occCountRes, compCountRes, assessCountRes, oppCountRes, occListRes] =
      await Promise.all([
        db.execute("SELECT COUNT(*) as count FROM occupations"),
        db.execute("SELECT COUNT(*) as count FROM competencies"),
        db.execute("SELECT COUNT(*) as count FROM assessments WHERE is_active = 1"),
        db.execute("SELECT COUNT(*) as count FROM opportunities WHERE is_active = 1"),
        db.execute(
          `SELECT id, slug, title, category, description, onet_code, kbji_code, salary_range, outlook
           FROM occupations
           ORDER BY CASE outlook WHEN 'VERY_HIGH' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'GROWING' THEN 3 ELSE 4 END, title ASC
           LIMIT 4`
        ),
      ]);

    const occupations = occListRes.rows as unknown as OccupationRow[];

    return {
      stats: {
        occupationsCount: Number(occCountRes.rows[0]?.count ?? fallbackStats.occupationsCount),
        competenciesCount: Number(compCountRes.rows[0]?.count ?? fallbackStats.competenciesCount),
        assessmentsCount: Number(assessCountRes.rows[0]?.count ?? fallbackStats.assessmentsCount),
        opportunitiesCount: Number(oppCountRes.rows[0]?.count ?? fallbackStats.opportunitiesCount),
      },
      featuredOccupations: occupations.map((occ) => ({
        id: occ.id,
        slug: occ.slug,
        title: occ.title,
        category: occ.category,
        description: occ.description,
        onetCode: occ.onet_code,
        kbjiCode: occ.kbji_code,
        salaryRange: occ.salary_range,
        outlook: occ.outlook,
      })),
    };
  } catch (err) {
    console.error("getPublicLandingData error:", err);
    return {
      stats: fallbackStats,
      featuredOccupations: [],
    };
  }
}
