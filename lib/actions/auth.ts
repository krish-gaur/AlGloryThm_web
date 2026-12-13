"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { hashPassword, passwordProblem, randomToken, sha256, verifyPassword } from "@/lib/auth/crypto";
import { createSession, destroySession } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { assertSameOrigin, enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema } from "@/lib/validation";
import { resetEmailTemplate, sendEmail } from "@/lib/email";
import { absoluteUrl } from "@/lib/utils";
import type { AuthState } from "@/lib/form-state";

function safeNext(value: unknown): string {
  if (typeof value !== "string") return "/admin";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/admin";
  if (value.startsWith("/admin/login")) return "/admin";
  return value;
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: "Enter a valid email and password." };
  }

  try {
    await assertSameOrigin();
    await enforceRateLimit("login", 8, 900);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return { status: "error", message: `Too many sign-in attempts. Try again in ${error.retryAfterSeconds} seconds.` };
    }
    return { status: "error", message: "Request rejected." };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const generic = "Invalid email or password.";

  if (!user || !user.passwordHash) {
    // Constant-ish work to avoid trivial account enumeration by timing.
    verifyPassword(parsed.data.password, "scrypt$16384$8$1$00$00");
    return { status: "error", message: generic };
  }
  if (!user.isActive) return { status: "error", message: "This account is disabled." };
  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    await recordAudit({
      actor: null,
      action: "auth.login.failed",
      entityType: "User",
      entityId: user.id,
      summary: `Failed sign-in for ${user.email}`,
    });
    return { status: "error", message: generic };
  }

  await createSession(user.id);
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await recordAudit({
    actor: { id: user.id, email: user.email },
    action: "auth.login",
    entityType: "User",
    entityId: user.id,
    summary: `${user.email} signed in`,
  });

  redirect(safeNext(parsed.data.next));
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/admin/login?ok=signed-out");
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { status: "error", message: "Enter a valid email address." };

  try {
    await assertSameOrigin();
    await enforceRateLimit("password-reset", 5, 3600);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return { status: "error", message: `Too many requests. Try again in ${error.retryAfterSeconds} seconds.` };
    }
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (user && user.isActive) {
    const token = randomToken(32);
    await db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await db.passwordResetToken.create({
      data: {
        tokenHash: sha256(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const link = absoluteUrl(`/admin/reset-password?token=${encodeURIComponent(token)}`);
    const delivered = await sendEmail({
      to: user.email,
      subject: "Reset your AlGloryThM admin password",
      html: resetEmailTemplate(user.name, link),
      text: `Reset your AlGloryThM admin password (valid 60 minutes): ${link}`,
    });
    if (!delivered) {
      console.warn(
        `[auth] password reset requested for ${user.email} but email delivery is not configured. ` +
          "Use `npm run admin:create` or the reset script to recover access.",
      );
    }
    await recordAudit({
      actor: null,
      action: "auth.password_reset.requested",
      entityType: "User",
      entityId: user.id,
      summary: `Password reset requested for ${user.email}`,
    });
  }

  return {
    status: "success",
    message: "If that email belongs to an admin account, a reset link has been sent. The link expires in 60 minutes.",
  };
}

export async function resetPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Invalid reset request." };
  }
  const problem = passwordProblem(parsed.data.password);
  if (problem) return { status: "error", message: problem };

  try {
    await assertSameOrigin();
    await enforceRateLimit("password-reset-submit", 10, 900);
  } catch {
    return { status: "error", message: "Too many attempts. Try again later." };
  }

  const tokenHash = sha256(parsed.data.token);
  const token = await db.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!token || token.usedAt || token.expiresAt.getTime() < Date.now()) {
    return { status: "error", message: "This reset link is invalid or has expired." };
  }

  const user = await db.user.findUnique({ where: { id: token.userId } });
  if (!user) return { status: "error", message: "This reset link is invalid." };

  await db.$transaction(async (tx) => {
    const claimed = await tx.passwordResetToken.updateMany({
      where: { id: token.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) throw new Error("Reset link already used.");
    await tx.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(parsed.data.password) },
    });
    await tx.session.deleteMany({ where: { userId: user.id } });
  });

  await recordAudit({
    actor: null,
    action: "auth.password_reset.completed",
    entityType: "User",
    entityId: user.id,
    summary: `Password reset completed for ${user.email}`,
  });

  redirect("/admin/login?ok=password-reset");
}
