import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Asterisk, MoveRight } from "lucide-react";
import { getFeaturedEvents, getUpcomingEvents, getAnnouncements, getDomains, getTeamWithRoles, getPartners } from "@/lib/queries";
import { getHomepageSections, getSettings, sectionMap } from "@/lib/site-data";
import { AnnouncementCard, DomainCard, EventCard, EventRow, PartnerMark, TeamCard } from "@/components/site/Cards";
import { EmptyState, IndexTag, SectionHead } from "@/components/site/Bits";
import { Marquee } from "@/components/site/Marquee";
import { Reveal } from "@/components/site/Reveal";
import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "AlGloryThM — Build loud. Learn in public. Ship together.",
  description:
    "A technology community for builders across AI, cybersecurity, blockchain, software, cloud, data and emerging technology. Events, announcements, ecosystem and partnerships.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [sectionsRaw, settings, featured, upcoming, announcements, domains, team, partners] = await Promise.all([
    getHomepageSections(),
    getSettings(),
    getFeaturedEvents(3),
    getUpcomingEvents(5),
    getAnnouncements(4),
    getDomains(),
    getTeamWithRoles(),
    getPartners(),
  ]);
  const sections = sectionMap(sectionsRaw);
  const hero = sections["hero"];
  const intro = sections["intro"];
  const heroLines = (hero?.heading || "Build loud.\nLearn in public.\nShip together.").split("\n");

  const featuredCards = featured.length > 0 ? featured : upcoming.slice(0, 3);
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AlGloryThM",
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/alglorythm-logo.jpeg"),
    description: settings["seo.defaultDescription"] || "A technology community for builders.",
    sameAs: ["social.linkedin", "social.instagram", "social.x", "social.youtube"]
      .map((key) => settings[key])
      .filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="grid-lines absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-24 -top-24 hidden h-[520px] w-[520px] rounded-full border-[2px] border-ink/10 lg:block" aria-hidden="true" />
        <div className="container-x relative grid gap-10 pb-12 pt-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-6 lg:pb-16 lg:pt-14">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <IndexTag tone="acid">Technology community</IndexTag>
              <span className="mono-label text-[0.58rem] text-ink/50">Multi-domain / Open</span>
            </div>

            <h1 className="display mt-7 text-[clamp(2.9rem,8.2vw,7rem)]">
              {heroLines.map((line, index) => (
                <span key={index} className="block">
                  {index === 1 ? (
                    <span className="relative inline-block">
                      <span className="relative z-10 text-violet">{line}</span>
                      <span className="absolute inset-x-0 bottom-[0.08em] -z-0 h-[0.24em] bg-acid" aria-hidden="true" />
                    </span>
                  ) : index === 2 ? (
                    <span className="outlined">{line}</span>
                  ) : (
                    line
                  )}
                </span>
              ))}
            </h1>

            <div className="mt-7 grid gap-6 border-t-2 border-ink pt-6 sm:grid-cols-[1.5fr_1fr]">
              <p className="max-w-xl text-pretty text-[1.02rem] leading-relaxed text-ink/70">
                {hero?.body ||
                  "AlGloryThM is a community for people who build with technology. We run events, publish what we learn, and connect builders across eight technology domains."}
              </p>
              <div className="flex flex-wrap items-start gap-2.5 sm:justify-end">
                <Link href={hero?.ctaHref || "/events"} className="btn btn-primary">
                  {hero?.ctaLabel || "Explore events"} <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href={hero?.secondaryCtaHref || "/about"} className="btn">
                  {hero?.secondaryCtaLabel || "About the community"}
                </Link>
              </div>
            </div>

            <dl className="mt-8 grid max-w-xl grid-cols-3 divide-x-2 divide-ink border-y-2 border-ink">
              {[
                { label: "Domains", value: String(domains.length).padStart(2, "0") },
                { label: "Events live", value: String(upcoming.length).padStart(2, "0") },
                { label: "Team roles", value: String(team.roles.length).padStart(2, "0") },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-3">
                  <dt className="mono-label text-[0.52rem] text-ink/45">{stat.label}</dt>
                  <dd className="display-tight mt-1 text-3xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Spatial poster stack */}
          <div className="perspective relative hidden min-h-[420px] lg:block" aria-hidden="true">
            <div className="absolute right-4 top-2 w-[78%] rotate-[3.5deg] border-2 border-ink bg-lilac p-3 shadow-[12px_12px_0_0_#171021]">
              <Image
                src="/brand/alglorythm-logo.jpeg"
                alt=""
                width={640}
                height={640}
                priority
                className="h-auto w-full border border-ink/30"
                sizes="420px"
              />
              <div className="mt-2 flex items-center justify-between border-t border-ink/30 pt-2 font-mono text-[0.55rem] uppercase tracking-[0.12em]">
                <span>Official mark</span>
                <span>01 / Identity</span>
              </div>
            </div>

            <div className="absolute -left-2 bottom-24 rotate-[-6deg] border-2 border-ink bg-acid px-3 py-2 shadow-[4px_4px_0_0_#171021]">
              <span className="mono-label text-[0.58rem]">Builders wanted</span>
            </div>

            <div className="absolute bottom-6 right-0 flex w-[62%] rotate-[2deg] items-center gap-3 border-2 border-ink bg-paper p-3 shadow-[6px_6px_0_0_#171021]">
              <Asterisk className="h-8 w-8 shrink-0 text-violet" />
              <div>
                <p className="mono-label text-[0.5rem] text-ink/50">Cross-domain</p>
                <p className="display-tight text-lg leading-none">Eight tracks</p>
              </div>
            </div>

            <svg className="absolute inset-0 -z-10 h-full w-full" viewBox="0 0 400 420" fill="none">
              <circle cx="220" cy="190" r="170" stroke="#171021" strokeOpacity="0.18" strokeDasharray="4 8" />
            </svg>
          </div>
        </div>
      </section>

      <Marquee
        items={["Artificial intelligence", "Agentic automation", "Cybersecurity", "Blockchain", "Software development", "Cloud & DevOps", "Data science", "Emerging tech"]}
        color="ink"
      />

      {/* ── INTRO ────────────────────────────────────────────── */}
      <section className="border-b-2 border-ink bg-paper">
        <div className="container-x grid gap-10 py-16 md:py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="flex items-start gap-4">
              <span className="display text-[3.4rem] leading-none text-violet/25">01</span>
              <div>
                <p className="mono-label text-violet">{intro?.eyebrow || "The community"}</p>
                <h2 className="display mt-3 max-w-md text-[clamp(2rem,4.4vw,3.6rem)] text-balance">
                  {intro?.heading || "A community for people who make things with technology."}
                </h2>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="lg:pt-10">
            <p className="text-pretty text-lg leading-relaxed text-ink/75">
              {intro?.body ||
                "We bring together builders, students, researchers and operators to learn in public, ship real work and grow a durable technology community. Everything we publish and host is managed through one editorial system."}
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { title: "Learn in public", body: "Sessions, write-ups and community knowledge stay open." },
                { title: "Build with intent", body: "Events and programs are designed around real outcomes." },
                { title: "Grow together", body: "Mentorship, collaboration and shared ownership." },
                { title: "Stay accountable", body: "Partners and members see exactly what we publish." },
              ].map((item) => (
                <div key={item.title} className="border-l-2 border-ink pl-3">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/60">{item.body}</p>
                </div>
              ))}
            </div>
            <Link href="/about" className="link-arrow mt-8 inline-flex">
              More about AlGloryThM <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── FEATURED EVENTS ──────────────────────────────────── */}
      <section className="relative border-b-2 border-ink bg-ink text-paper">
        <div className="dot-grid absolute inset-0 opacity-[0.07]" aria-hidden="true" />
        <div className="container-x relative py-16 md:py-20">
          <SectionHead
            index="02"
            eyebrow={sections["featured-events"]?.eyebrow || "On the calendar"}
            title={sections["featured-events"]?.heading || "Flagship experiences"}
            description={sections["featured-events"]?.body || undefined}
            action={{ label: "All events", href: "/events" }}
            dark
          />
          {featuredCards.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featuredCards.map((event, index) => (
                <Reveal key={event.id} delay={index * 80}>
                  <EventCard event={event} index={index} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 border-2 border-dashed border-paper/30 p-8 text-paper/70">
              <p className="mono-label text-acid">No events published</p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/60">
                Event announcements will appear here as soon as the team publishes them. In the meantime, follow the
                announcements feed or partner with us to host the next session.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── UPCOMING LIST ────────────────────────────────────── */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-16 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
            <div>
              <SectionHead
                index="03"
                eyebrow="Programme"
                title={sections["upcoming-events"]?.heading || "What is next"}
                action={{ label: "Full calendar", href: "/events" }}
              />
              <div className="mt-8">
                {upcoming.length > 0 ? (
                  upcoming.map((event, index) => <EventRow key={event.id} event={event} index={index} />)
                ) : (
                  <EmptyState
                    title="The calendar is being prepared"
                    body="New sessions, workshops and meetups are published from the admin panel. Check the announcements feed for updates."
                    href="/announcements"
                    cta="Read announcements"
                  />
                )}
              </div>
            </div>
            <aside className="relative hidden lg:block">
              <div className="sticky top-32 rotate-[1.2deg] border-2 border-ink bg-acid p-6 shadow-[8px_8px_0_0_#171021]">
                <p className="mono-label text-[0.55rem]">Open call</p>
                <p className="display-tight mt-3 text-[2rem] leading-[0.95] uppercase">
                  Bring a session. Host a room. Sponsor a track.
                </p>
                <p className="mt-3 text-sm text-ink/70">
                  Partnerships are managed through a structured inquiry and CRM in the admin platform.
                </p>
                <Link href="/partner-with-us" className="btn btn-primary mt-5 w-full">
                  Start a conversation
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ── ANNOUNCEMENTS ────────────────────────────────────── */}
      <section className="border-b-2 border-ink bg-bone/40">
        <div className="container-x py-16 md:py-20">
          <SectionHead
            index="04"
            eyebrow="Dispatches"
            title={sections["announcements"]?.heading || "From the community"}
            action={{ label: "All announcements", href: "/announcements" }}
          />
          {announcements.length > 0 ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <AnnouncementCard announcement={announcements[0]!} featured />
              </div>
              <div className="grid gap-5 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
                {announcements.slice(1, 4).map((announcement) => (
                  <AnnouncementCard key={announcement.id} announcement={announcement} />
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                title="No announcements yet"
                body="Community news, opportunities and important updates are published here. The feed is managed entirely from the admin panel."
              />
            </div>
          )}
        </div>
      </section>

      {/* ── ECOSYSTEM ────────────────────────────────────────── */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-16 md:py-20">
          <SectionHead
            index="05"
            eyebrow="Ecosystem"
            title={sections["ecosystem"]?.heading || "Eight domains. One ecosystem."}
            description={sections["ecosystem"]?.body || "The technical territory our community works across."}
            action={{ label: "Explore ecosystem", href: "/ecosystem" }}
          />
          <div className="mt-10 grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
            {domains.map((domain, index) => (
              <DomainCard key={domain.id} domain={domain} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ── LEADERSHIP ───────────────────────────────────────── */}
      <section className="border-b-2 border-ink bg-paper">
        <div className="container-x py-16 md:py-20">
          <SectionHead
            index="06"
            eyebrow="Leadership"
            title={sections["leadership"]?.heading || "The people behind the work"}
            description={sections["leadership"]?.body || undefined}
            action={{ label: "Meet the team", href: "/about#team" }}
          />
          {team.members.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {team.members.slice(0, 4).map((member) => (
                <TeamCard key={member.id} member={member} />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {team.roles.map((role, index) => (
                <div key={role.id} className="flex items-center gap-4 border-2 border-ink bg-paper p-4">
                  <span className="display text-2xl text-ink/20">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="font-semibold">{role.name}</p>
                    <p className="mono-label mt-0.5 text-[0.52rem] text-ink/45">Appointment pending</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink/55">
            Team roles and profiles are managed dynamically. New roles can be created, people reassigned and former
            members archived without a code change.
          </p>
        </div>
      </section>

      {/* ── PARTNERS ─────────────────────────────────────────── */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-16 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionHead
                index="07"
                eyebrow="Collaborators"
                title={sections["partners"]?.heading || "Built with collaborators"}
                description="Partner logos are published only after a partnership is confirmed."
                action={{ label: "View partners", href: "/partners" }}
              />
            </div>
            <div>
              {partners.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {partners.slice(0, 6).map((partner) => (
                    <PartnerMark key={partner.id} partner={partner} />
                  ))}
                </div>
              ) : (
                <div className="flex h-full min-h-[220px] flex-col justify-center border-2 border-dashed border-ink/35 p-8">
                  <p className="mono-label text-violet">Partner roster opening</p>
                  <p className="display-tight mt-2 text-2xl uppercase">No partners published yet</p>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/60">
                    Confirmed collaborators will be listed here. We do not display logos, testimonials or statistics
                    without verification.
                  </p>
                  <Link href="/partner-with-us" className="link-arrow mt-4 inline-flex w-fit">
                    Partnership opportunities <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-violet text-white">
        <div className="grid-lines absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="container-x relative grid gap-10 py-16 md:py-24 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <p className="mono-label text-white/70">{sections["partner-cta"]?.eyebrow || "Partnerships"}</p>
            <h2 className="display mt-4 max-w-3xl text-[clamp(2.2rem,6vw,5rem)] text-balance">
              {sections["partner-cta"]?.heading || "Put your brand in the room where builders gather."}
            </h2>
            <p className="mt-5 max-w-xl text-pretty leading-relaxed text-white/80">
              {sections["partner-cta"]?.body ||
                "Sponsorship packages, event decks and a structured inquiry process. No invented metrics — just clear deliverables."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={sections["partner-cta"]?.ctaHref || "/partner-with-us"} className="btn btn-acid">
                {sections["partner-cta"]?.ctaLabel || "Partner with us"} <MoveRight className="h-4 w-4" />
              </Link>
              <Link href="/partners" className="btn border-white bg-transparent text-white shadow-[4px_4px_0_0_#fff]">
                See partners
              </Link>
            </div>
          </div>
          <div className="relative flex items-end justify-end">
            <div className="rotate-[-2deg] border-2 border-white bg-ink p-5 shadow-[8px_8px_0_0_#D8FF3E]">
              <p className="mono-label text-acid">Managed in the admin panel</p>
              <ul className="mt-3 space-y-2 font-mono text-[0.65rem] uppercase tracking-wider text-white/80">
                <li>→ Packages & pricing</li>
                <li>→ Sponsorship decks</li>
                <li>→ Inquiry CRM</li>
                <li>→ CSV exports</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
