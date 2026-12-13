import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  variant = "mark",
  className,
  priority = false,
}: {
  variant?: "mark" | "full";
  className?: string;
  priority?: boolean;
}) {
  if (variant === "full") {
    return (
      <Image
        src="/brand/alglorythm-logo.jpeg"
        alt="AlGloryThM — official logo"
        width={520}
        height={520}
        priority={priority}
        className={cn("h-auto w-full", className)}
        sizes="(max-width: 768px) 80vw, 400px"
      />
    );
  }

  return (
    <Link
      href="/"
      aria-label="AlGloryThM home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="relative block h-10 w-10 shrink-0 overflow-hidden border-2 border-ink bg-lilac">
        <Image
          src="/brand/alglorythm-logo.jpeg"
          alt=""
          fill
          priority={priority}
          sizes="40px"
          className="object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="display-tight text-[1.05rem] font-normal tracking-tight">AlGloryThM</span>
        <span className="mono-label mt-1 text-[0.5rem] opacity-60">Technology community</span>
      </span>
    </Link>
  );
}
