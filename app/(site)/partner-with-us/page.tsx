import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Download, Handshake, Layers, Lightbulb, Mic, MonitorPlay, Sparkles } from "lucide-react";
import { getDomains, getPackages, getPartners, getPublishedEvents, getGeneralDeck } from "@/lib/queries";
import { getPageSections, pageSectionMap, getSettings } from "@/lib/site-data";
import { RichText, IndexTag, SectionHead } from "@/components/site/Bits";
import { InquiryForm } from "@/components/site/PublicForms";
import { PartnerMark } from "@/components/site/Cards";
import { Marquee } from "@/components/site/Marquee";
import { formatDate, formatINR } from "@/lib/utils";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Partner With Us",
  description:
    "Technology, corporate, startup, education and venture partnerships with AlGloryThM. Sponsorship packages from Bronze to Title Sponsor, with clear deliverables and a structured inquiry process.",
  alternates: { canonical: "/partner-with-us" },
  openGraph: { title: "Partner with AlGloryThM", url: absoluteUrl("/partner-with-us") },
};

const PACKAGE_ACCENTS = ["bg-paper", "bg-bone/60", "bg-lilac/50", "bg-sky/40", "bg-violet text-white"];

export default async function PartnerWithUsPage() {
  const [sectionsRaw, packages, domains, events, partners, deck, settings] = await Promise.all([
    getPageSections("partner-with-us"),
    getPackages(),
    getDomains(),
    getPublishedEvents(),
    getPartners(),
    getGeneralDeck(),
    getSettings(),
  ]);
  const map = pageSectionMap(sectionsRaw);
  const upcoming = events.filter((event) => event.endsAt >= new Date()).slice(0, 4);

  const inquiryEvents = events.map((event) => ({ id: event.id, label: event.title }));
  const inquiryPackages = packages.map((pkg) => ({ id: pkg.id, label: `${pkg.name} — ${formatINR(pkg.priceInPaise)}` }));

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b-2 border-ink bg-ink text-paper">
        <div className="grid-lines absolute inset-0 opacity-[0.12]" aria-hidden="true" />
        <div className="absolute -right-20 top-10 hidden h-[420px] w-[420px] rounded-full border border-paper/15 lg:block" aria-hidden="true" />
        <div className="container-x relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <IndexTag tone="acid">Partnerships</IndexTag>
              <span className="mono-label text-[0.55rem] text-paper/50">Open for 2026 cycle</span>
            </div>
            <h1 className="display mt-6 text-[clamp(3rem,9vw,7.4rem)]">
              Partner
              <br />
              <span className="text-acid">with us.</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-paper/70">
              {map["hero"]?.body ||
                "Work with a cross-disciplinary technology community on events, knowledge and technical programs. Clear deliverables, no invented metrics."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#inquiry" className="btn btn-acid">
                Start an inquiry <ArrowUpRight className="h-4 w-4" />
              </a>
              {deck ? (
                <a href={deck.fileUrl} download={deck.fileName} className="btn border-paper bg-transparent text-paper shadow-[4px_4px_0_0_#F3EFE4]">
                  <Download className="h-4 w-4" /> Sponsorship deck
                </a>
              ) : (
                <Link href="#packages" className="btn border-paper bg-transparent text-paper shadow-[4px_4px_0_0_#F3EFE4]">
                  View packages
                </Link>
              )}
            </div>
          </div>
          <div className="relative flex items-end">
            <div className="w-full rotate-[1.5deg] border-2 border-paper bg-paper p-5 text-ink shadow-[8px_8px_0_0_#D8FF3E]">
              <p className="mono-label text-violet">At a glance</p>
              <dl className="mt-4 space-y-3">
                {[
                  ["Sponsorship tiers", `${packages.length} editable packages`],
                  ["Technology domains", `${domains.length} active tracks`],
                  ["Live events", `${upcoming.length} upcoming`],
                  ["Partner process", "Inquiry → meeting → proposal"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 border-b border-ink/15 pb-2 last:border-0">
                    <dt className="text-xs text-ink/55">{label}</dt>
                    <dd className="font-mono text-[0.62rem] uppercase tracking-wider">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 border-t-2 border-ink pt-4">
                <p className="mono-label text-[0.5rem] text-ink/45">General contact</p>
                <p className="mt-1 font-mono text-xs">{settings["contact.email"] || "Configured in admin"}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Marquee
        items={["Event sponsorship", "Knowledge partnership", "Technology partnership", "Community collaboration", "Education programs"]}
        color="acid"
      />

      {/* ABOUT */}
      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-10 py-14 md:py-18 lg:grid-cols-[0.4fr_0.6fr]">
          <div>
            <SectionHead index="01" eyebrow="The community" title={map["about"]?.heading || "About AlGloryThM"} />
          </div>
          <div>
            <RichText body={map["about"]?.body} className="max-w-2xl text-ink/70" />
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                ["Cross-domain", "AI, security, Web3, cloud, software and more."],
                ["Builder-first", "Sessions designed for people who ship."],
                ["Editorial", "Every claim and logo is reviewed before publication."],
              ].map(([title, body]) => (
                <div key={title} className="border-l-2 border-violet pl-3">
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink/60">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AUDIENCE */}
      <section className="border-b-2 border-ink bg-bone/40">
        <div className="container-x grid gap-10 py-14 md:py-18 lg:grid-cols-2">
          <div>
            <SectionHead index="02" eyebrow="Audience" title={map["audience"]?.heading || "Community and audience"} />
            <div className="mt-5 max-w-xl">
              <RichText body={map["audience"]?.body} />
            </div>
          </div>
          <div className="grid gap-0 self-start border-2 border-ink bg-paper sm:grid-cols-2">
            {[
              ["Students", "Undergraduate and postgraduate builders entering the industry."],
              ["Engineers", "Working developers, security practitioners and data professionals."],
              ["Founders", "Early-stage teams looking for talent, feedback and visibility."],
              ["Researchers", "People working on applied and emerging technology."],
            ].map(([title, body], index) => (
              <div key={title} className={`p-5 ${index % 2 === 0 ? "sm:border-r-2" : ""} ${index < 2 ? "border-b-2" : ""} border-ink`}>
                <p className="mono-label text-[0.52rem] text-violet">{String(index + 1).padStart(2, "0")}</p>
                <p className="display-tight mt-2 text-xl uppercase">{title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ECOSYSTEM */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-14 md:py-18">
          <SectionHead
            index="03"
            eyebrow="Ecosystem"
            title={map["ecosystem"]?.heading || "Technology ecosystem"}
            description="Sponsor a track, host a session or align your platform with a specific technical community."
            action={{ label: "Full ecosystem", href: "/ecosystem" }}
          />
          <div className="mt-8 flex flex-wrap gap-2">
            {domains.map((domain) => (
              <Link
                key={domain.id}
                href={`/ecosystem#${domain.slug}`}
                className="group flex items-center gap-2 border-2 border-ink bg-paper px-3 py-2 text-sm transition-colors hover:bg-ink hover:text-paper"
              >
                <span className="h-2 w-2 bg-violet group-hover:bg-acid" />
                {domain.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="border-b-2 border-ink bg-ink text-paper">
        <div className="container-x py-14 md:py-18">
          <SectionHead index="04" eyebrow="Value" title={map["why"]?.heading || "Why partner with us"} dark />
          <div className="mt-8 max-w-2xl">
            <RichText body={map["why"]?.body} className="text-paper/70" />
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Layers, title: "Track alignment", body: "Put your product in front of the domain it serves." },
              { icon: Mic, title: "Speaking slots", body: "Curated panels and workshops, not pay-to-say stages." },
              { icon: MonitorPlay, title: "Content presence", body: "Event pages, announcements and social features." },
              { icon: Handshake, title: "Long-term fit", body: "Repeatable partnership across multiple events." },
            ].map((item) => (
              <div key={item.title} className="border border-paper/25 p-5">
                <item.icon className="h-5 w-5 text-acid" />
                <p className="display-tight mt-4 text-lg uppercase">{item.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-paper/60">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OPPORTUNITIES */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-14 md:py-18">
          <SectionHead index="05" eyebrow="Models" title={map["opportunities"]?.heading || "Partnership opportunities"} />
          <div className="mt-8 divide-y-2 divide-ink border-y-2 border-ink">
            {[
              { n: "01", title: "Event sponsorship", body: "Sponsor a specific event or flagship series. Packages scale from Bronze to Title Sponsor.", href: "#event-sponsorship" },
              { n: "02", title: "Knowledge partnership", body: "Co-create sessions, workshops, curricula or research with the community.", href: "#knowledge" },
              { n: "03", title: "Technology partnership", body: "Provide platform access, credits or tooling for builders and event programs.", href: "#technology" },
              { n: "04", title: "Community collaboration", body: "Cross-promote, co-host or support a chapter or domain track.", href: "#inquiry" },
            ].map((item) => (
              <a key={item.n} href={item.href} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-bone/40 md:gap-8">
                <span className="font-mono text-[0.65rem] text-ink/35">{item.n}</span>
                <div>
                  <h3 className="display-tight text-[clamp(1.3rem,2.6vw,2rem)] uppercase">{item.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm text-ink/60">{item.body}</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center border-2 border-ink transition-colors group-hover:bg-acid">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* PACKAGES */}
      <section id="packages" className="scroll-mt-28 border-b-2 border-ink bg-bone/40">
        <div className="container-x py-14 md:py-18">
          <SectionHead
            index="06"
            eyebrow="Packages"
            title={map["benefits"]?.heading || "Sponsorship benefits"}
            description="Indicative pricing for the current partnership cycle. Each tier is configurable in the admin panel; final deliverables are confirmed in writing."
            action={{ label: "Request a proposal", href: "#inquiry" }}
          />

          <div className="mt-10 grid gap-4 lg:grid-cols-5">
            {packages.map((pkg, index) => (
              <div key={pkg.id} className={`flex flex-col border-2 border-ink p-5 shadow-[4px_4px_0_0_#171021] ${PACKAGE_ACCENTS[index % PACKAGE_ACCENTS.length]}`}>
                <div className="flex items-start justify-between">
                  <span className="mono-label text-[0.5rem] opacity-60">Tier {String(index + 1).padStart(2, "0")}</span>
                  {index === packages.length - 1 && <Sparkles className="h-4 w-4 text-acid" />}
                </div>
                <h3 className="display-tight mt-2 text-2xl uppercase leading-none">{pkg.name}</h3>
                <p className="display-tight mt-3 text-[1.7rem]">{formatINR(pkg.priceInPaise)}</p>
                <p className="mt-2 text-[0.72rem] leading-relaxed opacity-70">{pkg.description}</p>
                <ul className="mt-4 space-y-1.5 border-t border-current/20 pt-3 text-[0.72rem]">
                  {((pkg.benefits && typeof pkg.benefits === "string" ? JSON.parse(pkg.benefits) : (pkg.benefits || [])) as string[]).map((benefit: string) => (
                    <li key={benefit} className="flex gap-1.5">
                      <Check className="mt-0.5 h-3 w-3 shrink-0" /> {benefit}
                    </li>
                  ))}
                </ul>
                <a href="#inquiry" className={`btn btn-sm mt-5 w-full ${index === packages.length - 1 ? "btn-acid" : ""}`}>
                  Enquire
                </a>
              </div>
            ))}
          </div>

          {packages.length > 0 && (
            <div className="mt-10 hidden border-2 border-ink bg-paper lg:block">
              <div className="scrollbar-thin overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-sm">
                  <thead>
                    <tr>
                      <th className="w-48 border-b-2 border-r-2 border-ink bg-bone p-3 text-left font-mono text-[0.6rem] uppercase tracking-wider">Deliverable</th>
                      {packages.map((pkg) => (
                        <th key={pkg.id} className="border-b-2 border-r-2 border-ink bg-bone p-3 text-left font-mono text-[0.6rem] uppercase tracking-wider last:border-r-0">
                          {pkg.name} · {formatINR(pkg.priceInPaise)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        ["Logo placements", "logoPlacements"],
                        ["Speaking", "speakingOpportunities"],
                        ["Social promotion", "socialMediaPromotion"],
                        ["Booth", "boothOpportunities"],
                        ["Event branding", "eventBranding"],
                        ["Custom deliverables", "customDeliverables"],
                      ] as Array<[string, string]>
                    ).map(([label, field]) => (
                      <tr key={label} className="border-b border-ink/20 last:border-0">
                        <td className="border-r-2 border-ink p-3 font-semibold">{label}</td>
                        {packages.map((pkg) => (
                          <td key={pkg.id} className="border-r-2 border-ink p-3 text-xs text-ink/65 last:border-r-0">
                            {(pkg as unknown as Record<string, string | null>)[field] || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* VISIBILITY */}
      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-10 py-14 md:py-18 lg:grid-cols-2">
          <div>
            <SectionHead index="07" eyebrow="Placement" title={map["visibility"]?.heading || "Brand visibility"} />
            <div className="mt-5 max-w-xl">
              <RichText body={map["visibility"]?.body} />
            </div>
          </div>
          <div className="grid gap-0 self-start border-2 border-ink bg-paper">
            {[
              ["Event page", "Logo, link and tier recognition on the public event page."],
              ["Stage & backdrop", "Physical and digital placement during the event."],
              ["Announcements", "Dedicated or co-branded announcement entries."],
              ["Social features", "Scoped features on community channels."],
            ].map(([title, body], index) => (
              <div key={title} className="flex gap-4 border-b-2 border-ink p-5 last:border-b-0">
                <span className="font-mono text-[0.6rem] text-ink/35">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink/60">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EVENT SPONSORSHIP */}
      <section id="event-sponsorship" className="scroll-mt-28 border-b-2 border-ink bg-bone/40">
        <div className="container-x grid gap-10 py-14 md:py-18 lg:grid-cols-[0.55fr_0.45fr]">
          <div>
            <SectionHead index="08" eyebrow="Event sponsorship" title={map["event-sponsorship"]?.heading || "Sponsor an event"} />
            <div className="mt-5 max-w-2xl">
              <RichText body={map["event-sponsorship"]?.body} />
            </div>
          </div>
          <div className="border-2 border-ink bg-ink p-5 text-paper">
            <p className="mono-label text-acid">Current opportunities</p>
            {upcoming.length > 0 ? (
              <ul className="mt-4 divide-y divide-paper/15">
                {upcoming.map((event) => (
                  <li key={event.id} className="py-3">
                    <Link href={`/events/${event.slug}`} className="display-tight block text-lg uppercase hover:text-acid">
                      {event.title}
                    </Link>
                    <p className="mt-1 font-mono text-[0.55rem] uppercase tracking-wider text-paper/50">
                      {formatDate(event.startsAt)} · {event.venue || event.location || "TBA"}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-paper/60">
                No public events are listed yet. General and event-specific sponsorship conversations are still open.
              </p>
            )}
            <a href="#inquiry" className="btn btn-acid mt-5 w-full">Discuss an event</a>
          </div>
        </div>
      </section>

      {/* KNOWLEDGE + TECHNOLOGY */}
      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-0 md:grid-cols-2">
          <div id="knowledge" className="scroll-mt-28 border-b-2 border-ink p-6 md:border-b-0 md:border-r-2 md:p-10">
            <Lightbulb className="h-6 w-6 text-violet" />
            <h2 className="display mt-4 text-[clamp(1.7rem,3.4vw,2.6rem)]">
              {map["knowledge"]?.heading || "Knowledge partnerships"}
            </h2>
            <div className="mt-3 max-w-lg text-sm">
              <RichText body={map["knowledge"]?.body} />
            </div>
          </div>
          <div id="technology" className="scroll-mt-28 p-6 md:p-10">
            <Layers className="h-6 w-6 text-violet" />
            <h2 className="display mt-4 text-[clamp(1.7rem,3.4vw,2.6rem)]">
              {map["technology"]?.heading || "Technology partnerships"}
            </h2>
            <div className="mt-3 max-w-lg text-sm">
              <RichText body={map["technology"]?.body} />
            </div>
          </div>
        </div>
      </section>

      {/* PREVIOUS PARTNERS */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-14 md:py-18">
          <SectionHead
            index="09"
            eyebrow="Track record"
            title={map["previous-partners"]?.heading || "Previous partners"}
            description="Only confirmed collaborations are listed. Logos and links are published with permission."
            action={{ label: "All partners", href: "/partners" }}
          />
          {partners.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {partners.slice(0, 10).map((partner) => (
                <PartnerMark key={partner.id} partner={partner} />
              ))}
            </div>
          ) : (
            <div className="mt-8 border-2 border-dashed border-ink/35 p-8">
              <p className="display-tight text-2xl uppercase">No partner logos published yet</p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/60">
                This space will list confirmed partners only. We do not populate it with placeholder brands.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* INQUIRY */}
      <section id="inquiry" className="scroll-mt-28 relative overflow-hidden bg-violet text-white">
        <div className="grid-lines absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="container-x relative grid gap-10 py-14 md:py-20 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <IndexTag tone="acid">Inquiry</IndexTag>
            <h2 className="display mt-5 text-[clamp(2rem,5vw,4rem)]">
              Let&apos;s build
              <br />
              something.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              Tell us about your organisation and what you want to achieve. Inquiries land directly in a private CRM,
              with a status pipeline from new to won.
            </p>
            <div className="mt-6 space-y-2 border-t-2 border-white/25 pt-4 font-mono text-[0.62rem] uppercase tracking-wider text-white/70">
              <p>→ Response from the partnerships team</p>
              <p>→ Package and deliverable confirmation</p>
              <p>→ Written proposal before commitment</p>
            </div>
            {deck && (
              <a href={deck.fileUrl} download={deck.fileName} className="btn btn-acid mt-6">
                <Download className="h-4 w-4" /> Download deck (PDF)
              </a>
            )}
          </div>
          <div className="border-2 border-ink bg-paper p-5 text-ink shadow-[8px_8px_0_0_#171021] md:p-7">
            <InquiryForm events={inquiryEvents} packages={inquiryPackages} />
          </div>
        </div>
      </section>

      {deck && (
        <section className="bg-ink text-paper">
          <div className="container-x flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Image src="/brand/alglorythm-logo.jpeg" alt="" width={48} height={48} className="h-10 w-10 border border-paper/30 object-contain" />
              <div>
                <p className="font-semibold">{deck.title}</p>
                <p className="mono-label mt-0.5 text-[0.5rem] text-paper/50">Version {deck.version} · PDF</p>
              </div>
            </div>
            <a href={deck.fileUrl} download={deck.fileName} className="btn btn-sm border-paper bg-transparent text-paper shadow-[3px_3px_0_0_#F3EFE4]">
              Download <Download className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      )}
    </>
  );
}
