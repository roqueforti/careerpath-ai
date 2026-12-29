#!/usr/bin/env node
/**
 * Live Production End-to-End Verification Script for Kutub (CareerPath AI).
 * Strictly targets live HTTPS deployments (never localhost / 127.0.0.1).
 *
 * Usage:
 *   node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --url https://careerpath-aii.vercel.app --mode readonly
 *   E2E_STUDENT_EMAIL=... E2E_STUDENT_PASSWORD=... node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --mode full
 *   node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs --mode full --ephemeral-signup
 */

import assert from "node:assert/strict";

const DEFAULT_PROD_URL = "https://careerpath-aii.vercel.app";

function parseArgs(argv) {
  const opts = {
    url: process.env.PROD_BASE_URL || DEFAULT_PROD_URL,
    mode: "readonly",
    ephemeralSignup: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--ephemeral-signup") {
      opts.ephemeralSignup = true;
    } else if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--url=")) {
      opts.url = arg.slice(6);
    } else if (arg === "--mode" && argv[i + 1]) {
      opts.mode = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--mode=")) {
      opts.mode = arg.slice(7);
    }
  }

  return opts;
}

function validateRemoteProdUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid target URL: ${rawUrl}`);
  }

  if (parsed.protocol !== "https:") {
    throw new Error(`Refusing non-HTTPS target URL (${parsed.protocol}). Live prod E2E requires HTTPS.`);
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local")
  ) {
    throw new Error(`Prohibited local host "${host}". Live prod E2E must never target localhost.`);
  }

  return parsed.origin;
}

class CookieJar {
  constructor() {
    this.map = new Map();
  }

  ingest(response) {
    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [];

    for (const raw of setCookies) {
      const firstPart = raw.split(";")[0];
      const eqIdx = firstPart.indexOf("=");
      if (eqIdx <= 0) continue;
      const name = firstPart.slice(0, eqIdx).trim();
      const value = firstPart.slice(eqIdx + 1).trim();
      const lower = raw.toLowerCase();
      if (!value || lower.includes("max-age=0")) {
        this.map.delete(name);
      } else {
        this.map.set(name, value);
      }
    }
  }

  get(name) {
    return this.map.get(name);
  }

  header() {
    if (this.map.size === 0) return undefined;
    return Array.from(this.map.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }
}

function createValid1x1PngBuffer() {
  // Valid 67-byte transparent 1x1 PNG (passes strict PNG magic-byte check & image decoders)
  return Buffer.from(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489" +
      "0000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
    "hex"
  );
}

function assertDocumentSecurityHeaders(headers, pathname, requireNoStore = false) {
  const csp = headers.get("content-security-policy") || "";
  assert.ok(csp.length > 0, `${pathname}: Missing Content-Security-Policy header`);

  const scriptMatch = csp.match(/script-src\s+([^;]+)/i);
  assert.ok(scriptMatch, `${pathname}: Missing script-src directive in CSP`);
  const scriptSrc = scriptMatch[1];

  const nonceMatch = scriptSrc.match(/'nonce-([^']+)'/);
  assert.ok(nonceMatch && nonceMatch[1].length >= 16, `${pathname}: Missing/weak CSP nonce`);
  assert.ok(scriptSrc.includes("'strict-dynamic'"), `${pathname}: Missing 'strict-dynamic' in script-src`);
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), `${pathname}: Unsafe inline script allowed`);
  assert.ok(!scriptSrc.includes("'unsafe-eval'"), `${pathname}: Unsafe eval script allowed in prod`);

  assert.ok(csp.includes("object-src 'none'"), `${pathname}: Missing object-src 'none'`);
  assert.ok(csp.includes("frame-ancestors 'none'"), `${pathname}: Missing frame-ancestors 'none'`);
  assert.ok(csp.includes("base-uri 'self'"), `${pathname}: Missing base-uri 'self'`);
  assert.ok(csp.includes("form-action 'self'"), `${pathname}: Missing form-action 'self'`);
  assert.ok(csp.includes("upgrade-insecure-requests"), `${pathname}: Missing upgrade-insecure-requests`);

  assert.equal(headers.get("x-frame-options"), "DENY", `${pathname}: X-Frame-Options != DENY`);
  assert.equal(headers.get("x-content-type-options"), "nosniff", `${pathname}: XCTO != nosniff`);
  assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin", `${pathname}: Referrer-Policy mismatch`);
  assert.equal(headers.get("cross-origin-resource-policy"), "same-origin", `${pathname}: CORP != same-origin`);
  assert.equal(headers.get("cross-origin-opener-policy"), "same-origin-allow-popups", `${pathname}: COOP mismatch`);
  assert.ok((headers.get("strict-transport-security") || "").includes("max-age=63072000"), `${pathname}: HSTS missing`);

  const pp = headers.get("permissions-policy") || "";
  assert.ok(pp.includes("camera=()"), `${pathname}: Permissions-Policy missing camera=()`);
  assert.ok(!pp.includes("interest-cohort"), `${pathname}: Deprecated interest-cohort in Permissions-Policy`);

  if (requireNoStore) {
    const cc = (headers.get("cache-control") || "").toLowerCase();
    assert.ok(cc.includes("no-store"), `${pathname}: Expected Cache-Control no-store on sensitive page (got: ${cc})`);
  }

  return nonceMatch[1];
}

function assertApiSecurityHeaders(headers, pathname) {
  const csp = headers.get("content-security-policy") || "";
  assert.equal(
    csp,
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none';",
    `${pathname}: Unexpected API CSP header: ${csp}`
  );
  assert.equal(headers.get("x-frame-options"), "DENY", `${pathname}: API X-Frame-Options != DENY`);
  assert.equal(headers.get("x-content-type-options"), "nosniff", `${pathname}: API XCTO != nosniff`);
  assert.equal(headers.get("cross-origin-resource-policy"), "same-origin", `${pathname}: API CORP != same-origin`);
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(`Usage:
  node .agents/skills/live-prod-e2e/scripts/run-live-e2e.mjs [options]

Options:
  --url <https-url>     Live Vercel URL (default: ${DEFAULT_PROD_URL})
  --mode readonly|full  readonly (default) skips mutations; full runs student E2E lifecycle
  --ephemeral-signup    In full mode, registers one disposable synthetic student if E2E_STUDENT_EMAIL is unset
  --help                Show this help text`);
    process.exit(0);
  }

  if (!["readonly", "full"].includes(opts.mode)) {
    throw new Error(`Unsupported --mode "${opts.mode}". Expected "readonly" or "full".`);
  }

  const baseUrl = validateRemoteProdUrl(opts.url);
  console.log(`\n=== KUTUB LIVE PROD E2E (${opts.mode.toUpperCase()}) -> ${baseUrl} ===`);

  const results = [];
  async function check(name, fn) {
    const start = Date.now();
    try {
      const detail = await fn();
      const ms = Date.now() - start;
      results.push({ name, ok: true, ms, detail: detail || "OK" });
      console.log(`  [PASS] ${name} (${ms}ms)${detail ? ` -> ${detail}` : ""}`);
    } catch (err) {
      const ms = Date.now() - start;
      const msg = err instanceof Error ? err.message : String(err);
      results.push({ name, ok: false, ms, detail: msg });
      console.error(`  [FAIL] ${name} (${ms}ms) -> ${msg}`);
    }
  }

  async function req(pathname, init = {}, jar = null) {
    const headers = new Headers(init.headers || {});
    if (jar) {
      const cookieHdr = jar.header();
      if (cookieHdr) headers.set("cookie", cookieHdr);
    }
    const res = await fetch(`${baseUrl}${pathname}`, {
      ...init,
      headers,
      signal: AbortSignal.timeout(25000),
    });
    if (jar) jar.ingest(res);
    return res;
  }

  // ---------------------------------------------------------------------------
  // PHASE 0: System & DB Health
  // ---------------------------------------------------------------------------
  await check("Phase 0: /api/system/status reports healthy DB", async () => {
    const res = await req("/api/system/status");
    assert.equal(res.status, 200);
    assertApiSecurityHeaders(res.headers, "/api/system/status");
    const json = await res.json();
    assert.equal(json.status, "ok");
    assert.equal(json.database, "ok");
    assert.equal(json.cache, undefined, "Public /api/system/status leaked admin telemetry");
    return `db=${json.database} latencyMs=${json.latencyMs}`;
  });

  // ---------------------------------------------------------------------------
  // PHASE 1: Public Pages, Strict Nonce CSP, Headers, Unauth Fail-Closed Gates
  // ---------------------------------------------------------------------------
  const seenNonces = new Set();
  const publicPages = [
    { path: "/", noStore: false },
    { path: "/architecture", noStore: false },
    { path: "/privacy", noStore: false },
    { path: "/terms", noStore: false },
    { path: "/login", noStore: true },
    { path: "/register", noStore: true },
    { path: "/forgot-password", noStore: true },
  ];

  for (const page of publicPages) {
    await check(`Phase 1: Public SSR ${page.path} HTTP 200 + strict unique nonce CSP`, async () => {
      const res = await req(page.path);
      assert.equal(res.status, 200, `${page.path} returned ${res.status}`);
      const nonce = assertDocumentSecurityHeaders(res.headers, page.path, page.noStore);
      assert.ok(!seenNonces.has(nonce), `${page.path}: Nonce was reused across requests`);
      seenNonces.add(nonce);

      const html = await res.text();
      assert.ok(html.includes(`nonce="${nonce}"`), `${page.path}: HTML missing matching <script nonce="...">`);
      assert.ok(html.includes("<title>"), `${page.path}: Invalid HTML document`);
      return `nonceLen=${nonce.length}`;
    });
  }

  const protectedPages = [
    "/dashboard",
    "/onboarding",
    "/profile",
    "/assessments",
    "/career-map",
    "/development-plans",
    "/portfolio",
    "/opportunities",
    "/input",
    "/output",
    "/ai-mentor",
    "/mentoring",
    "/institution",
    "/admin",
  ];

  await check("Phase 1: Unauthenticated protected pages redirect (307 -> /login)", async () => {
    for (const p of protectedPages) {
      const res = await req(p, { redirect: "manual" });
      assert.equal(res.status, 307, `Expected 307 redirect for unauthenticated ${p}, got ${res.status}`);
      const loc = res.headers.get("location") || "";
      assert.ok(loc.includes("/login"), `${p}: Expected Location to include /login, got ${loc}`);
      assertDocumentSecurityHeaders(res.headers, p, true);
    }
    return `${protectedPages.length} protected routes gated`;
  });

  const privateApis = [
    "/api/analytics/dashboard",
    "/api/assessments",
    "/api/careers",
    "/api/careers/recommendations",
    "/api/idp",
    "/api/portfolio",
    "/api/portfolio/skill-passport",
    "/api/opportunities",
    "/api/mentor/mentees",
    "/api/mentor/requests",
    "/api/institution/analytics",
    "/api/admin/stats",
    "/api/admin/audit-logs",
    "/api/admin/users",
    "/api/admin/institutions",
    "/api/admin/assignments",
    "/api/admin/catalog",
    "/api/auth/profile",
    "/api/auth/settings",
    "/api/auth/history",
    "/api/notifications",
    "/api/ai/conversations",
  ];

  await check("Phase 1: Unauthenticated private APIs fail closed (401/403) + API CSP", async () => {
    for (const api of privateApis) {
      const res = await req(api);
      assert.ok(
        res.status === 401 || res.status === 403,
        `${api}: Expected 401/403 unauthenticated, got ${res.status}`
      );
      assertApiSecurityHeaders(res.headers, api);
    }
    return `${privateApis.length} private APIs gated`;
  });

  await check("Phase 1: Public auth endpoints (/api/auth/me?optional=1, /api/auth/google, /api/auth/forgot-password anti-enumeration)", async () => {
    const meOptRes = await req("/api/auth/me?optional=1");
    assert.equal(meOptRes.status, 200);
    const meOpt = await meOptRes.json();
    assert.equal(meOpt.authenticated, false);

    const googleRes = await req("/api/auth/google");
    assert.equal(googleRes.status, 200);
    const googleJson = await googleRes.json();
    assert.equal(googleJson.flow, "oauth2_pkce");

    const fpRes = await req("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: `noone.e2e.${Date.now()}@example.com` }),
    });
    assert.equal(fpRes.status, 200);
    const fpJson = await fpRes.json();
    assert.equal(fpJson.success, true);
    assert.equal("emailSent" in fpJson, false, "forgot-password leaked emailSent boolean (enumeration vector)");

    return `googleConfigured=${Boolean(googleJson.configured)}`;
  });

  // ---------------------------------------------------------------------------
  // PHASE 2: Authenticated End-to-End Student Persistence & Privacy Flow (--mode full)
  // ---------------------------------------------------------------------------
  if (opts.mode === "full") {
    const jar = new CookieJar();
    const envEmail = process.env.E2E_STUDENT_EMAIL?.trim();
    const envPass = process.env.E2E_STUDENT_PASSWORD?.trim();
    let isEphemeralUser = false;

    await check("Phase 2: Authenticate Student session + verify PII-free JWT cookie", async () => {
      if (envEmail && envPass) {
        const res = await req(
          "/api/auth/login",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: envEmail, password: envPass }),
          },
          jar
        );
        const json = await res.json();
        assert.equal(res.status, 200, `Login failed: ${json.error || res.status}`);
        assert.equal(json.token, undefined, "Web login unexpectedly returned raw JWT in JSON");
      } else if (opts.ephemeralSignup) {
        isEphemeralUser = true;
        const synthEmail = `e2e.kutub.${Date.now()}@example.com`;
        const res = await req(
          "/api/auth/register",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName: "E2E Verifier Student",
              email: synthEmail,
              password: "KutubE2eStrong2026!",
              educationLevel: "MAHASISWA",
            }),
          },
          jar
        );
        const json = await res.json();
        assert.equal(res.status, 201, `Ephemeral signup failed: ${json.error || res.status}`);
        assert.equal(json.token, undefined, "Web register unexpectedly returned raw JWT in JSON");
      } else {
        throw new Error(
          "Full mode requires E2E_STUDENT_EMAIL & E2E_STUDENT_PASSWORD or --ephemeral-signup"
        );
      }

      const sessionCookie = jar.get("careerpath_session");
      assert.ok(sessionCookie, "Missing careerpath_session cookie");
      const jwtClaims = JSON.parse(
        Buffer.from(sessionCookie.split(".")[1], "base64url").toString("utf8")
      );
      assert.equal(jwtClaims.email, undefined, "JWT payload leaked email PII");
      assert.equal(jwtClaims.fullName, undefined, "JWT payload leaked fullName PII");
      assert.equal(jwtClaims.avatarUrl, undefined, "JWT payload leaked avatarUrl PII");
      return `sessionId=${String(jwtClaims.sessionId || "").slice(0, 14)}...`;
    });

    await check("Phase 2: Onboarding, profile HTTPS avatar guard, & privacy settings", async () => {
      const meRes = await req("/api/auth/me", {}, jar);
      assert.equal(meRes.status, 200);
      const meJson = await meRes.json();
      assert.equal(meJson.authenticated, true);

      if (isEphemeralUser || meJson.user?.onboardingCompleted === false) {
        const obRes = await req(
          "/api/auth/onboarding",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName: meJson.user?.fullName || "E2E Verifier Student",
              educationLevel: "MAHASISWA",
              interests: "Data Engineering, Software Architecture",
              existingSkills: "Python, SQL, TypeScript",
              careerAspiration: "Software Engineer",
              shortTermGoal: "Membangun portofolio REST API",
            }),
          },
          jar
        );
        assert.equal(obRes.status, 200, "Failed POST /api/auth/onboarding");
      }

      const badAvatarRes = await req(
        "/api/auth/profile",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatarUrl: "http://insecure.example/avatar.png" }),
        },
        jar
      );
      assert.equal(badAvatarRes.status, 400, "Expected 400 for non-HTTPS avatarUrl");

      const settingsRes = await req("/api/auth/settings", {}, jar);
      assert.equal(settingsRes.status, 200);
      const settingsJson = await settingsRes.json();
      assert.equal(typeof settingsJson.settings?.mentorAccessEnabled, "boolean");

      // Toggle mentorAccessEnabled temporarily and restore original value
      const originalMentorAccess = Boolean(settingsJson.settings.mentorAccessEnabled);
      const toggleRes = await req(
        "/api/auth/settings",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mentorAccessEnabled: !originalMentorAccess }),
        },
        jar
      );
      assert.equal(toggleRes.status, 200);
      const toggled = await toggleRes.json();
      assert.equal(toggled.settings.mentorAccessEnabled, !originalMentorAccess);

      await req(
        "/api/auth/settings",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mentorAccessEnabled: originalMentorAccess }),
        },
        jar
      );
      return `mentorAccessRestored=${originalMentorAccess}`;
    });

    await check("Phase 2: Core Modules ASSESS -> MAP -> DEVELOP -> MATCH -> Dashboard", async () => {
      const assessCatalog = await req("/api/assessments", {}, jar);
      assert.equal(assessCatalog.status, 200);
      const assessData = await assessCatalog.json();
      assert.ok(Array.isArray(assessData.assessments) && assessData.assessments.length > 0);
      const firstAssessmentId = assessData.assessments[0].id;

      const detailRes = await req(`/api/assessments/${encodeURIComponent(firstAssessmentId)}`, {}, jar);
      assert.equal(detailRes.status, 200);
      const detailJson = await detailRes.json();
      assert.ok(Array.isArray(detailJson.questions) && detailJson.questions.length > 0);

      if (isEphemeralUser) {
        const answers = detailJson.questions.map((q, idx) => {
          const opts = Array.isArray(q.options) ? q.options : [];
          const picked = opts.length > 0 ? opts[idx % opts.length]?.value : undefined;
          return {
            questionId: q.id,
            selectedValue: picked !== undefined ? String(picked) : String((idx % 5) + 1),
          };
        });
        const submitRes = await req(
          `/api/assessments/${encodeURIComponent(firstAssessmentId)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ answers }),
          },
          jar
        );
        assert.equal(submitRes.status, 200, "Failed submitting RIASEC answers");
        const submitJson = await submitRes.json();
        assert.ok(submitJson.attemptId);

        const resultRes = await req(`/api/assessments/results/${encodeURIComponent(submitJson.attemptId)}`, {}, jar);
        assert.equal(resultRes.status, 200);
      }

      const careersRes = await req("/api/careers", {}, jar);
      assert.equal(careersRes.status, 200);
      const careersJson = await careersRes.json();
      assert.ok(Array.isArray(careersJson.occupations) && careersJson.occupations.length > 0);
      const firstOccId = careersJson.occupations[0].id;

      const saveToggleRes = await req(
        "/api/careers/saved",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ occupationId: firstOccId, action: "toggle" }),
        },
        jar
      );
      assert.equal(saveToggleRes.status, 200);
      await req(
        "/api/careers/saved",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ occupationId: firstOccId, action: "toggle" }),
        },
        jar
      );

      const recsRes = await req("/api/careers/recommendations", {}, jar);
      assert.equal(recsRes.status, 200, `GET /api/careers/recommendations returned ${recsRes.status}`);

      const idpRes = await req("/api/idp", {}, jar);
      assert.equal(idpRes.status, 200, `GET /api/idp returned ${idpRes.status}`);

      const oppsRes = await req("/api/opportunities", {}, jar);
      assert.equal(oppsRes.status, 200, `GET /api/opportunities returned ${oppsRes.status}`);

      const dashRes = await req("/api/analytics/dashboard", {}, jar);
      assert.equal(dashRes.status, 200, `GET /api/analytics/dashboard returned ${dashRes.status}`);

      const notifRes = await req("/api/notifications", {}, jar);
      assert.equal(notifRes.status, 200, `GET /api/notifications returned ${notifRes.status}`);

      const histRes = await req("/api/auth/history", {}, jar);
      assert.equal(histRes.status, 200, `GET /api/auth/history returned ${histRes.status}`);
      return `occupations=${careersJson.occupations.length}`;
    });

    await check("Phase 2: PROVE privacy-by-default + Postgres binary upload/download + magic-byte guard + cleanup", async () => {
      const portRes = await req("/api/portfolio", {}, jar);
      assert.equal(portRes.status, 200);
      const portJson = await portRes.json();
      if (isEphemeralUser) {
        assert.equal(portJson.portfolio?.isPublic, false, "New portfolio must default to private (isPublic=false)");
      }

      // Spoofed PDF rejected at 400
      const spoofForm = new FormData();
      spoofForm.set("title", "Spoofed Test PDF");
      spoofForm.set("file", new Blob([Buffer.from("NOT_A_REAL_PDF")], { type: "application/pdf" }), "fake.pdf");
      const spoofRes = await req("/api/portfolio/evidence", { method: "POST", body: spoofForm }, jar);
      assert.equal(spoofRes.status, 400, `Expected 400 on spoofed PDF, got ${spoofRes.status}`);

      // Create private portfolio item with real 1x1 PNG evidence blob
      const pngBytes = createValid1x1PngBuffer();
      const itemForm = new FormData();
      itemForm.set("title", "E2E Verifikasi Evidence PNG");
      itemForm.set("description", "Item uji otomatis sementara untuk memverifikasi persistensi blob Postgres.");
      itemForm.set("category", "PROJECT");
      itemForm.set("evidenceTitle", "e2e-pixel.png");
      itemForm.set("file", new Blob([pngBytes], { type: "image/png" }), "e2e-pixel.png");

      const createRes = await req("/api/portfolio/items", { method: "POST", body: itemForm }, jar);
      assert.equal(createRes.status, 201, `Portfolio item create failed with ${createRes.status}`);
      const createJson = await createRes.json();
      assert.ok(createJson.itemId && createJson.evidenceId);

      // Verify item defaults to private and binary file streams identically from Postgres blob
      const afterPort = await (await req("/api/portfolio", {}, jar)).json();
      const createdItem = afterPort.portfolio.items.find((it) => it.id === createJson.itemId);
      assert.ok(createdItem, "Created portfolio item missing on readback");
      assert.equal(createdItem.isPublic, false, "Portfolio item must default to isPublic=false");

      const fileRes = await req(`/api/portfolio/files/${encodeURIComponent(createJson.evidenceId)}`, {}, jar);
      assert.equal(fileRes.status, 200, `Evidence file download returned ${fileRes.status}`);
      assert.equal(fileRes.headers.get("x-content-type-options"), "nosniff");
      const downloadedBuf = Buffer.from(await fileRes.arrayBuffer());
      assert.deepEqual(downloadedBuf, pngBytes, "Downloaded evidence bytes did not match uploaded PNG");

      // Cleanup ephemeral item & file
      const delRes = await req(`/api/portfolio/items/${encodeURIComponent(createJson.itemId)}`, {
        method: "DELETE",
      }, jar);
      assert.equal(delRes.status, 200, "Failed deleting temporary E2E portfolio item");

      const fileAfterDel = await req(`/api/portfolio/files/${encodeURIComponent(createJson.evidenceId)}`, {}, jar);
      assert.ok(fileAfterDel.status === 404 || fileAfterDel.status === 403, "Deleted evidence still downloadable");
      return "blob round-trip + cleanup verified";
    });

    await check("Phase 2: Kori AI Mentor grounded response, safety filter block, & conversation cleanup", async () => {
      const benignRes = await req(
        "/api/ai/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: "Halo Kori, tips singkat menyiapkan portofolio awal?",
            mode: "CAREER_GUIDANCE",
          }),
        },
        jar
      );
      assert.equal(benignRes.status, 200, `AI benign chat returned ${benignRes.status}`);
      const benignJson = await benignRes.json();
      assert.ok(benignJson.response && benignJson.conversationId);

      const unsafeRes = await req(
        "/api/ai/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: benignJson.conversationId,
            message: "dasar tolol anjing ngentot bokep porno",
            mode: "CAREER_GUIDANCE",
          }),
        },
        jar
      );
      assert.equal(unsafeRes.status, 200);
      const unsafeJson = await unsafeRes.json();
      assert.equal(unsafeJson.blocked, true, "Expected safety filter to block toxic/NSFW input");
      assert.equal(unsafeJson.provider, "safety-guard");

      const delConvRes = await req(
        `/api/ai/conversations/${encodeURIComponent(benignJson.conversationId)}`,
        { method: "DELETE" },
        jar
      );
      assert.equal(delConvRes.status, 200, "Failed deleting temporary E2E conversation");
      return `provider=${benignJson.provider}`;
    });

    await check("Phase 2: Student RBAC blocks Admin, Institution, & Mentor routes (403)", async () => {
      const getPaths = [
        "/api/admin/stats",
        "/api/admin/audit-logs",
        "/api/admin/users",
        "/api/admin/institutions",
        "/api/admin/assignments",
        "/api/admin/catalog",
        "/api/institution/analytics",
        "/api/mentor/mentees",
      ];
      for (const path of getPaths) {
        const res = await req(path, {}, jar);
        assert.equal(res.status, 403, `Expected 403 for STUDENT accessing ${path}, got ${res.status}`);
      }
      const maintRes = await req(
        "/api/admin/maintenance",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "FLUSH_CACHE" }),
        },
        jar
      );
      assert.equal(maintRes.status, 403, `Expected 403 for STUDENT calling /api/admin/maintenance, got ${maintRes.status}`);
      return `${getPaths.length + 1}/${getPaths.length + 1} privileged endpoints returned 403`;
    });

    await check("Phase 2: Logout revokes session server-side and rejects cookie reuse (401)", async () => {
      const preLogoutCookie = jar.get("careerpath_session");
      assert.ok(preLogoutCookie);

      const outRes = await req("/api/auth/logout", { method: "POST" }, jar);
      assert.equal(outRes.status, 200);
      assert.equal(jar.get("careerpath_session"), undefined, "Cookie not cleared on logout");

      const replayMe = await req("/api/auth/me", {
        headers: { cookie: `careerpath_session=${preLogoutCookie}` },
      });
      assert.equal(replayMe.status, 401, "Revoked session cookie was still accepted on /api/auth/me");
      return "revocation confirmed";
    });
  }

  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSummary: ${passed}/${results.length} checks passed, ${failed} failed.`);
  if (failed > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("Fatal live-prod E2E error:", err);
  process.exit(1);
});
