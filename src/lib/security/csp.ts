const SAFE_NONCE_PATTERN = /^[A-Za-z0-9+/=_-]{16,64}$/;

/**
 * Generates a cryptographically strong 128-bit Base64 nonce using Web Crypto APIs,
 * compatible with both Edge Runtime (Proxy) and Node.js Route Handlers.
 */
export function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Sanitizes an incoming nonce header value before embedding inside HTML attributes
 * or CSP headers, falling back to a freshly generated nonce if invalid.
 */
export function resolveSafeNonce(candidate: string | null | undefined): string {
  const trimmed = candidate?.trim() || "";
  if (SAFE_NONCE_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return generateCspNonce();
}

/**
 * Builds a strict per-request Content-Security-Policy for HTML documents.
 * Uses nonce + 'strict-dynamic' (zero 'unsafe-inline' scripts, zero production 'unsafe-eval').
 */
export function buildStrictDocumentCsp(
  nonce: string,
  isDev = process.env.NODE_ENV === "development"
): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://lh3.googleusercontent.com https://*.googleusercontent.com https://images.unsplash.com",
    "font-src 'self' data:",
    isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
    "media-src 'self'",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "frame-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  return `${directives.join("; ")};`;
}

export const STRICT_API_CSP =
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none';";

export interface SecurityHeaderOptions {
  isApi?: boolean;
  nonce?: string;
  isDev?: boolean;
  isPrivate?: boolean;
}

/**
 * Applies defense-in-depth HTTP security headers alongside Content-Security-Policy.
 */
export function applySecurityHeaders(
  headers: Headers,
  options: SecurityHeaderOptions = {}
): void {
  const isDev = options.isDev ?? process.env.NODE_ENV === "development";

  if (options.isApi) {
    headers.set("Content-Security-Policy", STRICT_API_CSP);
  } else if (options.nonce) {
    headers.set("Content-Security-Policy", buildStrictDocumentCsp(options.nonce, isDev));
  }

  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=(), interest-cohort=()"
  );
  headers.set("X-DNS-Prefetch-Control", "off");
  headers.set("X-Permitted-Cross-Domain-Policies", "none");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");

  if (!options.isApi) {
    headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  }

  if (!isDev) {
    headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }

  if (options.isPrivate) {
    headers.set("Cache-Control", "no-store, private, must-revalidate");
    headers.set("Pragma", "no-cache");
  }
}
