import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHead({
  index,
  eyebrow,
  title,
  description,
  action,
  dark = false,
  className,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-3xl">
        <div className="flex items-center gap-3">
          {index && (
            <span className={cn("mono-label", dark ? "text-acid" : "text-violet")}>{index}</span>
          )}
          <span className={cn("h-px w-10", dark ? "bg-paper/40" : "bg-ink/40")} />
          <span className={cn("mono-label", dark ? "text-paper/60" : "text-ink/60")}>{eyebrow}</span>
        </div>
        <h2 className="display mt-4 text-[clamp(2rem,5vw,4rem)] text-balance">{title}</h2>
        {description && (
          <p className={cn("mt-4 max-w-2xl text-pretty leading-relaxed", dark ? "text-paper/70" : "text-ink/70")}>
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={cn("link-arrow shrink-0", dark ? "text-paper" : "text-ink")}
        >
          {action.label} <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export function IndexTag({ children, tone = "ink" }: { children: React.ReactNode; tone?: "ink" | "acid" | "paper" | "violet" | "ember" }) {
  const tones = {
    ink: "bg-ink text-paper border-ink",
    acid: "bg-acid text-ink border-ink",
    paper: "bg-paper text-ink border-ink",
    violet: "bg-violet text-white border-ink",
    ember: "bg-ember text-ink border-ink",
  };
  return (
    <span className={cn("inline-flex items-center border px-2 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em]", tones[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="dot-grid flex flex-col items-start gap-4 border-2 border-dashed border-ink/40 p-8 md:p-12">
      <span className="mono-label text-violet">Nothing published yet</span>
      <h3 className="display-tight text-2xl md:text-3xl">{title}</h3>
      <p className="max-w-xl text-sm leading-relaxed text-ink/65">{body}</p>
      {href && cta && (
        <Link href={href} className="btn btn-sm">
          {cta} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export function RichText({ body, className }: { body: string | null | undefined; className?: string }) {
  if (!body) return null;
  const blocks = body.split(/\n{2,}/).filter((block) => block.trim().length > 0);
  return (
    <div className={cn("prose-alg text-pretty", className)}>
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (trimmed.startsWith("## ")) {
          return <h2 key={index}>{trimmed.replace(/^##\s+/, "")}</h2>;
        }
        if (trimmed.startsWith("### ")) {
          return <h3 key={index}>{trimmed.replace(/^###\s+/, "")}</h3>;
        }
        if (trimmed.startsWith("- ")) {
          return (
            <ul key={index}>
              {trimmed.split("\n").map((line, lineIndex) => (
                <li key={lineIndex}>{line.replace(/^-\s+/, "")}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="whitespace-pre-line">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  makeHref,
}: {
  page: number;
  pageCount: number;
  makeHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (candidate) => candidate === 1 || candidate === pageCount || Math.abs(candidate - page) <= 1,
  );
  return (
    <nav className="mt-10 flex flex-wrap items-center gap-2" aria-label="Pagination">
      {pages.map((candidate, index) => {
        const previous = pages[index - 1];
        const gap = previous && candidate - previous > 1;
        return (
          <span key={candidate} className="flex items-center gap-2">
            {gap && <span className="px-1 text-ink/40">…</span>}
            <Link
              href={makeHref(candidate)}
              aria-current={candidate === page ? "page" : undefined}
              className={cn(
                "flex h-9 w-9 items-center justify-center border-2 border-ink font-mono text-xs",
                candidate === page ? "bg-ink text-paper" : "bg-paper hover:bg-acid",
              )}
            >
              {candidate}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
