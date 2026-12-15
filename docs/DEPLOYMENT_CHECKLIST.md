# Production Deployment Checklist
## CareerPath AI-Assisted Mentoring

## 1. Environment Variables (Required on Vercel / Hosting)
- [ ] `DATABASE_URL` — PostgreSQL connection string (Supabase/Neon/RDS SSL-enabled).
- [ ] `JWT_SECRET` — Strong random secret (>= 32 bytes) for HS256 session signing. Never reuse development fallbacks in production.
- [ ] `GEMINI_API_KEY` — Server-side Google Gemini key for AI Career Mentor (optional fallback engine activates if unset, but live key is recommended for production).
- [ ] Email/OAuth credentials (when enabled beyond baseline credential flow).

## 2. Database & Seed Initialization
- [ ] Apply [supabase-schema.sql](file:///d:/PAL/careerpath-ai/supabase-schema.sql) cleanly on target PostgreSQL database (`npm run db:migrate:pg` / `npm run db:setup:supabase`).
- [ ] Confirm `user_settings`, `auth_sessions`, `career_stage_rules`, `notifications`, and all 36 tables exist.
- [ ] Seed baseline O*NET / KBJI occupations, competencies, RIASEC assessment items, and starter opportunities (`npm run db:seed:onet`).
- [ ] Rotate or disable the seeded default administrator credentials (`admin@careerpath.id`) immediately on first live provisioning.

## 3. Build, Lint & Security Verification
- [ ] Confirm `npx tsc --noEmit` exits `0`.
- [ ] Confirm `npm run build` compiles all `44/44` pages and `Proxy (Middleware)`.
- [ ] Confirm `tests/phase12-qa.test.ts` passes (`4/4` unit & security tests).
- [ ] Confirm `src/proxy.ts` enforces authentication on all protected routes (`/dashboard`, `/onboarding`, `/profile`, `/assessments`, `/assessment-results`, `/career-map`, `/development-plans`, `/portfolio`, `/opportunities`, `/input`, `/output`, `/ai-mentor`, `/mentoring`, `/institution`, `/admin`) and non-auth APIs.

## 4. Storage & Runtime Infrastructure
- [ ] Replace or attach persistent volume / object storage adapter (e.g., Supabase Storage private bucket or Vercel Blob private store) for `src/lib/storage/evidence-storage.ts` if deploying on stateless multi-instance serverless functions.
- [ ] Verify HTTPS enforcement, secure cookie flag (`NODE_ENV === "production"`), and post-logout redirect to `/` plus `Cache-Control: no-store`.

## 5. Post-Deploy Staging Smoke Checks
- [ ] Verify public landing page `/` renders stats without leaking private records and interactive modules prompt login.
- [ ] Verify Registration -> Email Verification/Login -> Onboarding -> Dashboard maturity calculation (`L1`–`L4`).
- [ ] Verify End-to-End loop: `ASSESS` -> `MAP` -> `DEVELOP` -> `PROVE` -> `MATCH` -> `AI Mentor` -> `Human Mentoring` -> `Profile (Profile / History / Settings / Logout)`.

