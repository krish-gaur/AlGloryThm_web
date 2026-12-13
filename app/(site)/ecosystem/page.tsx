import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { getDomains, getPublishedEvents } from "@/lib/queries";
import { DomainIcon } from "@/components/site/DomainIcon";
import { Marquee } from "@/components/site/Marquee";
import { Reveal } from "@/components/site/Reveal";
import { IndexTag } from "@/components/site/Bits";
import { cn, formatDate } from "@/lib/utils";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Ecosystem",
  description:
    "The eight technology domains AlGloryThM works across: AI and machine learning, agentic automation, cybersecurity, blockchain, software development, cloud and DevOps, data science and emerging technology.",
  alternates: { canonical: "/ecosystem" },
  openGraph: { title: "AlGloryThM Ecosystem", url: absoluteUrl("/ecosystem") },
};

const ACCENT: Record<string, { bg: string; text: string; border: string }> = {
  violet: { bg: "bg-violet", text: "text-white", border: "border-violet" },
  acid: { bg: "bg-acid", text: "text-ink", border: "border-ink" },
  ember: { bg: "bg-ember", text: "text-ink", border: "border-ink" },
  lilac: { bg: "bg-lilac", text: "text-ink", border: "border-ink" },
  sky: { bg: "bg-sky", text: "text-ink", border: "border-ink" },
};

export default async function EcosystemPage() {
  const [domains, events] = await Promise.all([getDomains(), getPublishedEvents()]);
  const eventsByDomain = new Map<string, typeof events>();
  for (const event of events) {
    for (const link of event.domains) {
      const list = eventsByDomain.get(link.domainId) ?? [];
      list.push(event);
      eventsByDomain.set(link.domainId, list);
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AlGloryThM technology ecosystem",
    itemListElement: domains.map((domain, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: domain.name,
      description: domain.description,
      url: absoluteUrl(`/ecosystem#${domain.slug}`),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="dot-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-x relative py-14 md:py-20">
          <div className="flex items-center gap-3">
            <IndexTag tone="acid">Ecosystem</IndexTag>
            <span className="mono-label text-[0.56rem] text-ink/50">Eight domains / one community</span>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <h1 className="display text-[clamp(2.8rem,8.5vw,7rem)]">
              The territory
              <br />
              <span className="outlined">we build in.</span>
            </h1>
            <p className="max-w-md text-pretty leading-relaxed text-ink/70">
              Our ecosystem is intentionally cross-disciplinary. Each domain is a working track for events, sessions and
              community projects — not a marketing label.
            </p>
          </div>
        </div>
      </section>

      <Marquee items={domains.map((domain) => domain.name)} color="acid" reverse />

      <section className="border-b-2 border-ink">
        <div className="container-x py-4">
          <div className="grid gap-0 md:grid-cols-2">
            {domains.map((domain, index) => {
              const accent = ACCENT[domain.accent] ?? ACCENT.lilac!;
              const domainEvents = eventsByDomain.get(domain.id) ?? [];
              return (
                <Reveal key={domain.id} delay={index * 40} className="border-b-2 border-ink md:odd:border-r-2">
                  <article id={domain.slug} className="group scroll-mt-32 p-6 md:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <span className={cn("flex h-12 w-12 items-center justify-center border-2 border-ink", accent.bg, accent.text)}>
                        <DomainIcon name={domain.icon} className="h-6 w-6" />
                      </span>
                      <span className="font-mono text-xs text-ink/35">{String(index + 1).padStart(2, "0")} / 08</span>
                    </div>
                    <h2 className="display-tight mt-6 max-w-lg text-[clamp(1.5rem,2.8vw,2.15rem)] uppercase leading-[1.02]">
                      {domain.name}
                    </h2>
                    <p className="mt-3 max-w-xl text-[0.92rem] leading-relaxed text-ink/65">{domain.description}</p>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <span className="mono-label text-[0.55rem] text-ink/45">
                        {domainEvents.length > 0 ? `${domainEvents.length} linked event${domainEvents.length === 1 ? "" : "s"}` : "Programming in development"}
                      </span>
                      <Link href="/events" className="link-arrow inline-flex text-[0.65rem]">
                        Events <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>

                    {domainEvents.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-ink/15 pt-4">
                        {domainEvents.slice(0, 2).map((event) => (
                          <li key={event.id} className="flex items-baseline justify-between gap-4 text-sm">
                            <Link href={`/events/${event.slug}`} className="hover:text-violet">
                              {event.title}
                            </Link>
                            <span className="shrink-0 font-mono text-[0.6rem] uppercase text-ink/40">{formatDate(event.startsAt)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink bg-ink text-paper">
        <div className="container-x grid gap-8 py-16 md:grid-cols-[1.2fr_0.8fr] md:items-center md:py-20">
          <div>
            <p className="mono-label text-acid">Cross-domain by design</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.6vw,3.8rem)] text-balance">
              The interesting work happens between the tracks.
            </h2>
            <p className="mt-4 max-w-xl text-paper/70">
              Events can be linked to multiple domains. A single session might sit across AI, security and cloud —
              because real systems do.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/events" className="btn btn-acid w-full">
              Explore events <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/partner-with-us" className="btn w-full border-paper bg-transparent text-paper shadow-[4px_4px_0_0_#F3EFE4]">
              Sponsor a track
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="container-x flex items-center gap-4 py-12">
          <Sparkles className="h-6 w-6 text-violet" />
          <p className="max-w-2xl text-sm leading-relaxed text-ink/65">
            Domain descriptions, icons, images and publication status are all managed from the admin panel. Unpublished
            domains are hidden from this page and from event linking.
          </p>
        </div>
      </section>
    </>
  );
}
