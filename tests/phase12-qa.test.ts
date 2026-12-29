import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

import { buildLoginGateHref, guardProtectedHref } from "../src/lib/auth/gate-href";
import { verifySessionTokenEdge } from "../src/lib/auth/edge-jwt";
import { getJwtSecret } from "../src/lib/auth/jwt-secret";
import {
  MAX_EVIDENCE_FILE_SIZE,
  sanitizeDownloadFilename,
  validateAndSaveEvidenceFile,
  readEvidenceFileFromStorage,
  deleteEvidenceFileFromStorage,
} from "../src/lib/storage/evidence-storage";
import { cachedFetch, invalidateCache } from "../src/lib/cache/server-cache";
import {
  CircuitBreaker,
  isTransientDbError,
  OverloadError,
  withBulkhead,
} from "../src/lib/resilience/overload-guard";
import {
  applySecurityHeaders,
  buildStrictDocumentCsp,
  generateCspNonce,
  resolveSafeNonce,
  STRICT_API_CSP,
} from "../src/lib/security/csp";
import { signSessionToken } from "../src/lib/auth/session";
import { maskEmail, maskIpAddress } from "../src/lib/services/audit.service";
import { scrubExternalAiPii } from "../src/lib/services/ai.service";
import { isValidAvatarUrl } from "../src/lib/services/auth.service";
import {
  clampAuditLimit,
  escapeCsvCell,
  normalizeAdminRoleChange,
  normalizeCompetencyCode,
  normalizeInstitutionCode,
  normalizeSafeExternalUrl,
  slugifyCatalogText,
  validateHollandCode,
} from "../src/lib/admin/validators";

function signTestJwt(payload: Record<string, unknown>, alg = "HS256"): string {
  const header = Buffer.from(JSON.stringify({ alg, typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const secret = getJwtSecret();
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${sig}`;
}

test("gate-href redirects unauthenticated targets cleanly and blocks open redirects", () => {
  assert.equal(
    guardProtectedHref("/assessments", false),
    "/login?error=unauthorized&next=%2Fassessments"
  );
  assert.equal(
    guardProtectedHref("/career-map/software-developer", true),
    "/career-map/software-developer"
  );
  assert.equal(
    buildLoginGateHref("//evil.example/phish"),
    "/login?error=unauthorized&next=%2Fdashboard"
  );
});

test("verifySessionTokenEdge validates valid HS256 JWTs and rejects forged or expired tokens", async () => {
  const validToken = signTestJwt({
    id: "usr-test-1",
    role: "STUDENT",
    sessionId: "sess-1",
    exp: Math.floor(Date.now() / 1000) + 3600,
  });

  const decoded = await verifySessionTokenEdge(validToken);
  assert.ok(decoded);
  assert.equal(decoded.id, "usr-test-1");
  assert.equal(decoded.role, "STUDENT");

  const tampered = `${validToken.slice(0, -3)}xxx`;
  assert.equal(await verifySessionTokenEdge(tampered), null);

  const expiredToken = signTestJwt({
    id: "usr-test-1",
    role: "STUDENT",
    exp: Math.floor(Date.now() / 1000) - 60,
  });
  assert.equal(await verifySessionTokenEdge(expiredToken), null);

  const algNoneToken = signTestJwt(
    { id: "usr-test-1", role: "PLATFORM_ADMIN" },
    "none"
  );
  assert.equal(await verifySessionTokenEdge(algNoneToken), null);
});

test("evidence-storage rejects spoofed magic bytes, oversized files, and path traversal", async () => {
  assert.equal(sanitizeDownloadFilename("../../etc/passwd"), "passwd");
  assert.equal(sanitizeDownloadFilename("my report (final).pdf"), "my_report__final_.pdf");

  // Spoofed PDF header (text disguised as application/pdf)
  const fakePdf = new File([Buffer.from("NOT_A_REAL_PDF_HEADER")], "fake.pdf", {
    type: "application/pdf",
  });
  const spoofResult = await validateAndSaveEvidenceFile("qa-test-user", fakePdf);
  assert.equal(spoofResult.ok, false);

  // Valid PNG magic bytes round-trip write -> read -> cleanup
  const pngBytes = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const validPng = new File([pngBytes], "certificate.png", { type: "image/png" });
  const saved = await validateAndSaveEvidenceFile("qa-test-user", validPng);
  assert.equal(saved.ok, true);
  if (saved.ok) {
    try {
      const readBack = await readEvidenceFileFromStorage(saved.storageKey);
      assert.ok(readBack);
      assert.deepEqual(readBack, pngBytes);
    } finally {
      await deleteEvidenceFileFromStorage(saved.storageKey);
      await fs.rm(path.resolve(process.cwd(), "storage", "evidence", "qa-test-user"), {
        recursive: true,
        force: true,
      });
    }
  }

  // Oversized file (> 5 MB) rejection check
  const bigBuf = Buffer.alloc(MAX_EVIDENCE_FILE_SIZE + 16, 0x41);
  const bigTxt = new File([bigBuf], "too-big.txt", { type: "text/plain" });
  const bigRes = await validateAndSaveEvidenceFile("qa-test-user", bigTxt);
  assert.equal(bigRes.ok, false);
});

test("proxy protects all 5 core modules, account routes, and attaches strict CSP and no-store cache headers", async () => {
  const [proxySrc, cspSrc] = await Promise.all([
    fs.readFile(path.resolve(process.cwd(), "src/proxy.ts"), "utf8"),
    fs.readFile(path.resolve(process.cwd(), "src/lib/security/csp.ts"), "utf8"),
  ]);
  for (const route of [
    "/dashboard",
    "/onboarding",
    "/profile",
    "/assessments",
    "/assessment-results",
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
  ]) {
    assert.ok(proxySrc.includes(`"${route}"`), `Expected ${route} in PROTECTED_PAGE_PREFIXES`);
  }
  assert.ok(proxySrc.includes("applySecurityHeaders"));
  assert.ok(cspSrc.includes("no-store, private, must-revalidate"));
});

test("server-cache coalesces concurrent misses and serves stale entries during transient outage", async () => {
  invalidateCache("qa-test:");
  let upstreamCalls = 0;

  const results = await Promise.all(
    Array.from({ length: 10 }, () =>
      cachedFetch("qa-test:catalog", 20, async () => {
        upstreamCalls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return { version: upstreamCalls };
      })
    )
  );

  assert.equal(upstreamCalls, 1);
  assert.ok(results.every((r) => r.version === 1));

  // Wait for TTL expiry, keep inside stale window, and simulate upstream failure
  await new Promise((r) => setTimeout(r, 35));
  const fallback = await cachedFetch<{ version: number }>(
    "qa-test:catalog",
    20,
    async () => {
      throw new Error("Simulated upstream timeout");
    },
    { staleTtlMs: 2000 }
  );
  assert.equal(fallback.version, 1);
  invalidateCache("qa-test:");
});

test("overload-guard sheds excess concurrency, trips circuit breakers, and classifies DB errors", async () => {
  assert.equal(isTransientDbError({ code: "53300" }), true);
  assert.equal(isTransientDbError({ code: "ETIMEDOUT" }), true);
  assert.equal(isTransientDbError({ code: "23505" }), false);

  let releaseSlow!: () => void;
  const slowBlocker = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });

  const p1 = withBulkhead(
    "qa-bulkhead-test",
    async () => {
      await slowBlocker;
      return "ok-1";
    },
    { maxConcurrent: 1, maxQueue: 0, queueTimeoutMs: 50, retryAfterSeconds: 4 }
  );

  await assert.rejects(
    withBulkhead(
      "qa-bulkhead-test",
      async () => "should-shed",
      { maxConcurrent: 1, maxQueue: 0, queueTimeoutMs: 50, retryAfterSeconds: 4 }
    ),
    (err: unknown) => err instanceof OverloadError && err.statusCode === 503 && err.retryAfterSeconds === 4
  );

  releaseSlow();
  assert.equal(await p1, "ok-1");

  const breaker = new CircuitBreaker("qa-breaker", {
    failureThreshold: 2,
    resetTimeoutMs: 40,
  });
  assert.equal(breaker.canExecute(), true);
  breaker.recordFailure();
  assert.equal(breaker.canExecute(), true);
  breaker.recordFailure();
  assert.equal(breaker.getSnapshot().state, "OPEN");
  assert.equal(breaker.canExecute(), false);

  await new Promise((r) => setTimeout(r, 50));
  assert.equal(breaker.canExecute(), true);
  assert.equal(breaker.getSnapshot().state, "HALF_OPEN");
  breaker.recordSuccess();
  assert.equal(breaker.getSnapshot().state, "CLOSED");
});

test("strict CSP generator enforces nonce-based script-src, blocks unsafe inline scripts, and attaches security headers", () => {
  const nonce = generateCspNonce();
  const prodCsp = buildStrictDocumentCsp(nonce, false);
  const scriptSrcMatch = prodCsp.match(/script-src ([^;]+)/);
  assert.ok(scriptSrcMatch);
  const scriptSrc = scriptSrcMatch[1];

  assert.ok(scriptSrc.includes(`'nonce-${nonce}'`));
  assert.ok(scriptSrc.includes("'strict-dynamic'"));
  assert.ok(!scriptSrc.includes("'unsafe-inline'"));
  assert.ok(!scriptSrc.includes("'unsafe-eval'"));
  assert.ok(prodCsp.includes("object-src 'none'"));
  assert.ok(prodCsp.includes("frame-ancestors 'none'"));
  assert.ok(prodCsp.includes("upgrade-insecure-requests"));

  const injectedNonce = 'abc" onload="alert(1)';
  const safeNonce = resolveSafeNonce(injectedNonce);
  assert.notEqual(safeNonce, injectedNonce);

  const hdrs = new Headers();
  applySecurityHeaders(hdrs, { isApi: true, isDev: false, isPrivate: true });
  assert.equal(hdrs.get("Content-Security-Policy"), STRICT_API_CSP);
  assert.equal(hdrs.get("X-Frame-Options"), "DENY");
  assert.equal(hdrs.get("X-Content-Type-Options"), "nosniff");
  assert.equal(hdrs.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(hdrs.get("Cross-Origin-Resource-Policy"), "same-origin");
  assert.ok(hdrs.get("Strict-Transport-Security")?.includes("max-age=63072000"));
  assert.ok(hdrs.get("Cache-Control")?.includes("no-store"));
});

test("PII protection strips email/name from JWTs, masks audit fields, scrubs AI text, and enforces HTTPS avatars", () => {
  const jwt = signSessionToken({
    id: "usr-privacy-1",
    email: "rahasia@example.com",
    fullName: "Siswa Rahasia",
    role: "STUDENT",
    avatarUrl: "https://lh3.googleusercontent.com/avatar.png",
    sessionId: "sess-privacy-1",
    tokenVersion: 1,
  });
  const payload = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));
  assert.equal(payload.id, "usr-privacy-1");
  assert.equal(payload.email, undefined);
  assert.equal(payload.fullName, undefined);
  assert.equal(payload.avatarUrl, undefined);

  assert.equal(maskEmail("hilman@example.com"), "hi***@example.com");
  assert.equal(maskIpAddress("203.0.113.42"), "203.0.113.***");

  const scrubbed = scrubExternalAiPii("Hubungi saya di budi@sekolah.sch.id atau 081234567890.");
  assert.ok(!scrubbed.includes("budi@sekolah.sch.id"));
  assert.ok(!scrubbed.includes("081234567890"));

  assert.equal(isValidAvatarUrl("https://lh3.googleusercontent.com/a.png"), true);
  assert.equal(isValidAvatarUrl("/logo/kori.png"), true);
  assert.equal(isValidAvatarUrl("http://insecure.example/a.png"), false);
  assert.equal(isValidAvatarUrl("//evil.example/a.png"), false);
});

test("admin validators enforce RIASEC codes, self-demotion guard, audit bounds, CSV safety, and URL hygiene", () => {
  assert.equal(validateHollandCode(" irc "), "IRC");
  assert.equal(validateHollandCode("SEA"), "SEA");
  assert.equal(validateHollandCode("XYZ"), null);
  assert.equal(validateHollandCode("RI"), null);

  assert.equal(normalizeInstitutionCode(" pens sby "), "PENS-SBY");
  assert.equal(normalizeInstitutionCode("ab"), null);
  assert.equal(normalizeCompetencyCode(" skkni.py.01 "), "SKKNI.PY.01");
  assert.equal(slugifyCatalogText("Full-Stack & Cloud Engineer!"), "full-stack-cloud-engineer");

  const selfDemote = normalizeAdminRoleChange({
    actorId: "admin-1",
    targetUserId: "admin-1",
    currentRole: "PLATFORM_ADMIN",
    nextRole: "STUDENT",
  });
  assert.equal(selfDemote.ok, false);
  if (!selfDemote.ok) assert.equal(selfDemote.status, 400);

  const promoteOther = normalizeAdminRoleChange({
    actorId: "admin-1",
    targetUserId: "user-2",
    currentRole: "STUDENT",
    nextRole: "MENTOR",
  });
  assert.deepEqual(promoteOther, {
    ok: true,
    role: "MENTOR",
    shouldRevokeSessions: true,
  });

  const keepSame = normalizeAdminRoleChange({
    actorId: "admin-1",
    targetUserId: "user-2",
    currentRole: "MENTOR",
    nextRole: "MENTOR",
  });
  assert.deepEqual(keepSame, {
    ok: true,
    role: "MENTOR",
    shouldRevokeSessions: false,
  });

  assert.equal(clampAuditLimit("not-a-number"), 50);
  assert.equal(clampAuditLimit(-5), 1);
  assert.equal(clampAuditLimit(999), 200);
  assert.equal(clampAuditLimit(120), 120);

  assert.equal(escapeCsvCell("=CMD('calc')"), "'=CMD('calc')");
  assert.equal(escapeCsvCell("+SUM(A1:A2)"), "'+SUM(A1:A2)");
  assert.equal(escapeCsvCell('Hello, "Kutub"'), '"Hello, ""Kutub"""');

  assert.equal(normalizeSafeExternalUrl("https://karier.bumn.go.id/path"), "https://karier.bumn.go.id/path");
  assert.equal(normalizeSafeExternalUrl("javascript:alert(1)"), null);
  assert.equal(normalizeSafeExternalUrl("data:text/html,<script>"), null);
});
