import Link from "next/link";
import { Logo } from "@/components/site/Logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center overflow-hidden">
      <div className="grid-lines absolute inset-0" aria-hidden="true" />
      <div className="container-x relative py-20">
        <div className="max-w-3xl border-2 border-ink bg-paper p-6 shadow-[10px_10px_0_0_#171021] md:p-12">
          <Logo />
          <p className="mono-label mt-10 text-violet">Error / 404</p>
          <h1 className="display mt-3 text-[clamp(3rem,10vw,7rem)]">
            Page
            <br />
            <span className="outlined">not found.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/65">
            The page you are looking for has moved, been unpublished, or never existed. Published content is always
            listed in the navigation.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">Back home</Link>
            <Link href="/events" className="btn">Browse events</Link>
            <Link href="/announcements" className="btn">Announcements</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
