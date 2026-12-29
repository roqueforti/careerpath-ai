# Kutub Live Production E2E Route & Invariant Matrix

Reference inventory of every route, API family, RBAC rule, and behavioral invariant verified during live production E2E checks.

---

## 1. Public & Auth Page Routes

| Route | Auth Required | Key Live Verification Checks |
| :--- | :--- | :--- |
| `/` | Public | HTTP `200`; nonce matches `<script nonce=...>`; Hero track switcher updates active role card; interactive Kori mascot; zero broken images or horizontal overflow (`1440x900` & `390x844`). |
| `/architecture` | Public | HTTP `200`; language toggle (`ID`/`EN`) updates headings; math/module diagrams render cleanly under CSP. |
| `/login` | Public (`no-store`) | HTTP `200`; `Cache-Control` has `no-store`; email/password validation, show/hide password toggle, Google OAuth popup readiness. |
| `/register` | Public (`no-store`) | HTTP `200`; `Cache-Control` has `no-store`; password strength guard (8+ chars, letters + numbers), Google Sign-In button, `STUDENT`-only role provisioning. |
| `/forgot-password` | Public (`no-store`) | HTTP `200`; uniform response without `emailSent` enumeration leak; rate limiting respected. |
| `/reset-password` | Public (`no-store`) | HTTP `200`; rejects missing/expired tokens cleanly with `400`. |
| `/verify-email` | Public (`no-store`) | HTTP `200`; validates one-time SHA-256 hashed verification tokens. |
| `/auth-error` | Public (`no-store`) | HTTP `200`; handles `reason=forbidden` cleanly. |
| `/input` | Public Simulator | HTTP `200`; client simulator runs `POST /api/process` deterministically; respects rate limits. |
| `/output` | Public Simulator | HTTP `200`; renders generated career roadmap from `localStorage`; state is purged on logout. |
| `/privacy`, `/terms` | Public | HTTP `200`; UU PDP & privacy policy disclosures match runtime defaults. |

---

## 2. Authenticated Application Pages (`307` → `/login` when unauthenticated)

| Route | Allowed Roles | Key Functional & Privacy Checks |
| :--- | :--- | :--- |
| `/onboarding` | Any authenticated | Multi-step guided wizard saves draft (`PUT /api/auth/onboarding`) & completes (`POST /api/auth/onboarding`), unlocks `/dashboard`. |
| `/dashboard` | Any authenticated | Career Stage badge, evidence-based L1–L4 maturity breakdown (0–100), RIASEC summary, Next Steps panel, compact notification state. |
| `/assessments` | Any authenticated | Lists `INTEREST_RIASEC` catalog; opens `/assessments/asm-riasec-001`. |
| `/assessments/[id]` | Any authenticated | Saves partial Likert drafts (`PUT`), submits complete attempt (`POST`), persists deterministic scores. |
| `/assessment-results/[attemptId]` | Owner, active authorized Mentor (`mentorAccessEnabled != 0`), Admin | IDOR guard rejects unrelated students (`403`) and blocks Mentor when mentee disables `mentorAccessEnabled`. |
| `/career-map` & `/career-map/[slug]` | Any authenticated | O*NET & KBJI catalog search/filter, weighted match score, save career toggle, set target occupation, skill-gap view. |
| `/development-plans` | Any authenticated | Create/edit active IDP (`POST`/`PATCH`), add activities & milestones, toggle completion recalculating progress `%`. |
| `/portfolio` | Any authenticated | Defaults to **PRIVATE** (`isPublic === false`); Skill Passport Claimed / Evidence-Backed / Mentor-Validated ledger; upload ≤ 4 MB PNG/PDF to Postgres `evidence_blobs` + download via `/api/portfolio/files/[id]`. |
| `/opportunities` & `/opportunities/[id]` | Any authenticated | Search/filter national internships/scholarships/jobs, deterministic `ELIGIBLE` / `POTENTIAL_MATCH` diagnosis, save bookmark toggle. |
| `/ai-mentor` | Any authenticated | Chat with Kori: Markdown formatting renders cleanly, privacy toggles honored (`aiContextEnabled`), conversation history CRUD, SARA/NSFW/toxic prompt intercepted with `blocked: true`. |
| `/mentoring` | Student / Mentor / Admin | Mentor directory category filter (3-col desktop / 1-col mobile), mentoring requests, discussions, tasks; mentee email NOT leaked in `/api/mentor/mentees`. |
| `/profile` | Any authenticated | Profile edit (HTTPS-only or `/` avatar), settings (`isPublicProfile`, `aiContextEnabled`, `mentorAccessEnabled`, notifications), password change revoking prior sessions, logout clears cookie & `localStorage`. |
| `/institution` | `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Scoped strictly to own `institution_id`; enforces **k-anonymity (< 5 students suppresses breakdowns)**; zero mock fallback data on errors. |
| `/admin` | `PLATFORM_ADMIN` | Platform counts + audit logs table with masked emails (`ab***@domain`), masked IP (`x.x.x.***`), and redacted sensitive keys. |

---

## 3. Core API Surface Checklist

| Endpoint Group | Public or Auth | Verified Security & Functional Contract |
| :--- | :--- | :--- |
| `GET /api/system/status` | Public API | Returns `{ status: "ok", database: "ok", latencyMs }` publicly; exposes cache/pool/bulkhead/circuit-breaker telemetry only to `PLATFORM_ADMIN`. |
| `POST /api/auth/login`, `/register`, `/logout`, `GET /api/auth/me` | Public Auth API | Rate-limited; JWT payload omits PII (`email`, `fullName`, `avatarUrl`); `HttpOnly` cookie only for web; `/logout` revokes `auth_sessions` row. |
| `GET /api/auth/google`, `/start`, `/callback` | Public OAuth PKCE | State cookie validated; nonce applied cleanly to `<style>` and `<script>` inside HTML popup/deep-link responses. |
| `POST /api/auth/forgot-password`, `/reset-password` | Public Auth API | No per-email `emailSent` leak; password reset revokes all prior user sessions (`token_version++`). |
| `POST /api/portfolio/evidence`, `GET /api/portfolio/files/[id]` | Auth API | Upload bulkhead (`max 10`, queue `15`), `4 MB` max size (`413`), MIME magic-byte verification, Postgres `evidence_blobs` persistence, authorized download with `X-Content-Type-Options: nosniff`. |
| `POST /api/ai/chat`, `GET/DELETE /api/ai/conversations` | Auth API | Rate limit (40/15m), bulkhead (`max 12`, queue `24`), Circuit Breakers (`gemini-api`, `openai-gateway`), pre/post safety filter, external PII scrubber. |
| `GET /api/institution/analytics` | `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Tenant isolation via `institution_memberships`, k-anonymity suppression under 5 students. |
| `GET /api/admin/stats`, `GET /api/admin/audit-logs` | `PLATFORM_ADMIN` | Non-admin blocked (`403`); audit emails/IPs masked and sensitive JSON keys redacted. |
