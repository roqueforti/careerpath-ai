/**
 * Resolves the HMAC signing secret for session JWTs without any hardcoded secret literal.
 * In production, JWT_SECRET must be explicitly configured via environment variables.
 * In non-production environments, an ephemeral per-process secret is generated once and
 * shared via process.env so Proxy and API routes validate the same key.
 */
export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Konfigurasi server tidak lengkap: variabel lingkungan JWT_SECRET wajib disetel di produksi."
    );
  }

  if (!process.env.__CAREERPATH_DEV_JWT_SECRET) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    process.env.__CAREERPATH_DEV_JWT_SECRET = Array.from(bytes, (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  }

  return process.env.__CAREERPATH_DEV_JWT_SECRET;
}
