import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Download,
  FileText,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { getEventBySlug, getEventRegistrationFields, registrationState } from "@/lib/queries";
import { getSettings } from "@/lib/site-data";
import { EVENT_MODE_LABELS } from "@/lib/constants";
import {
  absoluteUrl,
  eventTemporalStatus,
  formatDate,
  formatDateTime,
  formatTime,
  initials,
  truncate,
} from "@/lib/utils";
import { IndexTag, RichText, SectionHead } from "@/components/site/Bits";
import { RegisterForm } from "@/components/site/RegisterForm";
import { Marquee } from "@/components/site/Marquee";
import { mergeSeo, seoOverride } from "@/lib/seo";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event not found" };
  const description = truncate(event.tagline || event.description.replace(/[#*_]/g, ""), 170);
  const seo = await seoOverride("event", event.id);
  return mergeSeo(seo, {
    title: event.title,
    description,
    path: `/events/${event.slug}`,
    image: event.bannerUrl,
  });
}

export default async function EventDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const [fields, state, settings] = await Promise.all([
    getEventRegistrationFields(event.id),
    registrationState(event),
    getSettings(),
  ]);

  const temporal = eventTemporalStatus(event.startsAt, event.endsAt);
  const partnerRows = event.partners;
  const deck = event.decks[0] ?? null;
  const totalRegistered = event._count.registrations;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: truncate(event.description.replace(/[#*_]/g, ""), 300),
    startDate: event.startsAt.toISOString(),
    endDate: event.endsAt.toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode:
      event.mode === "ONLINE"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : event.mode === "HYBRID"
          ? "https://schema.org/MixedEventAttendanceMode"
          : "https://schema.org/OfflineEventAttendanceMode",
    location:
      event.mode === "ONLINE"
        ? { "@type": "VirtualLocation", url: absoluteUrl(`/events/${event.slug}`) }
        : {
            "@type": "Place",
            name: event.venue || event.location || "Venue to be announced",
            address: event.location || event.venue || undefined,
          },
    image: event.bannerUrl ? [absoluteUrl(event.bannerUrl)] : undefined,
    organizer: { "@type": "Organization", name: "AlGloryThM", url: absoluteUrl("/") },
    url: absoluteUrl(`/events/${event.slug}`),
  };

  const calendarStart = event.startsAt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendarEnd = event.endsAt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${calendarStart}/${calendarEnd}&details=${encodeURIComponent(absoluteUrl(`/events/${event.slug}`))}&location=${encodeURIComponent(event.venue || event.location || "")}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b-2 border-ink">
        <div className="container-x pt-5">
          <Link href="/events" className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-wider text-ink/55 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All events
          </Link>
        </div>

        <div className="container-x grid gap-8 pb-10 pt-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <IndexTag tone={temporal === "PAST" ? "paper" : "ember"}>{temporal}</IndexTag>
              <IndexTag tone="paper">{EVENT_MODE_LABELS[event.mode]}</IndexTag>
              {event.isFeatured && <IndexTag tone="acid">Featured</IndexTag>}
              {event.domains.slice(0, 2).map((link) => (
                <Link key={link.domainId} href={`/ecosystem#${link.domain.slug}`} className="tag border-ink/40 text-ink/60 hover:border-ink hover:text-ink">
                  {link.domain.name.split(" ")[0]}
                </Link>
              ))}
            </div>
            <h1 className="display mt-5 text-[clamp(2.3rem,6.5vw,5.4rem)] text-balance">{event.title}</h1>
            {event.tagline && <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-ink/65">{event.tagline}</p>}
          </div>

          <div className="relative">
            <div className="border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_#171021]">
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="mono-label text-[0.52rem] text-ink/45">Date</dt>
                  <dd className="mt-1 text-sm font-semibold">{formatDate(event.startsAt)}</dd>
                </div>
                <div>
                  <dt className="mono-label text-[0.52rem] text-ink/45">Time</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {formatTime(event.startsAt)} – {formatTime(event.endsAt)} IST
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="mono-label text-[0.52rem] text-ink/45">Location</dt>
                  <dd className="mt-1 text-sm font-semibold">{event.venue || event.location || "To be announced"}</dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-col gap-2 border-t-2 border-ink/15 pt-4">
                {state.open ? (
                  <a href="#register" className="btn btn-ember w-full">
                    <Ticket className="h-4 w-4" /> Register now
                  </a>
                ) : (
                  <span className="border-2 border-ink/25 bg-bone/50 px-3 py-2 text-center font-mono text-[0.62rem] uppercase tracking-wider text-ink/60">
                    {state.reason}
                  </span>
                )}
                <a href={calendarUrl} target="_blank" rel="noreferrer noopener" className="btn btn-sm w-full">
                  <CalendarDays className="h-3.5 w-3.5" /> Add to calendar
                </a>
                {deck && (
                  <a href={deck.fileUrl} download={deck.fileName} className="btn btn-sm w-full">
                    <FileText className="h-3.5 w-3.5" /> Sponsorship deck
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Banner */}
      <section className="border-b-2 border-ink bg-ink">
        <div className="relative aspect-[16/9] max-h-[560px] w-full overflow-hidden md:aspect-[21/9]">
          {event.bannerUrl ? (
            <Image src={event.bannerUrl} alt={event.title} fill priority sizes="100vw" className="object-cover" />
          ) : (
            <div className="grid-lines flex h-full items-center justify-center bg-lilac">
              <span className="display px-6 text-center text-[clamp(2rem,7vw,6rem)] text-ink/25">{event.title}</span>
            </div>
          )}
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-12 py-12 md:py-16 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-6 border-b-2 border-ink pb-6">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-violet" />
                <span className="font-mono text-[0.65rem] uppercase tracking-wider">{formatDate(event.startsAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-violet" />
                <span className="font-mono text-[0.65rem] uppercase tracking-wider">
                  {formatDateTime(event.startsAt)} IST
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-violet" />
                <span className="font-mono text-[0.65rem] uppercase tracking-wider">
                  {event.venue || event.location || "To be announced"}
                </span>
              </div>
              {event.capacity && (
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-violet" />
                  <span className="font-mono text-[0.65rem] uppercase tracking-wider">
                    {state.seatsLeft !== null ? `${state.seatsLeft} of ${event.capacity} seats left` : `Capacity ${event.capacity}`}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-8">
              <h2 className="display text-[clamp(1.7rem,3.5vw,2.6rem)]">About this event</h2>
              <RichText body={event.description} className="mt-4 max-w-2xl" />
            </div>

            {event.agenda.length > 0 && (
              <div className="mt-14">
                <SectionHead index="01" eyebrow="Run of show" title="Agenda" />
                <ol className="mt-6 border-t-2 border-ink">
                  {event.agenda.map((item, index) => (
                    <li key={item.id} className="grid grid-cols-[auto_1fr] gap-4 border-b border-ink/25 py-5 md:grid-cols-[120px_1fr_auto] md:items-baseline">
                      <span className="font-mono text-[0.7rem] uppercase tracking-wider text-violet">{item.timeLabel}</span>
                      <div>
                        <p className="font-semibold">{item.title}</p>
                        {item.description && <p className="mt-1 text-sm leading-relaxed text-ink/60">{item.description}</p>}
                      </div>
                      <span className="hidden font-mono text-[0.6rem] text-ink/30 md:block">{String(index + 1).padStart(2, "0")}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {event.speakers.length > 0 && (
              <div className="mt-14">
                <SectionHead index="02" eyebrow="Voices" title="Speakers" />
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {event.speakers.map((speaker) => (
                    <div key={speaker.id} className="flex gap-4 border-2 border-ink bg-paper p-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-lilac">
                        {speaker.photoUrl ? (
                          <Image src={speaker.photoUrl} alt={speaker.name} fill sizes="64px" className="object-cover" />
                        ) : (
                          <span className="display flex h-full items-center justify-center text-xl text-ink/30">
                            {initials(speaker.name)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold leading-tight">{speaker.name}</p>
                        <p className="mt-0.5 text-xs text-ink/55">
                          {[speaker.title, speaker.organization].filter(Boolean).join(", ")}
                        </p>
                        {speaker.bio && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/55">{speaker.bio}</p>}
                        {speaker.linkedinUrl && (
                          <a href={speaker.linkedinUrl} target="_blank" rel="noreferrer noopener" className="mt-1 inline-flex items-center gap-1 font-mono text-[0.55rem] uppercase text-violet">
                            LinkedIn <ArrowUpRight className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {partnerRows.length > 0 && (
              <div className="mt-14">
                <SectionHead index="03" eyebrow="Collaboration" title="Partners & sponsors" />
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {partnerRows.map((link) => (
                    <a
                      key={link.id}
                      href={link.partner.websiteUrl || undefined}
                      target={link.partner.websiteUrl ? "_blank" : undefined}
                      rel="noreferrer noopener"
                      className="flex h-24 flex-col items-center justify-center border-2 border-ink bg-paper p-3 text-center"
                    >
                      {link.partner.logoUrl ? (
                        <div className="relative h-10 w-full">
                          <Image src={link.partner.logoUrl} alt={link.partner.name} fill sizes="180px" className="object-contain" />
                        </div>
                      ) : (
                        <span className="display-tight text-base uppercase">{link.partner.name}</span>
                      )}
                      <span className="mono-label mt-2 text-[0.48rem] text-ink/40">{link.tier}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {event.faqs.length > 0 && (
              <div className="mt-14">
                <SectionHead index="04" eyebrow="Details" title="FAQs" />
                <div className="mt-6 divide-y-2 divide-ink border-y-2 border-ink">
                  {event.faqs.map((faq) => (
                    <details key={faq.id} className="group py-4">
                      <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold marker:content-none">
                        {faq.question}
                        <span className="relative h-4 w-4 shrink-0">
                          <span className="absolute left-0 top-1/2 h-[2px] w-4 -translate-y-1/2 bg-ink" />
                          <span className="absolute left-1/2 top-0 h-4 w-[2px] -translate-x-1/2 bg-ink transition-transform group-open:scale-y-0" />
                        </span>
                      </summary>
                      <p className="mt-2 max-w-2xl pr-8 text-sm leading-relaxed text-ink/65">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {event.gallery.length > 0 && (
              <div className="mt-14">
                <SectionHead index="05" eyebrow="Archive" title="Gallery" />
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {event.gallery.map((image) => (
                    <div key={image.id} className="relative aspect-square overflow-hidden border-2 border-ink">
                      <Image src={image.url} alt={image.altText || event.title} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-32 lg:self-start">
            <div className="border-2 border-ink bg-ink p-5 text-paper">
              <p className="mono-label text-acid">Registration</p>
              <p className="display-tight mt-2 text-2xl uppercase">
                {state.open ? "Seats are open" : temporal === "PAST" ? "Event complete" : "Closed"}
              </p>
              <ul className="mt-4 space-y-2 text-[0.78rem] text-paper/70">
                <li className="flex justify-between gap-3 border-b border-paper/15 pb-2">
                  <span>Status</span>
                  <span className="font-mono text-[0.62rem] uppercase">{event.registrationStatus}</span>
                </li>
                <li className="flex justify-between gap-3 border-b border-paper/15 pb-2">
                  <span>Approval</span>
                  <span className="font-mono text-[0.62rem] uppercase">{event.approvalRequired ? "Manual review" : "Automatic"}</span>
                </li>
                <li className="flex justify-between gap-3 border-b border-paper/15 pb-2">
                  <span>Closes</span>
                  <span className="font-mono text-[0.62rem] uppercase">
                    {event.registrationClosesAt ? formatDate(event.registrationClosesAt) : "See status"}
                  </span>
                </li>
                <li className="flex justify-between gap-3">
                  <span>Registered</span>
                  <span className="font-mono text-[0.62rem] uppercase">{totalRegistered}</span>
                </li>
              </ul>
              {state.open ? (
                <a href="#register" className="btn btn-acid mt-5 w-full">
                  Start registration <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <p className="mt-5 border border-paper/25 p-3 text-xs leading-relaxed text-paper/60">{state.reason}</p>
              )}
            </div>

            {deck && (
              <a
                href={deck.fileUrl}
                download={deck.fileName}
                className="mt-4 flex items-center gap-3 border-2 border-ink bg-paper p-4 hover:bg-acid/30"
              >
                <Download className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold text-sm">{deck.title}</p>
                  <p className="mono-label mt-0.5 text-[0.5rem] text-ink/45">PDF · V{deck.version}</p>
                </div>
              </a>
            )}

            <div className="mt-4 border-2 border-ink bg-lilac p-4">
              <p className="mono-label text-[0.52rem]">Need help?</p>
              <p className="mt-1 text-sm">Contact the organising team for registration support.</p>
              <Link href="/contact" className="link-arrow mt-2 inline-flex text-[0.62rem]">
                Contact <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Registration form */}
      <section id="register" className="scroll-mt-28 border-b-2 border-ink bg-bone/40">
        <div className="container-x grid gap-10 py-14 md:py-18 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mono-label text-violet">Register</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.5vw,3.4rem)]">
              Save your<br />
              <span className="text-violet">seat.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/65">
              Registration is validated on the server, capacity is enforced transactionally, and duplicate email
              registrations are blocked for each event.
            </p>
            <ul className="mt-6 space-y-2 font-mono text-[0.65rem] uppercase tracking-wider text-ink/55">
              <li>→ Confirmation ID issued instantly</li>
              <li>→ {event.approvalRequired ? "Organiser approval required" : "Automatic confirmation"}</li>
              <li>→ Participant data stays private</li>
            </ul>
          </div>
          <div className="border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_#171021] md:p-7">
            {temporal === "PAST" ? (
              <div className="border-2 border-ink/20 bg-bone p-5">
                <p className="mono-label text-ink/50">Registration closed</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">
                  This event has already taken place. Browse upcoming events for the next opportunity.
                </p>
                <Link href="/events" className="btn btn-sm mt-4">Upcoming events</Link>
              </div>
            ) : (
              <RegisterForm eventSlug={event.slug} fields={fields} disabled={!state.open} disabledReason={state.reason} />
            )}
          </div>
        </div>
      </section>

      <Marquee
        items={[settings["site.tagline"] || "AlGloryThM — build loud, learn in public, ship together", event.title]}
        color="violet"
      />
    </>
  );
}
