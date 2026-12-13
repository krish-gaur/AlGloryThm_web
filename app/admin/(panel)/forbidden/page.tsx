import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Access denied — AlGloryThM Admin",
  robots: { index: false, follow: false },
};

export default function AdminForbiddenPage() {
  return (
    <div className="mx-auto max-w-xl py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-ink bg-ember/20">
        <ShieldAlert className="h-7 w-7" />
      </span>
      <h1 className="display mt-5 text-3xl">This area is not available to your role.</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink/60">
        Your account is signed in, but it does not have the permission required for this module. Ask a Super Admin to
        review the permission matrix if you believe this is a mistake.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/admin" className="btn btn-primary">Back to dashboard</Link>
        <Link href="/" className="btn">View public site</Link>
      </div>
    </div>
  );
}
