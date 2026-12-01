import { getJwtSecret } from "./jwt-secret";

export interface EdgeSessionPayload {
  id: string;
  role: "STUDENT" | "MENTOR" | "INSTITUTION_ADMIN" | "PLATFORM_ADMIN";
  onboardingCompleted?: boolean;
  emailVerified?: boolean;
  sessionId?: string;
  exp?: number;
}

function base64UrlDecodeToUint8Array(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Verifies HS256 JWT signature and expiration using Web Crypto so it safely runs in Next.js Proxy.
 */
export async function verifySessionTokenEdge(
  token: string
): Promise<EdgeSessionPayload | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const headerJson = JSON.parse(
      new TextDecoder().decode(base64UrlDecodeToUint8Array(encodedHeader))
    );
    if (headerJson?.alg !== "HS256") return null;

    const secret = getJwtSecret();
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const data = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);
    const signatureBytes = base64UrlDecodeToUint8Array(encodedSignature);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as BufferSource,
      data
    );
    if (!isValid) return null;

    const payload = JSON.parse(
      new TextDecoder().decode(base64UrlDecodeToUint8Array(encodedPayload))
    ) as EdgeSessionPayload;

    if (!payload?.id || !payload?.role) return null;
    if (typeof payload.exp === "number" && Date.now() >= payload.exp * 1000) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
