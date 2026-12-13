import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sha256 } from "@/lib/auth/crypto";
import { getEnv, isGoogleConfigured } from "@/lib/env";
import { createSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { recordAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type GoogleProfile = { sub: string; email?: string; email_verified?: boolean; name?: string; picture?: string };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;

  if (!isGoogleConfigured()) {
    return NextResponse.redirect(new URL("/admin/login?error=google-not-configured", origin));
  }

  const env = getEnv();
  const error = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const expected = cookieStore.get("alg_oauth_state")?.value;
  cookieStore.delete("alg_oauth_state");

  if (error || !code || !state || !expected || sha256(state) !== expected) {
    return NextResponse.redirect(new URL("/admin/login?error=google-state", origin));
  }

  const redirectUri = `${env.APP_URL.replace(/\/$/, "")}/api/auth/google/callback`;

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!tokenResponse.ok) {
      return NextResponse.redirect(new URL("/admin/login?error=google-token", origin));
    }
    const tokens = (await tokenResponse.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return NextResponse.redirect(new URL("/admin/login?error=google-token", origin));
    }

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!profileResponse.ok) {
      return NextResponse.redirect(new URL("/admin/login?error=google-profile", origin));
    }
    const profile = (await profileResponse.json()) as GoogleProfile;

    if (!profile.email || !profile.email_verified) {
      return NextResponse.redirect(new URL("/admin/login?error=google-unverified", origin));
    }

    // Only pre-provisioned, active admin users may sign in with Google.
    const user = await db.user.findUnique({ where: { email: profile.email.toLowerCase() } });
    if (!user || !user.isActive) {
      await recordAudit({
        actor: null,
        action: "auth.google.denied",
        entityType: "User",
        entityId: null,
        summary: `Google sign-in denied for unprovisioned account ${profile.email}`,
      });
      return NextResponse.redirect(new URL("/admin/login?error=not-provisioned", origin));
    }

    await db.user.update({
      where: { id: user.id },
      data: { googleId: profile.sub, lastLoginAt: new Date(), imageUrl: user.imageUrl ?? profile.picture ?? null },
    });
    await createSession(user.id);
    await recordAudit({
      actor: { id: user.id, email: user.email },
      action: "auth.google.login",
      entityType: "User",
      entityId: user.id,
      summary: `${user.email} signed in with Google`,
    });

    return NextResponse.redirect(new URL("/admin", origin));
  } catch (error) {
    console.error("[auth] google callback failed", error);
    return NextResponse.redirect(new URL("/admin/login?error=google", origin));
  }
}
