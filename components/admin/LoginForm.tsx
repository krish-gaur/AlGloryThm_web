"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle } from "lucide-react";
import { initialAuthState } from "@/lib/form-state";
import { signIn } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/site/SubmitButton";

export function LoginForm({ next, googleEnabled }: { next?: string; googleEnabled: boolean }) {
  const [state, action] = useActionState(signIn, initialAuthState);

  return (
    <div className="space-y-4">
      {state.status === "error" && (
        <div role="alert" className="flex items-start gap-2 border-2 border-ink bg-ember/15 p-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next ?? "/admin"} />
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className="input"
            placeholder="you@organisation.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="input"
            placeholder="••••••••••••"
          />
        </div>
        <SubmitButton className="btn-primary w-full" pendingLabel="Signing in">
          Sign in
        </SubmitButton>
      </form>

      <div className="flex items-center justify-between gap-3">
        <Link href="/admin/forgot-password" className="font-mono text-[0.58rem] uppercase tracking-wider text-ink/55 underline-offset-4 hover:text-ink hover:underline">
          Forgot password
        </Link>
        {googleEnabled && (
          <a href="/api/auth/google/start" className="font-mono text-[0.58rem] uppercase tracking-wider text-ink/55 hover:text-ink">
            Google sign-in
          </a>
        )}
      </div>

      {googleEnabled ? (
        <a href="/api/auth/google/start" className="btn w-full">
          <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z" />
            <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.8-3.8H1.2v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8l4-3.1Z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5A12 12 0 0 0 1.2 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
          </svg>
          Continue with Google
        </a>
      ) : (
        <p className="border border-ink/20 p-3 text-[0.65rem] leading-relaxed text-ink/45">
          Google sign-in is available when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are configured.
        </p>
      )}
    </div>
  );
}
