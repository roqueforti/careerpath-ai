export interface EmailDispatchResult {
  configured: boolean;
  sent: boolean;
  channel: "resend" | "webhook" | "unconfigured";
}

function getAppBaseUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY || process.env.EMAIL_WEBHOOK_URL);
}

/**
 * Dispatches transactional auth emails when an email provider is configured.
 * Fails gracefully if unconfigured or unreachable so user onboarding never crashes.
 */
export async function sendTransactionalEmail(payload: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailDispatchResult> {
  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || "CareerPath <no-reply@careerpath.id>";
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL;

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
          text: payload.text,
        }),
        signal: AbortSignal.timeout(8000),
      });
      return { configured: true, sent: res.ok, channel: "resend" };
    } catch (err) {
      console.error("Resend email dispatch failed:", err);
      return { configured: true, sent: false, channel: "resend" };
    }
  }

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      return { configured: true, sent: res.ok, channel: "webhook" };
    } catch (err) {
      console.error("Webhook email dispatch failed:", err);
      return { configured: true, sent: false, channel: "webhook" };
    }
  }

  return { configured: false, sent: false, channel: "unconfigured" };
}

export function buildVerificationUrl(rawToken: string): string {
  return `${getAppBaseUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
}

export function buildPasswordResetUrl(rawToken: string): string {
  return `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
}
