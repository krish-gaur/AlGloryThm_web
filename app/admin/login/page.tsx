import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import { isGoogleConfigured } from "@/lib/env";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, string> = {
  "google-not-configured": "Google sign-in is not configured on this deployment.",
  "google-state": "Google sign-in could not be verified. Please try again.",
  "google-token": "Google sign-in failed while exchanging credentials.",
  "google-profile": "Google profile could not be read.",
  "google-unverified": "Your Google email is not verified.",
  "not-provisioned": "No active admin account is provisioned for that Google email.",
  google: "Google sign-in failed. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const okMessage =
    params.ok === "signed-out"
      ? "You have been signed out."
      : params.ok === "password-reset"
        ? "Password updated. Sign in with your new password."
        : null;
  const errorMessage = params.error ? ERROR_MESSAGES[params.error] || "Sign-in failed." : null;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r-2 border-ink bg-ink p-10 text-paper lg:flex lg:flex-col lg:justify-between">
        <div className="grid-lines absolute inset-0 opacity-[0.08]" aria-hidden="true" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <Image src="/brand/alglorythm-logo.jpeg" alt="AlGloryThM logo" width={56} height={56} className="h-11 w-11 border border-paper/30 object-contain" />
            <div>
              <p className="display text-2xl leading-none">AlGloryThM</p>
              <p className="mono-label mt-1 text-[0.5rem] text-acid">Admin operating system</p>
            </div>
          </div>
        </div>

        <div className="relative">
          <p className="mono-label text-acid">Restricted access</p>
          <h1 className="display mt-4 text-[clamp(2.8rem,5vw,4.6rem)]">
            Run the
            <br />
            whole
            <br />
            <span className="outlined-paper">ecosystem.</span>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/60">
            Content, events, registrations, partnerships, sponsorship decks, media and permissions — one operational
            surface.
          </p>
        </div>

        <div className="relative flex items-center justify-between border-t border-paper/20 pt-4">
          <p className="mono-label text-[0.5rem] text-paper/40">Authorised staff only</p>
          <Link href="/" className="flex items-center gap-1 font-mono text-[0.58rem] uppercase text-paper/60 hover:text-acid">
            Public site <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </aside>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <Image src="/brand/alglorythm-logo.jpeg" alt="AlGloryThM logo" width={48} height={48} className="h-10 w-10 border-2 border-ink object-contain" />
            <span className="display text-xl">AlGloryThM</span>
          </div>

          <div className="border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_#171021] md:p-8">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-violet" />
              <p className="mono-label text-[0.55rem] text-ink/50">Secure sign in</p>
            </div>
            <h2 className="display mt-3 text-3xl">Admin access</h2>
            <p className="mt-2 text-sm text-ink/60">Use your provisioned AlGloryThM credentials.</p>

            {okMessage && (
              <p role="status" className="mt-4 border-2 border-ink bg-acid/50 p-3 text-sm">
                {okMessage}
              </p>
            )}
            {errorMessage && (
              <p role="alert" className="mt-4 border-2 border-ink bg-ember/15 p-3 text-sm">
                {errorMessage}
              </p>
            )}

            <div className="mt-6">
              <LoginForm next={params.next} googleEnabled={isGoogleConfigured()} />
            </div>
          </div>

          <p className="mt-4 text-center font-mono text-[0.55rem] uppercase tracking-wider text-ink/40">
            No public registration. Access is provisioned by a Super Admin.
          </p>
        </div>
      </main>
    </div>
  );
}
