import "server-only";
import { getEnv, isEmailConfigured } from "@/lib/env";

type EmailInput = { to: string; subject: string; html: string; text?: string };

/**
 * Transactional email through Resend's HTTP API (no SDK dependency).
 * Returns false when email is not configured — callers must not claim delivery.
 */
export async function sendEmail(input: EmailInput): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.warn(`[email] skipped "${input.subject}" — RESEND_API_KEY/EMAIL_FROM not configured`);
    return false;
  }
  const env = getEnv();
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error("[email] provider rejected message", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] delivery failed", error);
    return false;
  }
}

export function resetEmailTemplate(name: string, link: string): string {
  return `
  <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:2px solid #171021">
    <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#6E3BFF">AlGloryThM · Admin</p>
    <h1 style="font-size:24px;margin:8px 0 16px">Reset your password</h1>
    <p>Hi ${name},</p>
    <p>A password reset was requested for your AlGloryThM admin account. This link expires in 60 minutes and can be used once.</p>
    <p style="margin:24px 0">
      <a href="${link}" style="background:#171021;color:#fff;padding:12px 20px;text-decoration:none;display:inline-block">Reset password</a>
    </p>
    <p style="font-size:12px;color:#555">If you did not request this, you can ignore the email. Your password will not change.</p>
  </div>`;
}
