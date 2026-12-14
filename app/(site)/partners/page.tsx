import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Handshake, Layers, Megaphone, Users } from "lucide-react";
import { getPackages, getPartners } from "@/lib/queries";
import { PartnerMark } from "@/components/site/Cards";
import { EmptyState, IndexTag, SectionHead } from "@/components/site/Bits";
import { Marquee } from "@/components/site/Marquee";
import { PARTNER_TYPE_LABELS } from "@/lib/constants";
import { formatINR } from "@/lib/utils";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Organisations collaborating with AlGloryThM across events, knowledge and technology. Sponsorship packages and partnership opportunities.",
  alternates: { canonical: "/partners" },
  openGraph: { title: "AlGloryThM Partners", url: absoluteUrl("/partners") },
};

export default async function PartnersPage() {
  const [partners, packages] = await Promise.all([getPartners(), getPackages()]);
  const grouped = Object.entries(PARTNER_TYPE_LABELS)
    .map(([type, label]) => ({ type, label, items: partners.filter((partner) => partner.type === type) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="dot-grid absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="container-x relative py-14 md:py-20">
          <div className="flex items-center gap-3">
            <IndexTag tone="violet">Partners</IndexTag>
            <span className="mono-label text-[0.55rem] text-ink/50">Collaboration / verified only</span>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <h1 className="display text-[clamp(2.8rem,8.5vw,6.6rem)]">
              Built
              <br />
              <span className="text-violet">together.</span>
            </h1>
            <p className="max-w-md text-pretty leading-relaxed text-ink/70">
              We publish partners only after a collaboration is confirmed. No placeholder logos, no invented
              testimonials, no inflated reach numbers.
            </p>
          </div>
        </div>
      </section>

      <Marquee
        items={["Technology partners", "Knowledge partners", "Event sponsors", "Community collaborators", "Education partners"]}
        color="ink"
      />

      <section className="border-b-2 border-ink">
        <div className="container-x py-14 md:py-18">
          {partners.length > 0 ? (
            <div className="space-y-12">
              {grouped.map((group) => (
                <div key={group.type}>
                  <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-3">
                    <h2 className="display-tight text-2xl uppercase">{group.label}</h2>
                    <span className="font-mono text-[0.6rem] text-ink/40">{String(group.items.length).padStart(2, "0")}</span>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {group.items.map((partner) => (
                      <PartnerMark key={partner.id} partner={partner} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No partners published yet"
              body="Confirmed partners and sponsors will be listed here with their approved logo and link. The roster is managed through the admin panel."
              href="/partner-with-us"
              cta="Partner with us"
            />
          )}
        </div>
      </section>

      <section className="border-b-2 border-ink bg-ink text-paper">
        <div className="container-x py-14 md:py-18">
          <SectionHead
            index="01"
            eyebrow="Why partner"
            title="Visibility where the work happens."
            description="Partnership with AlGloryThM connects your organisation to a cross-disciplinary builder community — through events, content and technical collaboration."
            dark
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { icon: Users, title: "Room-level access", body: "Meet builders, students and operators in a focused environment." },
              { icon: Megaphone, title: "Editorial presence", body: "Announcements, event pages and social features — all clearly scoped." },
              { icon: Layers, title: "Technical alignment", body: "Sponsor a track that maps directly to your platform or product." },
            ].map((item) => (
              <div key={item.title} className="border border-paper/25 p-5">
                <item.icon className="h-5 w-5 text-acid" />
                <p className="display-tight mt-4 text-xl uppercase">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-paper/60">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="container-x py-14 md:py-18">
          <SectionHead
            index="02"
            eyebrow="Packages"
            title="Sponsorship tiers"
            description="Every package is editable in the admin panel. Prices are indicative for the current cycle and confirmed in writing."
            action={{ label: "Discuss a partnership", href: "/partner-with-us#inquiry" }}
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {packages.map((pkg, index) => (
              <div
                key={pkg.id}
                className={`flex flex-col border-2 border-ink p-5 ${index === packages.length - 1 ? "bg-violet text-white shadow-[6px_6px_0_0_#171021]" : index % 2 === 0 ? "bg-paper" : "bg-acid/20"}`}
              >
                <p className="mono-label text-[0.55rem] opacity-60">Tier {String(index + 1).padStart(2, "0")}</p>
                <h3 className="display-tight mt-2 text-2xl uppercase">{pkg.name}</h3>
                <p className="display-tight mt-2 text-3xl">{formatINR(pkg.priceInPaise)}</p>
                <p className="mt-3 text-xs leading-relaxed opacity-75">{pkg.description}</p>
                <ul className="mt-4 space-y-1.5 border-t border-current/20 pt-3 text-xs opacity-85">
                  {((pkg.benefits && typeof pkg.benefits === "string" ? JSON.parse(pkg.benefits) : (pkg.benefits || [])) as string[]).slice(0, 4).map((benefit: string) => (
                    <li key={benefit} className="flex gap-1.5">
                      <span>→</span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bone/40">
        <div className="container-x grid gap-8 py-14 md:grid-cols-2 md:items-center">
          <div>
            <p className="mono-label text-violet">Next step</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.5vw,3.2rem)]">Start with a conversation.</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/65">
              Send a partnership inquiry and the team will respond with availability, deliverables and a deck. Every
              inquiry is tracked in a private CRM.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href="/partner-with-us" className="btn btn-primary">
              <Handshake className="h-4 w-4" /> Partner with us
            </Link>
            <Link href="/contact" className="btn">
              Ask a question <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
