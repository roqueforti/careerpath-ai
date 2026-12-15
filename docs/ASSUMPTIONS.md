# Architectural Assumptions & Business Decisions
## CareerPath AI-Assisted Mentoring

- **Document Version:** 1.0.0 (Prototype 1 / Phase 12 Finalized)
- **Status:** Documented & Enforced

---

## 1. Architectural & Technical Decisions & Known Limitations

### 1.1 Dual SQL Persistence (`PgDatabaseClient` & SQLite/LibSQL Fallback)
- **Decision:** All domain services execute SQL through `src/lib/db/client.ts`, supporting PostgreSQL (`DATABASE_URL` via `pg`) in cloud/Supabase deployments and LibSQL/SQLite (`data/careerpath.db`) for zero-friction local runs.
- **Known Limitation:** Statements must adhere to cross-compatible SQL syntax (`INSERT OR IGNORE` / `INSERT OR REPLACE` translated by `PgDatabaseClient`); PostgreSQL production deployments must still apply `supabase-schema.sql` or `initializeSchema()`.

### 1.2 Deterministic Assessment, Matching & Maturity Scoring
- **Decision:** Assessment scores (Holland RIASEC & Competency suites), MAP career fit ($S_{\text{fit}}$ weighted formula), IDP completion %, Career Maturity L1–L4, and MATCH 4-factor eligibility (`0.45 * CompetencyEvidence + 0.25 * EducationFit + 0.20 * CareerGoalAlignment + 0.10 * PortfolioReadiness`) are computed deterministically on the server.
- **Known Limitation:** Quantitative psychometric norming relies on seeded curated O*NET/KBJI taxonomies and rubric rules; formal nationwide psychometric factor calibration requires longitudinal institutional dataset collection.

### 1.3 AI Multi-Provider Abstraction, Privacy Opt-Out & Offline Fallback
- **Decision:** Supports Google Gemini (`GEMINI_API_KEY`) and deterministic Rule-Based Fallback (`src/lib/ai/provider.ts`), governed by `user_settings.ai_context_enabled` privacy controls and sliding-window DB rate limiting (`auth_rate_limits`).
- **Known Limitation:** When running without valid external LLM API keys or under provider outages, responses use structured deterministic fallback templates rather than live generative completions.

### 1.4 Authenticated Gateway & Session Management
- **Decision:** `src/proxy.ts` enforces login on all interactive application modules (`/dashboard`, `/onboarding`, `/profile`, `/assessments`, `/career-map`, `/development-plans`, `/portfolio`, `/opportunities`, `/input`, `/output`, `/ai-mentor`, `/mentoring`, `/institution`, `/admin`) and non-auth API routes, backed by `auth_sessions` and `token_version` revocation.

### 1.5 Local Evidence File Storage Adapter
- **Decision & Known Limitation:** Evidence uploads in `src/lib/storage/evidence-storage.ts` perform strict MIME, extension, magic-byte signature, and 5 MB limit validation before storing files outside `public/` under `storage/evidence/<userId>/` served exclusively via authenticated `GET /api/portfolio/files/[id]`. For multi-instance stateless serverless hosting (e.g. Vercel Functions without persistent disks), swap `evidence-storage.ts` to an external private object bucket (Vercel Blob private store or Supabase Storage signed URLs) so uploaded files persist across cold starts.

---

## 2. Business Logic Scope & Post-P1 Roadmap

| Area | Implemented (Phases 0–12) | Deferred Beyond P1 |
| :--- | :--- | :--- |
| **Account & Notifications** | Profile CRUD, 6-module History aggregation, Account/Privacy/Notification preferences (`user_settings`), Logout confirmation + revocation + redirect to `/`, deadline sync. | Email/push Webhooks via external SMTP/Push provider when SMTP env vars are unconfigured. |
| **Human Mentoring** | Mentor discovery, mentoring requests, assigned discussions, document/video feedback notes, tasks with deadlines, evidence review queue. | Real-time WebRTC video calling & live whiteboard rooms. |
| **Opportunity Catalog** | Curated internships, scholarships, trainings & jobs with 4-factor deterministic MATCH scoring and saved list. | Live ATS webhooks and external portal auto-apply APIs. |
| **Monetization** | Free educational access model across all core stages. | Institutional subscription billing & mentor payouts. |
