---
name: live-prod-e2e
description: >-
  Runs comprehensive end-to-end (E2E) verification against the live Kutub (CareerPath AI) production deployment on Vercel, covering deployment readiness, database health, strict nonce CSP and security headers, PII protection and RBAC isolation, full student-to-mentor persistence flows, browser hydration/responsive UI via the browser subagent, and live runtime error logs. Use when asked to test live production, run a full E2E check, audit production CSP/PII security, or sign off a Vercel release without ever running localhost checks.
---

# Live Production End-to-End Verification (`live-prod-e2e`)

> **Mandatory Boundary:** This skill verifies **only live remote deployments** (default: `https://careerpath-aii.vercel.app`). Never start local dev servers, probe `localhost`/`127.0.0.1`, or run `check-local` scripts (`dont do check local`).

---

## Quick Command Reference

- **Read-only live HTTP, CSP, headers, & unauthenticated PII/RBAC gate check (zero DB writes):**
  ```bash
  node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --url https://careerpath-aii.vercel.app --mode readonly
  ```
- **Full authenticated Student E2E persistence + binary upload + AI + safety + RBAC + logout revocation (using test credentials):**
  ```bash
  E2E_STUDENT_EMAIL="..." E2E_STUDENT_PASSWORD="..." node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --url https://careerpath-aii.vercel.app --mode full
  ```
- **Full authenticated E2E creating one disposable synthetic student account (`@example.com`, cleans up created items afterward; watch rate limit of 10 signups/15 min):**
  ```bash
  node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --url https://careerpath-aii.vercel.app --mode full --ephemeral-signup
  ```

---

## Verification Workflow (6 Phases)

Execute all applicable phases in order before reporting a production release as verified. Consult [route-matrix.md](./references/route-matrix.md) for every route, role expectation, and invariant.

### Phase 0 — Vercel Deployment & Database Health Gate

1. Confirm linked Vercel project & latest production deployment state (`READY`):
   ```bash
   npx vercel project inspect --non-interactive
   npx vercel list --format json --non-interactive
   ```
2. Verify that the latest `main` commit SHA is `Ready` and aliased to `https://careerpath-aii.vercel.app`.
3. Probe `GET https://careerpath-aii.vercel.app/api/system/status`:
   - Expect HTTP `200`, `status: "ok"`, `database: "ok"`, and no sensitive internals in public JSON.

### Phase 1 — Automated HTTP, Strict CSP, Security Headers & Unauth Gates

Run the bundled runner in `readonly` mode:

```bash
node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --url https://careerpath-aii.vercel.app --mode readonly
```

Verify every check passes:
1. **Strict Nonce CSP & Security Headers** on `/`, `/login`, `/register`, `/forgot-password`, `/architecture`, `/privacy`, `/terms`:
   - `Content-Security-Policy` contains a fresh 128-bit `'nonce-...'` and `'strict-dynamic'`, omits `'unsafe-inline'` and `'unsafe-eval'` in `script-src`, sets `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, and `upgrade-insecure-requests`.
   - Each HTML response embeds the exact matching `nonce="<value>"` on `<script>` tags, and consecutive requests produce distinct nonces.
   - `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (no deprecated `interest-cohort`), `Cross-Origin-Resource-Policy: same-origin`, `Cross-Origin-Opener-Policy: same-origin-allow-popups` are present.
   - Private/auth routes (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`) include `Cache-Control` with `no-store`.
2. **Strict API CSP & Fail-Closed Auth Gates:**
   - `/api/*` JSON responses carry `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none';`.
   - Every protected page route returns `307` -> `/login?error=unauthorized&next=...` when unauthenticated.
   - Every protected API (`/api/analytics/dashboard`, `/api/idp`, `/api/portfolio`, `/api/portfolio/skill-passport`, `/api/mentor/mentees`, `/api/mentor/requests`, `/api/institution/analytics`, `/api/admin/stats`, `/api/admin/audit-logs`, `/api/auth/profile`, `/api/auth/settings`, `/api/auth/history`) returns `401` or `403` when unauthenticated.
   - Anti-enumeration: `POST /api/auth/forgot-password` omits any per-user `emailSent` boolean in JSON.
   - Google OAuth readiness (`GET /api/auth/google`) and public simulator endpoints (`/api/assessments`, `/api/opportunities`, `/api/careers/instant-match`) return `200`.

### Phase 2 — Authenticated Full-Loop Persistence, AI & Privacy E2E

Run `--mode full` (either via `E2E_STUDENT_EMAIL` / `E2E_STUDENT_PASSWORD` or `--ephemeral-signup`):

1. **Session & JWT PII Minimization:**
   - Login/register sets `HttpOnly` `careerpath_session` cookie (never exposes raw JWT token in web JSON unless `x-client-platform: mobile`).
   - Verified session cookie (`cookie.split("=")[1]`) Base64 payload contains NO `email`, `fullName`, or `avatarUrl`.
2. **Onboarding & Profile Persistence:**
   - `GET /api/auth/onboarding`, draft `PUT /api/auth/onboarding`, completion `POST /api/auth/onboarding` persist to PostgreSQL.
   - `GET/PUT /api/auth/profile` rejects insecure `http://` and `//` avatar URLs (`400`), accepts relative `/` or `https://`.
   - `GET/PUT /api/auth/settings` persists `isPublicProfile`, `aiContextEnabled`, `mentorAccessEnabled`, notification toggles.
3. **Core Career Pipeline (ASSESS → MAP → DEVELOP → PROVE → MATCH):**
   - **ASSESS:** `GET /api/assessments` → `GET /api/assessments/asm-riasec-001` → submit complete Likert answers `POST /api/assessments/asm-riasec-001` → verify `attemptId` & deterministic RIASEC scores via `GET /api/assessments/results/[attemptId]`.
   - **MAP:** `GET /api/careers` → `GET /api/careers/recommendations` → `POST /api/careers/saved` (toggle save/remove) → `POST /api/careers/target` → `GET /api/careers/skill-gap`.
   - **DEVELOP:** `GET /api/idp` → create or read active IDP (`POST /api/idp` + `POST /api/idp/activities` + `PATCH /api/idp/activities/[id]`).
   - **PROVE:** Verify privacy-by-default (`portfolio.isPublic === false` on new portfolio); create item (`POST /api/portfolio/items`) defaulting to `isPublic === false`; upload valid 1x1 PNG via `POST /api/portfolio/evidence` → verify persisted blob download via `GET /api/portfolio/files/[id]` (`200`, matching bytes, `X-Content-Type-Options: nosniff`); reject spoofed PDF magic bytes (`400`); clean up test portfolio item via `DELETE /api/portfolio/items/[id]`.
   - **MATCH:** `GET /api/opportunities` & `GET /api/opportunities/[id]/eligibility` compute verified competency eligibility accurately.
4. **Kori AI Mentor & Safety Guard:**
   - Normal career question via `POST /api/ai/chat` returns grounded answer + `conversationId`.
   - Toxic/SARA/NSFW prompt via `POST /api/ai/chat` returns `blocked: true` (`provider: "safety-guard"`) without calling external LLM; clean up via `DELETE /api/ai/conversations/[id]`.
5. **RBAC Isolation & Session Revocation:**
   - Student session calling `/api/admin/stats`, `/api/admin/audit-logs`, `/api/institution/analytics`, `/api/mentor/mentees` MUST receive `403`.
   - `POST /api/auth/logout` clears & revokes session in PostgreSQL; reusing the old cookie against `GET /api/auth/me` or `GET /api/analytics/dashboard` MUST return `401`.

### Phase 3 — Multi-Role & Cross-Tenant Privacy Verification (When Role Accounts Provided)

If `E2E_MENTOR_*`, `E2E_INSTITUTION_*`, or `E2E_ADMIN_*` test credentials are available (or verified manually via Browser Subagent):
- **Mentor Boundary:** Mentor attempting to access an unassigned student (`/api/mentor/mentees/<unassignedId>`, `/api/portfolio?userId=<unassignedId>`, `/api/assessments/results/<unassignedAttempt>`) receives `403`. Mentor accessing an assigned student who toggled `mentorAccessEnabled: false` ALSO receives `403`.
- **Institution Admin k-Anonymity:** `/api/institution/analytics` scopes strictly to that admin's `institution_id` and suppresses breakdown fields (`privacySuppressed: true`) when cohort size `< 5`.
- **Platform Admin Audit Logs:** `/api/admin/audit-logs` masks `user_email` (`ab***@domain`) and `ip_address` (`x.x.x.***`) and redacts secret/token/phone keys inside `details_json`.

### Phase 4 — Live Browser E2E Inspection (`browser` Subagent)

Invoke the `browser` subagent with a **text-only report requirement** (to avoid context bloat from bulk screenshots) across **Desktop (`1440x900`)** and **Mobile (`390x844`)**:

1. **Public Surfaces (`/`, `/architecture`, `/login`, `/register`, `/forgot-password`, `/privacy`, `/terms`, `/input`, `/output`):**
   - HTTP `200`, React hydrated cleanly, Kori mascot + 3D/SVG assets & `next/font` faces loaded (`failedFonts: 0`, `brokenImgCount: 0`).
   - Interactive checks: Hero occupation track switcher, language toggle (`ID`/`EN`), Google Sign-In popup readiness check (confirm popup opens without CSP block cleanly), password visibility toggle.
   - Layout check: `document.documentElement.scrollWidth <= window.innerWidth` at both `1440x900` and `390x844`.
   - Zero `SecurityPolicyViolation` events, zero Console errors, zero Console warnings from invalid headers.
2. **Authenticated Student & Governance UI (`/onboarding`, `/dashboard`, `/assessments`, `/career-map`, `/development-plans`, `/portfolio`, `/opportunities`, `/ai-mentor`, `/mentoring`, `/profile`, and role-appropriate `/institution`, `/admin`):**
   - Check Dashboard maturity progress, Chart/Markdown rendering in Chat with Kori (`**bold**` renders formatted HTML, not raw asterisks), Portfolio modals & preview links, Logout confirmation clears session and redirects cleanly to `/`.

### Phase 5 — Live Vercel Logs & Stability Audit

After running E2E tests, inspect live Vercel runtime logs for the deployment:

```bash
npx vercel logs --deployment <deployment-url> --since 15m --query 'level:error' --limit 50 --non-interactive
```

Confirm zero unhandled exceptions, zero SQL constraint/schema errors, and zero DB connection exhaustion errors.

---

## Exit Criteria & Final Reporting

A live production E2E run passes **only if**:
- Every step above ran against `https://careerpath-aii.vercel.app` (never `localhost`) after the final deployment.
- Any temporary portfolio item, AI conversation, or saved marker created during the run was cleaned up.
- Report exact counts (`pass / fail`), tested deployment ID (`dpl_...`), git commit SHA, console/CSP violation count (`0`), HTTP status codes observed, and explicitly state any scope skipped (for example, if Mentor/Institution/Admin credentials were not supplied for Phase 3).
