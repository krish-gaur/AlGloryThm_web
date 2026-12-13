"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { initialAuthState } from "@/lib/form-state";
import { requestPasswordReset, resetPassword } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/site/SubmitButton";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, initialAuthState);
  return (
    <form action={action} className="space-y-4">
      {state.status === "error" && (
        <div role="alert" className="flex items-start gap-2 border-2 border-ink bg-ember/15 p-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}
        </div>
      )}
      {state.status === "success" && (
        <div role="status" className="flex items-start gap-2 border-2 border-ink bg-acid/40 p-3 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}
        </div>
      )}
      <div>
        <label htmlFor="email" className="field-label">Admin email</label>
        <input id="email" name="email" type="email" required className="input" autoComplete="username" />
      </div>
      <SubmitButton className="btn-primary w-full" pendingLabel="Sending link">Send reset link</SubmitButton>
      <Link href="/admin/login" className="flex items-center justify-center gap-1 font-mono text-[0.6rem] uppercase tracking-wider text-ink/55 hover:text-ink">
        <ArrowLeft className="h-3 w-3" /> Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, initialAuthState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.status === "error" && (
        <div role="alert" className="flex items-start gap-2 border-2 border-ink bg-ember/15 p-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}
        </div>
      )}
      <div>
        <label htmlFor="password" className="field-label">New password</label>
        <input id="password" name="password" type="password" required minLength={12} className="input" autoComplete="new-password" />
        <p className="mt-1 text-xs text-ink/50">At least 12 characters, including a letter and a number.</p>
      </div>
      <SubmitButton className="btn-primary w-full" pendingLabel="Updating">Update password</SubmitButton>
      <Link href="/admin/login" className="flex items-center justify-center gap-1 font-mono text-[0.6rem] uppercase tracking-wider text-ink/55 hover:text-ink">
        <ArrowLeft className="h-3 w-3" /> Back to sign in
      </Link>
    </form>
  );
}
