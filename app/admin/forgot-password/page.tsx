import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/admin/PasswordForms";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_#171021] md:p-8">
        <p className="mono-label text-violet">Account recovery</p>
        <h1 className="display mt-3 text-3xl">Reset password</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">
          Enter the email on your admin account. A single-use link valid for 60 minutes will be sent if the account
          exists.
        </p>
        <div className="mt-6">
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  );
}
