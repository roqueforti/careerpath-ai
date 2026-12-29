import type { AdminUserRole } from "@/lib/admin/validators";

export interface AdminStatsSummary {
  totalUsers: number;
  totalStudents: number;
  totalMentors: number;
  totalInstitutions: number;
  totalOccupations: number;
  totalCompetencies: number;
  totalAssessments: number;
  totalOpportunities: number;
  totalIdps: number;
  totalEvidences: number;
  totalAiMessages: number;
}

export interface AdminExtendedStats {
  totalInstitutionAdmins: number;
  totalPlatformAdmins: number;
  verifiedUsers: number;
  unverifiedUsers: number;
  activeSessions: number;
  totalAttempts: number;
  evaluatedAttempts: number;
  activeOpportunities: number;
  inactiveOpportunities: number;
  pendingEvidences: number;
  validatedEvidences: number;
  totalAiConversations: number;
  activeAssignments: number;
  maturityDistribution: {
    EXPLORE: number;
    PLAN: number;
    DEVELOP: number;
    READY: number;
  };
  educationDistribution: Array<{ level: string; count: number }>;
}

export interface SystemStatusSnapshot {
  status: string;
  database: {
    ok: boolean;
    latencyMs: number;
    dialect: string;
    error?: string;
  };
  telemetry: {
    dialect: string;
    totalQueries: number;
    failedQueries: number;
    retriedQueries: number;
    avgLatencyMs: number;
    maxLatencyMs: number;
    lastErrorAt: string | null;
    lastErrorCode: string | null;
    pool: {
      totalCount: number;
      idleCount: number;
      waitingCount: number;
    } | null;
  };
  cache: {
    entryCount: number;
    inflightCount: number;
    hits: number;
    misses: number;
    staleHits: number;
    coalesced: number;
  };
  bulkheads: Array<{
    name: string;
    active: number;
    maxConcurrent: number;
    queued: number;
    maxQueue: number;
    completed: number;
    rejected: number;
    timedOut: number;
  }>;
  circuitBreakers: Array<{
    name: string;
    state: string;
    consecutiveFailures: number;
    totalTrips: number;
    retryAfterSeconds: number;
  }>;
  timestamp: string;
}

export interface AdminUserItem {
  id: string;
  fullName: string;
  emailMasked: string;
  role: AdminUserRole;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  educationLevel: string | null;
  careerMaturity: string | null;
  profileCompletion: number;
  onboardingCompleted: boolean;
  activeSessions: number;
  mentorCategory: string | null;
  mentorAvailability: string | null;
  mentorMaxMentees: number | null;
  institutions: Array<{
    institutionId: string;
    institutionName: string;
    institutionCode: string;
    memberRole: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface AdminInstitutionItem {
  id: string;
  name: string;
  type: string;
  code: string;
  address: string | null;
  createdAt: string;
  studentCount: number;
  mentorCount: number;
  adminCount: number;
  activeAssignments: number;
}

export interface AdminAssignmentItem {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorEmailMasked: string;
  menteeId: string;
  menteeName: string;
  menteeEmailMasked: string;
  institutionId: string | null;
  institutionName: string | null;
  institutionCode: string | null;
  status: string;
  assignedAt: string;
}

export interface AdminMembershipItem {
  id: string;
  userId: string;
  userName: string;
  userEmailMasked: string;
  platformRole: string;
  institutionId: string;
  institutionName: string;
  institutionCode: string;
  memberRole: string;
  studentIdNumber: string | null;
  joinedAt: string;
}

export interface AdminMentorOption {
  id: string;
  fullName: string;
  emailMasked: string;
  mentorCategory: string;
  headline: string;
  availabilityStatus: string;
  maxMentees: number;
  activeMentees: number;
}

export interface AdminStudentOption {
  id: string;
  fullName: string;
  emailMasked: string;
  educationLevel: string;
  careerMaturity: string;
}

export interface AdminOccupationCompetencyLink {
  competencyId: string;
  competencyName?: string;
  competencyCode?: string;
  expectedLevel: string;
  importance: string;
}

export interface AdminOccupationItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  hollandCode: string;
  educationPaths: string;
  explorationActivities: string;
  salaryRange: string | null;
  outlook: string;
  onetCode: string | null;
  kbjiCode: string | null;
  kbliCode: string | null;
  growthRate: string | null;
  industrySector: string | null;
  competencies: AdminOccupationCompetencyLink[];
}

export interface AdminCompetencyItem {
  id: string;
  name: string;
  code: string;
  category: string;
  description: string;
  standardRef: string | null;
  proficiencyLevel: string | null;
  occupationCount: number;
}

export interface AdminOpportunityItem {
  id: string;
  title: string;
  type: string;
  organization: string;
  location: string;
  workType: string;
  educationLevel: string;
  description: string;
  requirements: string[];
  deadline: string | null;
  url: string;
  isActive: boolean;
  savedCount: number;
  createdAt: string;
}

export interface AdminAuditLogItem {
  id: string;
  user_id: string | null;
  user_name?: string | null;
  user_email?: string | null;
  action: string;
  resource: string;
  resource_id?: string | null;
  details_json?: string | null;
  ip_address?: string | null;
  created_at: string;
}
