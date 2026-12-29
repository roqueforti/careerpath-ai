"use client";

import React, { useEffect, useRef, useState } from "react";

export function GoogleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export function mapGoogleOAuthErrorParam(errorParam: string | null): string | null {
  switch (errorParam) {
    case "google_not_configured":
      return "Login Google belum aktif di server. Pastikan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET sudah diisi pada environment aplikasi.";
    case "google_cancelled":
      return "Proses masuk dengan Google dibatalkan.";
    case "google_state_invalid":
      return "Sesi validasi OAuth kedaluwarsa atau tidak cocok. Silakan klik Masuk dengan Google lagi.";
    case "google_token_exchange_failed":
    case "google_missing_id_token":
    case "google_token_unverified":
      return "Google gagal memverifikasi identitas akun Anda. Periksa konfigurasi Redirect URI atau coba lagi.";
    case "google_account_rejected":
      return "Akun ini tidak diizinkan masuk melalui Google Sign-In.";
    case "google_failed":
      return "Terjadi gangguan saat memproses respons autentikasi Google.";
    default:
      return null;
  }
}

interface GoogleSignInButtonProps {
  source: "login" | "register";
  label: string;
  nextPath?: string | null;
  educationLevel?: string;
  onError: (message: string) => void;
}

interface GoogleOAuthPopupMessage {
  type?: string;
  ok?: boolean;
  redirectTo?: string;
  error?: string;
}

export function GoogleSignInButton({
  source,
  label,
  nextPath,
  educationLevel = "MAHASISWA",
  onError,
}: GoogleSignInButtonProps) {
  const [redirecting, setRedirecting] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  function openCenteredPopup(): Window | null {
    const width = 480;
    const height = 640;
    const dualScreenLeft = window.screenLeft ?? window.screenX ?? 0;
    const dualScreenTop = window.screenTop ?? window.screenY ?? 0;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || screen.width;
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight || screen.height;
    const left = Math.max(0, Math.round(dualScreenLeft + (viewportWidth - width) / 2));
    const top = Math.max(0, Math.round(dualScreenTop + (viewportHeight - height) / 2));

    const popup = window.open(
      "about:blank",
      "careerpath-google-oauth",
      `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );

    if (popup) {
      try {
        const doc = popup.document;
        doc.title = "Pilih Akun Google - Kutub";
        const body = doc.body;
        if (body) {
          body.style.margin = "0";
          body.style.fontFamily = "system-ui, -apple-system, sans-serif";
          body.style.background = "#09111F";
          body.style.color = "#fff";
          body.style.display = "flex";
          body.style.alignItems = "center";
          body.style.justifyContent = "center";
          body.style.minHeight = "100vh";
          body.style.textAlign = "center";
          const msg = doc.createElement("p");
          msg.style.fontSize = "13px";
          msg.style.color = "rgba(255,255,255,0.78)";
          msg.textContent = "Membuka pemilihan akun Google…";
          body.replaceChildren(msg);
        }
      } catch {
        // Ignore if popup document cannot be styled before cross-origin navigation
      }
    }

    return popup;
  }

  async function handleClick() {
    if (redirecting) return;
    setRedirecting(true);
    cleanupRef.current?.();

    // Open synchronously inside click handler so browser popup blockers allow it
    const popup = openCenteredPopup();

    try {
      const statusRes = await fetch("/api/auth/google", { cache: "no-store" });
      const statusJson = (await statusRes.json()) as { configured?: boolean };

      if (!statusRes.ok || !statusJson.configured) {
        if (popup && !popup.closed) popup.close();
        setRedirecting(false);
        onError(
          "Login Google belum dikonfigurasi pada server (GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum disetel)."
        );
        return;
      }

      const startUrl = new URL("/api/auth/google/start", window.location.origin);
      startUrl.searchParams.set("source", source);
      startUrl.searchParams.set("platform", "web");
      startUrl.searchParams.set("educationLevel", educationLevel);
      if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
        startUrl.searchParams.set("next", nextPath);
      }

      if (!popup || popup.closed) {
        // Popup blocked by browser: gracefully fall back to standard full-page OAuth
        window.location.assign(startUrl.toString());
        return;
      }

      startUrl.searchParams.set("display", "popup");

      let settled = false;
      let pollTimer: number | null = null;
      let channel: BroadcastChannel | null = null;

      const teardown = () => {
        window.removeEventListener("message", onWindowMessage);
        if (pollTimer !== null) {
          window.clearInterval(pollTimer);
          pollTimer = null;
        }
        if (channel) {
          channel.close();
          channel = null;
        }
      };

      const finish = (payload: GoogleOAuthPopupMessage) => {
        if (settled || payload?.type !== "careerpath:google-oauth") return;
        settled = true;
        teardown();
        cleanupRef.current = null;
        try {
          if (!popup.closed) popup.close();
        } catch {
          // Ignore cross-origin close error
        }
        if (payload.ok && payload.redirectTo) {
          window.location.assign(payload.redirectTo);
          return;
        }
        setRedirecting(false);
        onError(
          mapGoogleOAuthErrorParam(payload.error || "google_failed") ||
            "Proses masuk dengan Google belum selesai."
        );
      };

      const onWindowMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        finish(event.data as GoogleOAuthPopupMessage);
      };

      window.addEventListener("message", onWindowMessage);
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("careerpath-google-oauth");
        channel.onmessage = (event) => finish(event.data as GoogleOAuthPopupMessage);
      }

      pollTimer = window.setInterval(() => {
        if (settled) return;
        if (popup.closed) {
          window.setTimeout(() => {
            if (!settled) {
              settled = true;
              teardown();
              cleanupRef.current = null;
              setRedirecting(false);
            }
          }, 300);
        }
      }, 350);

      cleanupRef.current = teardown;
      popup.location.replace(startUrl.toString());
    } catch {
      if (popup && !popup.closed) popup.close();
      cleanupRef.current?.();
      cleanupRef.current = null;
      setRedirecting(false);
      onError("Gagal memeriksa kesiapan layanan Google OAuth. Periksa koneksi Anda.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={redirecting}
      className="w-full h-11 inline-flex items-center justify-center gap-3 rounded-xl border border-white/20 bg-[#101D36]/90 px-4 text-xs font-semibold text-white hover:bg-[#162747] hover:border-white/35 disabled:opacity-60 transition-colors cursor-pointer"
    >
      <GoogleIcon className="h-4 w-4" />
      <span>{redirecting ? "Memilih akun di pop-up Google…" : label}</span>
    </button>
  );
}
