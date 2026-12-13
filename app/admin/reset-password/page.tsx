import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/admin/PasswordForms";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_#171021] md:p-8">
        <p className="mono-label text-violet">Account recovery</p>
        <h1 className="display mt-3 text-3xl">Set a new password</h1>
        {token ? (
          <div className="mt-6">
            <ResetPasswordForm token={token} />
          </div>
        ) : (
          <div className="mt-6 border-2 border-ink/20 bg-bone/60 p-4 text-sm">
            <p>This page requires a valid reset token.</p>
            <Link href="/admin/forgot-password" className="btn btn-sm mt-4">Request a new link</Link>
          </div>
        )}
      </div>
    </main>
  );
}
