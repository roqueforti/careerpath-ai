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

test("proxy protects all 5 core modules, account routes, and attaches no-store cache headers", async () => {
  const proxySrc = await fs.readFile(path.resolve(process.cwd(), "src/proxy.ts"), "utf8");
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
  assert.ok(proxySrc.includes("no-store, private, must-revalidate"));
});
