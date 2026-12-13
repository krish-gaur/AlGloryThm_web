import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
  reverse = false,
  color = "ink",
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
  color?: "ink" | "acid" | "paper" | "violet";
}) {
  const palette = {
    ink: "bg-ink text-paper",
    acid: "bg-acid text-ink",
    paper: "bg-paper text-ink",
    violet: "bg-violet text-white",
  }[color];

  const content = (
    <>
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="flex items-center gap-6 px-6">
          <span className="whitespace-nowrap">{item}</span>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="shrink-0">
            <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </>
  );

  return (
    <div className={cn("overflow-hidden border-y-2 border-ink py-2.5", palette, className)}>
      <div
        className={cn(
          "flex w-max font-mono text-[0.7rem] uppercase tracking-[0.18em]",
          reverse ? "animate-marquee-rev" : "animate-marquee",
        )}
      >
        <div className="flex shrink-0">{content}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {content}
        </div>
      </div>
    </div>
  );
}
