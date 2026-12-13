import { NextResponse } from "next/server";
import { randomToken, sha256 } from "@/lib/auth/crypto";
import { getEnv, isGoogleConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (!isGoogleConfigured()) {
    return NextResponse.redirect(new URL("/admin/login?error=google-not-configured", url.origin));
  }

  const env = getEnv();
  const state = randomToken(24);
  const redirectUri = `${env.APP_URL.replace(/\/$/, "")}/api/auth/google/callback`;

  const authorize = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorize.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("scope", "openid email profile");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("prompt", "select_account");
  authorize.searchParams.set("access_type", "online");

  const response = NextResponse.redirect(authorize);
  response.cookies.set("alg_oauth_state", sha256(state), {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}
