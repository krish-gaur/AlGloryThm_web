"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] unhandled error", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center px-4">
      <div className="mx-auto w-full max-w-xl border-2 border-ink bg-paper p-8 shadow-[8px_8px_0_0_#171021]">
        <p className="mono-label text-violet">Something broke</p>
        <h1 className="display mt-3 text-4xl">Unexpected error</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/65">
          The request could not be completed. No private data was exposed. Try again, or return to the homepage.
        </p>
        {error.digest && <p className="mt-3 font-mono text-[0.6rem] text-ink/40">Reference: {error.digest}</p>}
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
          <Link href="/" className="btn">Home</Link>
        </div>
      </div>
    </div>
  );
}
