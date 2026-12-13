import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, MapPin, Video } from "lucide-react";
import { getPublishedEvents } from "@/lib/queries";
import { EventCard } from "@/components/site/Cards";
import { EmptyState, IndexTag } from "@/components/site/Bits";
import { Marquee } from "@/components/site/Marquee";
import { cn, eventTemporalStatus, formatDate } from "@/lib/utils";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming, ongoing and past AlGloryThM sessions, workshops, meetups and flagship technology events. Register directly from each event page.",
  alternates: { canonical: "/events" },
  openGraph: { title: "AlGloryThM Events", url: absoluteUrl("/events") },
};

const VIEWS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "ongoing", label: "Ongoing" },
  { key: "featured", label: "Featured" },
  { key: "past", label: "Past" },
  { key: "all", label: "All" },
] as const;

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const params = await searchParams;
  const view = VIEWS.some((item) => item.key === params.view) ? params.view : "upcoming";
  const events = await getPublishedEvents();
  const now = new Date();

  const filtered = events.filter((event) => {
    const temporal = eventTemporalStatus(event.startsAt, event.endsAt, now);
    if (view === "upcoming") return temporal === "UPCOMING";
    if (view === "ongoing") return temporal === "ONGOING";
    if (view === "past") return temporal === "PAST";
    if (view === "featured") return event.isFeatured;
    return true;
  });

  const counts = {
    upcoming: events.filter((event) => eventTemporalStatus(event.startsAt, event.endsAt, now) === "UPCOMING").length,
    ongoing: events.filter((event) => eventTemporalStatus(event.startsAt, event.endsAt, now) === "ONGOING").length,
    featured: events.filter((event) => event.isFeatured).length,
    past: events.filter((event) => eventTemporalStatus(event.startsAt, event.endsAt, now) === "PAST").length,
    all: events.length,
  };

  const next = [...events]
    .filter((event) => event.endsAt >= now)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0];

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="grid-lines absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-14 md:py-18">
          <div className="flex items-center gap-3">
            <IndexTag tone="ember">Events</IndexTag>
            <span className="mono-label text-[0.55rem] text-ink/50">Programme / live calendar</span>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <h1 className="display text-[clamp(2.8rem,8.5vw,6.8rem)]">
              Show up.
              <br />
              <span className="text-violet">Build</span> something.
            </h1>
            <div>
              <p className="text-pretty leading-relaxed text-ink/70">
                Every event page carries the full agenda, speakers, partners and registration flow. Capacity and
                deadlines are enforced by the platform.
              </p>
              {next && (
                <div className="mt-5 border-2 border-ink bg-ink p-4 text-paper">
                  <p className="mono-label text-acid">Next up</p>
                  <Link href={`/events/${next.slug}`} className="display-tight mt-1 block text-xl uppercase hover:text-acid">
                    {next.title}
                  </Link>
                  <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-wider text-paper/60">
                    {formatDate(next.startsAt)} · {next.venue || next.location || "Details on event page"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Marquee
        items={["Workshops", "Meetups", "Flagship events", "Sessions", "Hackdays", "Knowledge transfer"]}
        color="ink"
      />

      <section className="border-b-2 border-ink">
        <div className="container-x py-10 md:py-14">
          <div className="hide-scrollbar flex gap-0 overflow-x-auto border-2 border-ink">
            {VIEWS.map((item) => (
              <Link
                key={item.key}
                href={`/events?view=${item.key}`}
                scroll={false}
                className={cn(
                  "flex shrink-0 items-center gap-2 border-r-2 border-ink px-4 py-3 font-mono text-[0.66rem] uppercase tracking-[0.08em] transition-colors last:border-r-0",
                  view === item.key ? "bg-ink text-paper" : "bg-paper hover:bg-acid/40",
                )}
              >
                {item.label}
                <span className={cn("text-[0.55rem]", view === item.key ? "text-paper/50" : "text-ink/40")}>
                  {String(counts[item.key as keyof typeof counts]).padStart(2, "0")}
                </span>
              </Link>
            ))}
          </div>

          {filtered.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((event, index) => (
                <EventCard key={event.id} event={event} index={index} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title={`No ${view} events right now`}
                body="The calendar is managed from the admin panel. Published events appear here immediately, with registration opening and closing dates enforced automatically."
                href="/announcements"
                cta="Check announcements"
              />
            </div>
          )}
        </div>
      </section>

      <section className="bg-bone/40">
        <div className="container-x grid gap-6 py-12 md:grid-cols-3">
          {[
            { icon: CalendarDays, title: "Deadlines enforced", body: "Registration windows close automatically at the configured time." },
            { icon: MapPin, title: "Clear logistics", body: "Venue, mode and timings are published on every event page." },
            { icon: Video, title: "Online and hybrid", body: "Remote sessions are labelled and linked where applicable." },
          ].map((item) => (
            <div key={item.title} className="flex gap-3">
              <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink/60">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
