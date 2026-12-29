import { getDb } from "./client";

const globalForSchema = globalThis as unknown as {
  __kutubSchemaInit?: boolean;
  __kutubSchemaPromise?: Promise<void> | null;
};

export async function initializeSchema(): Promise<void> {
  if (globalForSchema.__kutubSchemaInit) return;
  if (globalForSchema.__kutubSchemaPromise) return globalForSchema.__kutubSchemaPromise;

  globalForSchema.__kutubSchemaPromise = (async () => {
    const db = getDb();

    const statements = [
      // USERS & PROFILES
      `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('STUDENT', 'MENTOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')),
      avatar_url TEXT,
      email_verified INTEGER NOT NULL DEFAULT 0,
      email_verified_at TEXT,
      token_version INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      education_level TEXT NOT NULL CHECK (education_level IN ('SMP', 'SMA', 'SMK', 'MA', 'MAHASISWA', 'MAHASISWA_AKHIR', 'UMUM')),
      career_stage TEXT NOT NULL DEFAULT 'EXPLORE' CHECK (career_stage IN ('EXPLORE', 'PLAN', 'DEVELOP', 'TRANSITION')),
      career_maturity TEXT NOT NULL DEFAULT 'EXPLORE' CHECK (career_maturity IN ('EXPLORE', 'PLAN', 'DEVELOP', 'READY')),
      career_maturity_score INTEGER DEFAULT 0,
      target_career_id TEXT,
      bio TEXT,
      phone TEXT,
      location TEXT,
      school_name TEXT,
      study_program TEXT,
      graduation_year INTEGER,
      interests TEXT DEFAULT '',
      preferred_fields TEXT DEFAULT '',
      initial_career_interests TEXT DEFAULT '',
      study_goal TEXT,
      career_aspiration TEXT,
      short_term_goal TEXT,
      long_term_goal TEXT,
      existing_skills TEXT DEFAULT '',
      projects_summary TEXT,
      experience_summary TEXT,
      certifications_summary TEXT,
      is_public INTEGER DEFAULT 0,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      onboarding_step INTEGER NOT NULL DEFAULT 1,
      profile_completion INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS career_stage_rules (
      id TEXT PRIMARY KEY,
      education_level TEXT UNIQUE NOT NULL,
      default_stage TEXT NOT NULL CHECK (default_stage IN ('EXPLORE', 'PLAN', 'DEVELOP', 'TRANSITION')),
      description TEXT,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_version INTEGER NOT NULL DEFAULT 0,
      user_agent TEXT,
      ip_address TEXT,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS auth_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_type TEXT NOT NULL CHECK (token_type IN ('EMAIL_VERIFICATION', 'PASSWORD_RESET')),
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS auth_rate_limits (
      key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_started_at TEXT NOT NULL,
      blocked_until TEXT
    );`,

      // INSTITUTIONS
      `CREATE TABLE IF NOT EXISTS institutions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('SEKOLAH', 'UNIVERSITAS', 'LEMBAGA_PELATIHAN')),
      code TEXT UNIQUE NOT NULL,
      address TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS institution_memberships (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      institution_id TEXT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
      member_role TEXT NOT NULL CHECK (member_role IN ('STUDENT', 'MENTOR', 'ADMIN')),
      student_id_number TEXT,
      joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, institution_id)
    );`,

      `CREATE TABLE IF NOT EXISTS mentor_assignments (
      id TEXT PRIMARY KEY,
      mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mentee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      institution_id TEXT REFERENCES institutions(id) ON DELETE SET NULL,
      status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'REVOKED')),
      assigned_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(mentor_id, mentee_id)
    );`,

      `CREATE TABLE IF NOT EXISTS mentor_profiles (
      id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      mentor_category TEXT NOT NULL DEFAULT 'PRAKTISI_INDUSTRI' CHECK (mentor_category IN ('GURU_BK', 'DOSEN', 'ALUMNI', 'PRAKTISI_INDUSTRI', 'KONSELOR')),
      headline TEXT NOT NULL,
      organization TEXT,
      expertise TEXT NOT NULL,
      years_experience INTEGER NOT NULL DEFAULT 1,
      availability_status TEXT NOT NULL DEFAULT 'OPEN' CHECK (availability_status IN ('OPEN', 'LIMITED', 'CLOSED')),
      max_mentees INTEGER NOT NULL DEFAULT 10,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS mentoring_requests (
      id TEXT PRIMARY KEY,
      mentee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      preferred_mode TEXT NOT NULL DEFAULT 'ASYNC_CHAT' CHECK (preferred_mode IN ('ASYNC_CHAT', 'DOCUMENT_FEEDBACK', 'VIDEO_FEEDBACK', 'DISCUSSION')),
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN')),
      mentor_response TEXT,
      responded_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS user_consents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      consent_type TEXT NOT NULL,
      is_granted INTEGER NOT NULL DEFAULT 1,
      granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      preferred_language TEXT NOT NULL DEFAULT 'id' CHECK (preferred_language IN ('id', 'en')),
      dashboard_compact INTEGER NOT NULL DEFAULT 0,
      ai_context_enabled INTEGER NOT NULL DEFAULT 1,
      mentor_access_enabled INTEGER NOT NULL DEFAULT 1,
      notify_assessment INTEGER NOT NULL DEFAULT 1,
      notify_idp_deadline INTEGER NOT NULL DEFAULT 1,
      notify_mentor_feedback INTEGER NOT NULL DEFAULT 1,
      notify_evidence INTEGER NOT NULL DEFAULT 1,
      notify_opportunity INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      // ASSESSMENTS
      `CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      assessment_type TEXT NOT NULL CHECK (assessment_type IN ('INTEREST_RIASEC', 'COMPETENCY_GENERAL', 'WORK_VALUES')),
      instruction TEXT NOT NULL,
      min_education_level TEXT DEFAULT 'SMP',
      version INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS assessment_questions (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      question_type TEXT NOT NULL CHECK (question_type IN ('LIKERT_5', 'SINGLE_CHOICE', 'MULTIPLE_CHOICE')),
      dimension TEXT NOT NULL,
      order_num INTEGER NOT NULL,
      options_json TEXT NOT NULL
    );`,

      `CREATE TABLE IF NOT EXISTS assessment_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      version INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'SUBMITTED', 'EVALUATED')),
      started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      completed_at TEXT
    );`,

      `CREATE TABLE IF NOT EXISTS assessment_answers (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
      selected_value TEXT NOT NULL,
      score_value INTEGER NOT NULL,
      UNIQUE(attempt_id, question_id)
    );`,

      `CREATE TABLE IF NOT EXISTS assessment_results (
      id TEXT PRIMARY KEY,
      attempt_id TEXT UNIQUE NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      summary TEXT NOT NULL,
      primary_dimension TEXT NOT NULL,
      secondary_dimension TEXT,
      dimensions_json TEXT NOT NULL,
      interpretation TEXT NOT NULL,
      next_steps TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      // OCCUPATIONS & COMPETENCIES
      `CREATE TABLE IF NOT EXISTS occupations (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      holland_code TEXT NOT NULL,
      education_paths TEXT NOT NULL,
      exploration_activities TEXT NOT NULL,
      salary_range TEXT,
      outlook TEXT NOT NULL CHECK (outlook IN ('VERY_HIGH', 'HIGH', 'MODERATE', 'GROWING')),
      onet_code TEXT,
      kbji_code TEXT,
      kbli_code TEXT,
      growth_rate TEXT,
      industry_sector TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS competencies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('TECHNICAL', 'SOFT_SKILL', 'METHODOLOGY')),
      description TEXT NOT NULL,
      standard_ref TEXT,
      proficiency_level TEXT
    );`,

      `CREATE TABLE IF NOT EXISTS occupation_competencies (
      id TEXT PRIMARY KEY,
      occupation_id TEXT NOT NULL REFERENCES occupations(id) ON DELETE CASCADE,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      expected_level TEXT NOT NULL CHECK (expected_level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED')),
      importance TEXT NOT NULL CHECK (importance IN ('CRITICAL', 'IMPORTANT', 'NICE_TO_HAVE')),
      UNIQUE(occupation_id, competency_id)
    );`,

      `CREATE TABLE IF NOT EXISTS career_recommendations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      occupation_id TEXT NOT NULL REFERENCES occupations(id) ON DELETE CASCADE,
      match_score INTEGER NOT NULL,
      match_factors_json TEXT NOT NULL,
      calculated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, occupation_id)
    );`,

      `CREATE TABLE IF NOT EXISTS saved_careers (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      occupation_id TEXT NOT NULL REFERENCES occupations(id) ON DELETE CASCADE,
      saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, occupation_id)
    );`,

      // DEVELOPMENT PLANS (IDP)
      `CREATE TABLE IF NOT EXISTS development_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_career_id TEXT NOT NULL REFERENCES occupations(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      rationale TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),
      progress_percentage INTEGER NOT NULL DEFAULT 0,
      target_end_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS development_activities (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL REFERENCES development_plans(id) ON DELETE CASCADE,
      competency_id TEXT REFERENCES competencies(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT NOT NULL CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
      target_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
      success_indicators TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS activity_progress_logs (
      id TEXT PRIMARY KEY,
      activity_id TEXT NOT NULL REFERENCES development_activities(id) ON DELETE CASCADE,
      status_before TEXT NOT NULL,
      status_after TEXT NOT NULL,
      notes TEXT,
      logged_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS idp_milestones (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL REFERENCES development_plans(id) ON DELETE CASCADE,
      activity_id TEXT REFERENCES development_activities(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      due_date TEXT NOT NULL,
      is_completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS learning_resources (
      id TEXT PRIMARY KEY,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      resource_type TEXT NOT NULL CHECK (resource_type IN ('COURSE', 'ARTICLE', 'PROJECT_LAB', 'CERTIFICATION', 'VIDEO')),
      provider TEXT NOT NULL,
      url TEXT NOT NULL,
      estimated_hours INTEGER NOT NULL DEFAULT 4,
      difficulty_level TEXT NOT NULL CHECK (difficulty_level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED')),
      description TEXT NOT NULL
    );`,

      // PORTFOLIOS & EVIDENCE
      `CREATE TABLE IF NOT EXISTS portfolios (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      summary TEXT,
      is_public INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS portfolio_items (
      id TEXT PRIMARY KEY,
      portfolio_id TEXT NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('PROJECT', 'CERTIFICATE', 'EXPERIENCE', 'ORGANIZATION', 'WRITING')),
      role TEXT,
      project_url TEXT,
      start_date TEXT,
      end_date TEXT,
      tools_used TEXT DEFAULT '',
      is_public INTEGER DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS evidence_files (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      portfolio_item_id TEXT REFERENCES portfolio_items(id) ON DELETE CASCADE,
      activity_id TEXT REFERENCES development_activities(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      file_url TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      validation_status TEXT DEFAULT 'UNREVIEWED' CHECK (validation_status IN ('UNREVIEWED', 'IN_REVIEW', 'VALIDATED', 'REJECTED')),
      reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at TEXT,
      review_feedback TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS competency_evidence (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      evidence_file_id TEXT REFERENCES evidence_files(id) ON DELETE CASCADE,
      tier TEXT NOT NULL CHECK (tier IN ('CLAIMED', 'EVIDENCE_BACKED', 'MENTOR_VALIDATED')),
      validated_at TEXT,
      UNIQUE(user_id, competency_id, evidence_file_id)
    );`,

      // OPPORTUNITIES
      `CREATE TABLE IF NOT EXISTS opportunities (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('INTERNSHIP', 'SCHOLARSHIP', 'TRAINING', 'JOB')),
      organization TEXT NOT NULL,
      location TEXT NOT NULL,
      work_type TEXT NOT NULL CHECK (work_type IN ('REMOTE', 'HYBRID', 'ON_SITE')),
      education_level TEXT NOT NULL CHECK (education_level IN ('SMP', 'SMA_SMK', 'MAHASISWA', 'SEMUA')),
      description TEXT NOT NULL,
      requirements_json TEXT NOT NULL,
      deadline TEXT,
      url TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      verified_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS opportunity_competencies (
      id TEXT PRIMARY KEY,
      opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      is_mandatory INTEGER DEFAULT 1,
      UNIQUE(opportunity_id, competency_id)
    );`,

      `CREATE TABLE IF NOT EXISTS saved_opportunities (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
      saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, opportunity_id)
    );`,

      // AI & MENTORING
      `CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      context_topic TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
      sender_role TEXT NOT NULL CHECK (sender_role IN ('USER', 'ASSISTANT', 'SYSTEM')),
      content TEXT NOT NULL,
      structured_output_json TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS mentoring_tasks (
      id TEXT PRIMARY KEY,
      mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mentee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SUBMITTED', 'COMPLETED', 'REJECTED')),
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS mentoring_discussions (
      id TEXT PRIMARY KEY,
      mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mentee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL CHECK (target_type IN ('IDP', 'PORTFOLIO_ITEM', 'EVIDENCE', 'GENERAL')),
      target_id TEXT,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS mentoring_comments (
      id TEXT PRIMARY KEY,
      discussion_id TEXT NOT NULL REFERENCES mentoring_discussions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS mentor_feedback (
      id TEXT PRIMARY KEY,
      mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mentee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL CHECK (target_type IN ('IDP', 'PORTFOLIO', 'EVIDENCE')),
      target_id TEXT NOT NULL,
      feedback_text TEXT NOT NULL,
      rating INTEGER CHECK (rating BETWEEN 1 AND 5),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      // NOTIFICATIONS & AUDIT LOGS
      `CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('FEEDBACK_RECEIVED', 'TASK_ASSIGNED', 'EVIDENCE_VALIDATED', 'DEADLINE_APPROACHING', 'SYSTEM')),
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link_url TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      resource TEXT NOT NULL,
      resource_id TEXT,
      details_json TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      `CREATE TABLE IF NOT EXISTS evidence_blobs (
      storage_key TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      content_base64 TEXT NOT NULL,
      sha256_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,

      // SCALE INDEXES FOR 1,000+ CONCURRENT USERS
      `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);`,
      `CREATE INDEX IF NOT EXISTS idx_auth_sessions_lookup ON auth_sessions(user_id, revoked_at, expires_at);`,
      `CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_window ON auth_rate_limits(blocked_until, window_started_at);`,
      `CREATE INDEX IF NOT EXISTS idx_assessment_attempts_user ON assessment_attempts(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_assessment_results_user ON assessment_results(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_career_recs_user ON career_recommendations(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_dev_plans_user ON development_plans(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_dev_activities_plan ON development_activities(plan_id);`,
      `CREATE INDEX IF NOT EXISTS idx_portfolio_items_user ON portfolio_items(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_evidence_files_user_status ON evidence_files(user_id, validation_status);`,
      `CREATE INDEX IF NOT EXISTS idx_competency_evidence_user ON competency_evidence(user_id, competency_id);`,
      `CREATE INDEX IF NOT EXISTS idx_mentoring_requests_mentor ON mentoring_requests(mentor_id, status);`,
      `CREATE INDEX IF NOT EXISTS idx_mentoring_requests_mentee ON mentoring_requests(mentee_id, status);`,
      `CREATE INDEX IF NOT EXISTS idx_mentoring_tasks_mentee ON mentoring_tasks(mentee_id, status);`,
      `CREATE INDEX IF NOT EXISTS idx_mentoring_tasks_mentor ON mentoring_tasks(mentor_id, status);`,
      `CREATE INDEX IF NOT EXISTS idx_opportunities_active ON opportunities(is_active, deadline);`,
      `CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);`,
      `CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON ai_messages(conversation_id);`,
      `CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);`,
      `CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id, created_at);`,
      `CREATE INDEX IF NOT EXISTS idx_evidence_blobs_user ON evidence_blobs(user_id);`,
    ];

    for (const sql of statements) {
      await db.execute(sql);
    }

    // Non-destructive column additions for existing installations
    const columnMigrations = [
      `ALTER TABLE occupations ADD COLUMN IF NOT EXISTS onet_code TEXT;`,
      `ALTER TABLE occupations ADD COLUMN IF NOT EXISTS kbji_code TEXT;`,
      `ALTER TABLE occupations ADD COLUMN IF NOT EXISTS kbli_code TEXT;`,
      `ALTER TABLE occupations ADD COLUMN IF NOT EXISTS growth_rate TEXT;`,
      `ALTER TABLE occupations ADD COLUMN IF NOT EXISTS industry_sector TEXT;`,
      `ALTER TABLE competencies ADD COLUMN IF NOT EXISTS standard_ref TEXT;`,
      `ALTER TABLE competencies ADD COLUMN IF NOT EXISTS proficiency_level TEXT;`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified INTEGER NOT NULL DEFAULT 1;`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TEXT;`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_completed INTEGER NOT NULL DEFAULT 1;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS career_stage TEXT NOT NULL DEFAULT 'EXPLORE';`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_step INTEGER NOT NULL DEFAULT 1;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_completion INTEGER NOT NULL DEFAULT 0;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS location TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS school_name TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_program TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS graduation_year INTEGER;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS preferred_fields TEXT DEFAULT '';`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS initial_career_interests TEXT DEFAULT '';`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_goal TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS career_aspiration TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS short_term_goal TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS long_term_goal TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS existing_skills TEXT DEFAULT '';`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS projects_summary TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS experience_summary TEXT;`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS certifications_summary TEXT;`,
      `ALTER TABLE development_plans ADD COLUMN IF NOT EXISTS goals_json TEXT;`,
      `ALTER TABLE evidence_files ADD COLUMN IF NOT EXISTS evidence_category TEXT DEFAULT 'PROJECT_ARTIFACT';`,
      `ALTER TABLE evidence_files ADD COLUMN IF NOT EXISTS storage_key TEXT;`,
      `ALTER TABLE mentoring_comments ADD COLUMN IF NOT EXISTS interaction_type TEXT DEFAULT 'CHAT';`,
      `ALTER TABLE mentoring_comments ADD COLUMN IF NOT EXISTS attachment_url TEXT;`,
    ];
    for (const colSql of columnMigrations) {
      try {
        await db.execute(colSql);
      } catch {
        // Fallback for SQLite/LibSQL syntax (which does not support ADD COLUMN IF NOT EXISTS)
        try {
          await db.execute(colSql.replace(/ADD COLUMN IF NOT EXISTS/i, "ADD COLUMN"));
        } catch {
          // column already exists
        }
      }
    }
    globalForSchema.__kutubSchemaInit = true;
  })().finally(() => {
    if (!globalForSchema.__kutubSchemaInit) {
      globalForSchema.__kutubSchemaPromise = null;
    }
  });

  return globalForSchema.__kutubSchemaPromise;
}
