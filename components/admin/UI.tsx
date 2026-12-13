import Link from "next/link";
import { AlertCircle, CheckCircle2, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  action,
  secondary,
}: {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="display text-[clamp(1.8rem,3vw,2.6rem)]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/60">{description}</p>}
      </div>
      {(action || secondary) && (
        <div className="flex shrink-0 flex-wrap gap-2">
          {secondary && (
            <Link href={secondary.href} className="btn btn-sm">
              {secondary.label}
            </Link>
          )}
          {action && (
            <Link href={action.href} className="btn btn-sm btn-primary">
              {action.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export function Flash({ ok, message }: { ok?: string | null; message?: string | null }) {
  if (!ok && !message) return null;
  const isError = Boolean(message);
  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "mb-5 flex items-start gap-2 border-2 border-ink p-3 text-sm",
        isError ? "bg-ember/15" : "bg-acid/40",
      )}
    >
      {isError ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
      <span>{message || ok?.replace(/-/g, " ")}</span>
    </div>
  );
}

export function Card({
  title,
  description,
  children,
  action,
  className,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("admin-card", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink px-4 py-3">
          <div>
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-ink/55">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  href,
  tone = "paper",
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
  tone?: "paper" | "acid" | "violet" | "ember" | "lilac";
}) {
  const tones = {
    paper: "bg-paper",
    acid: "bg-acid",
    violet: "bg-violet text-white",
    ember: "bg-ember",
    lilac: "bg-lilac",
  };
  const inner = (
    <>
      <p className={cn("mono-label text-[0.5rem]", tone === "violet" ? "text-white/60" : "text-ink/45")}>{label}</p>
      <p className="display-tight mt-2 text-3xl">{value}</p>
      {hint && <p className={cn("mt-1 text-[0.65rem]", tone === "violet" ? "text-white/60" : "text-ink/50")}>{hint}</p>}
    </>
  );
  const classes = cn("block border-2 border-ink p-4 shadow-[3px_3px_0_0_#171021]", tones[tone]);
  if (href) {
    return (
      <Link href={href} className={cn(classes, "transition-transform hover:-translate-y-0.5")}>
        {inner}
      </Link>
    );
  }
  return <div className={classes}>{inner}</div>;
}

export function EmptyTable({ message, action }: { message: string; action?: { label: string; href: string } }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Inbox className="h-7 w-7 text-ink/25" />
      <p className="max-w-md text-sm text-ink/55">{message}</p>
      {action && <Link href={action.href} className="btn btn-sm">{action.label}</Link>}
    </div>
  );
}

const PILL_TONES: Record<string, string> = {
  PUBLISHED: "bg-acid/60 text-ink",
  APPROVED: "bg-acid/60 text-ink",
  ACTIVE: "bg-acid/60 text-ink",
  OPEN: "bg-acid/60 text-ink",
  WON: "bg-acid/60 text-ink",
  DRAFT: "bg-bone text-ink/60",
  PENDING: "bg-sky/60 text-ink",
  NEW: "bg-sky/60 text-ink",
  ARCHIVED: "bg-bone text-ink/50",
  CLOSED: "bg-bone text-ink/60",
  PAUSED: "bg-lilac/70 text-ink",
  REJECTED: "bg-ember/25 text-ink",
  LOST: "bg-ember/25 text-ink",
  CANCELLED: "bg-ember/20 text-ink/60",
  CHECKED_IN: "bg-violet text-white",
  NEGOTIATION: "bg-lilac/70 text-ink",
  CONTACTED: "bg-sky/50 text-ink",
  MEETING_SCHEDULED: "bg-sky/70 text-ink",
  PROPOSAL_SHARED: "bg-lilac/60 text-ink",
  WAITLISTED: "bg-lilac/70 text-ink",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={cn("pill", PILL_TONES[status] ?? "bg-bone text-ink/60")}>{status.replace(/_/g, " ")}</span>
  );
}

export function FieldRow({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[0.68rem] text-ink/50">{hint}</p>}
    </div>
  );
}
