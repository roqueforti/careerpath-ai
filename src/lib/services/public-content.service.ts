import { getDb } from "@/lib/db/client";
import { cachedFetch } from "@/lib/cache/server-cache";

export interface PublicOccupationPreview {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  educationPaths: string | null;
  explorationActivities: string | null;
  onetCode: string | null;
  kbjiCode: string | null;
  salaryRange: string | null;
  outlook: string;
}

export interface PublicMentorPreview {
  id: string;
  name: string;
  headline: string;
  organization: string | null;
  category: string;
  yearsExperience: number;
  expertise: string;
}

export interface PublicOpportunityPreview {
  id: string;
  title: string;
  type: string;
  organization: string;
  location: string;
  workType: string;
}

export interface PublicPlatformStats {
  occupationsCount: number;
  competenciesCount: number;
  assessmentsCount: number;
  opportunitiesCount: number;
  mentorsCount: number;
}

export interface PublicLandingData {
  stats: PublicPlatformStats;
  featuredOccupations: PublicOccupationPreview[];
  featuredMentors: PublicMentorPreview[];
  featuredOpportunities: PublicOpportunityPreview[];
}

interface OccupationRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  education_paths: string | null;
  exploration_activities: string | null;
  onet_code: string | null;
  kbji_code: string | null;
  salary_range: string | null;
  outlook: string;
}

interface MentorRow {
  id: string;
  full_name: string;
  mentor_category: string;
  headline: string;
  organization: string | null;
  expertise: string;
  years_experience: number;
}

interface OpportunityRow {
  id: string;
  title: string;
  type: string;
  organization: string;
  location: string;
  work_type: string;
}

/**
 * Fetches live public catalog metrics, featured occupations, active mentors,
 * and active entry-level opportunities from the database for the public landing page.
 */
export async function getPublicLandingData(): Promise<PublicLandingData> {
  const fallbackStats: PublicPlatformStats = {
    occupationsCount: 10,
    competenciesCount: 15,
    assessmentsCount: 1,
    opportunitiesCount: 6,
    mentorsCount: 3,
  };

  try {
    return await cachedFetch(
      "landing:public-data",
      60_000,
      async (): Promise<PublicLandingData> => {
        const db = getDb();

        const [
          occCountRes,
          compCountRes,
          assessCountRes,
          oppCountRes,
          mentorCountRes,
          occListRes,
          mentorListRes,
          oppListRes,
        ] = await Promise.all([
          db.execute("SELECT COUNT(*) as count FROM occupations"),
          db.execute("SELECT COUNT(*) as count FROM competencies"),
          db.execute("SELECT COUNT(*) as count FROM assessments WHERE is_active = 1"),
          db.execute("SELECT COUNT(*) as count FROM opportunities WHERE is_active = 1"),
          db.execute("SELECT COUNT(*) as count FROM users WHERE role = 'MENTOR'"),
          db.execute(
            `SELECT id, slug, title, category, description, education_paths, exploration_activities, onet_code, kbji_code, salary_range, outlook
             FROM occupations
             ORDER BY CASE outlook WHEN 'VERY_HIGH' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'GROWING' THEN 3 ELSE 4 END, title ASC
             LIMIT 6`
          ),
          db.execute(
            `SELECT u.id, u.full_name, mp.mentor_category, mp.headline, mp.organization, mp.expertise, mp.years_experience
             FROM users u
             INNER JOIN mentor_profiles mp ON u.id = mp.id
             WHERE u.role = 'MENTOR'
             ORDER BY mp.years_experience DESC, u.full_name ASC
             LIMIT 3`
          ),
          db.execute(
            `SELECT id, title, type, organization, location, work_type
             FROM opportunities
             WHERE is_active = 1
               AND UPPER(organization) NOT LIKE '%PT PAL%'
             ORDER BY created_at DESC
             LIMIT 3`
          ),
        ]);

        const occupations = occListRes.rows as unknown as OccupationRow[];
        const mentors = mentorListRes.rows as unknown as MentorRow[];
        const opportunities = oppListRes.rows as unknown as OpportunityRow[];
        const todayIso = new Date().toISOString().slice(0, 10);
        const oppDeadlinesRes = await db.execute(
          "SELECT deadline FROM opportunities WHERE is_active = 1 AND UPPER(organization) NOT LIKE '%PT PAL%'"
        );
        const activeOpenOppCount = oppDeadlinesRes.rows.filter((row) => {
          const dl = row.deadline ? String(row.deadline).slice(0, 10) : "";
          return !dl || dl >= todayIso;
        }).length;

        return {
          stats: {
            occupationsCount: Number(occCountRes.rows[0]?.count ?? fallbackStats.occupationsCount),
            competenciesCount: Number(compCountRes.rows[0]?.count ?? fallbackStats.competenciesCount),
            assessmentsCount: Number(assessCountRes.rows[0]?.count ?? fallbackStats.assessmentsCount),
            opportunitiesCount: activeOpenOppCount > 0 ? activeOpenOppCount : Number(oppCountRes.rows[0]?.count ?? fallbackStats.opportunitiesCount),
            mentorsCount: Number(mentorCountRes.rows[0]?.count ?? fallbackStats.mentorsCount),
          },
          featuredOccupations: occupations.map((occ) => ({
            id: occ.id,
            slug: occ.slug,
            title: occ.title,
            category: occ.category,
            description: occ.description,
            educationPaths: occ.education_paths,
            explorationActivities: occ.exploration_activities,
            onetCode: occ.onet_code,
            kbjiCode: occ.kbji_code,
            salaryRange: occ.salary_range,
            outlook: occ.outlook,
          })),
          featuredMentors: mentors.map((m) => ({
            id: m.id,
            name: m.full_name,
            headline: m.headline,
            organization: m.organization,
            category: m.mentor_category,
            yearsExperience: Number(m.years_experience || 1),
            expertise: m.expertise,
          })),
          featuredOpportunities: opportunities.map((o) => ({
            id: o.id,
            title: o.title,
            type: o.type,
            organization: o.organization,
            location: o.location,
            workType: o.work_type,
          })),
        };
      },
      { staleTtlMs: 300_000 }
    );
  } catch (err) {
    console.error("getPublicLandingData error:", err);
    return {
      stats: fallbackStats,
      featuredOccupations: [],
      featuredMentors: [],
      featuredOpportunities: [],
    };
  }
}
