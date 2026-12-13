import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/site-data";
import { ContactForm } from "@/components/site/PublicForms";
import { IndexTag } from "@/components/site/Bits";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the AlGloryThM team about events, partnerships, community or media.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact AlGloryThM", url: absoluteUrl("/contact") },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const socials = [
    { label: "LinkedIn", href: settings["social.linkedin"] },
    { label: "Instagram", href: settings["social.instagram"] },
    { label: "X", href: settings["social.x"] },
    { label: "YouTube", href: settings["social.youtube"] },
    { label: "Discord", href: settings["social.discord"] },
  ].filter((social): social is { label: string; href: string } => Boolean(social.href));

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="grid-lines absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-14 md:py-18">
          <div className="flex items-center gap-3">
            <IndexTag tone="ember">Contact</IndexTag>
            <span className="mono-label text-[0.55rem] text-ink/50">Direct line / community team</span>
          </div>
          <h1 className="display mt-6 text-[clamp(2.8rem,8.5vw,6.6rem)]">
            Say
            <br />
            <span className="text-violet">something.</span>
          </h1>
          <p className="mt-4 max-w-xl text-pretty leading-relaxed text-ink/65">
            Questions about events, partnerships, registrations or media. Messages are stored privately and reviewed by
            the team.
          </p>
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-10 py-14 md:py-18 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="display text-[clamp(1.8rem,3.6vw,2.6rem)]">Contact details</h2>
            <div className="mt-6 space-y-4">
              <div className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
                <div>
                  <p className="mono-label text-[0.52rem] text-ink/45">Email</p>
                  {settings["contact.email"] ? (
                    <a href={`mailto:${settings["contact.email"]}`} className="link-underline mt-1 inline-block text-sm">
                      {settings["contact.email"]}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-ink/50">Configured in the admin panel</p>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
                <div>
                  <p className="mono-label text-[0.52rem] text-ink/45">Phone</p>
                  <p className="mt-1 text-sm">{settings["contact.phone"] || "Configured in the admin panel"}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
                <div>
                  <p className="mono-label text-[0.52rem] text-ink/45">Location</p>
                  <p className="mt-1 whitespace-pre-line text-sm">{settings["contact.address"] || "Configured in the admin panel"}</p>
                </div>
              </div>
            </div>

            {socials.length > 0 && (
              <div className="mt-8 border-t-2 border-ink/15 pt-5">
                <p className="mono-label text-[0.52rem] text-ink/45">Elsewhere</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="border-2 border-ink px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-wider hover:bg-acid"
                    >
                      {social.label} <ArrowUpRight className="inline h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 border-2 border-ink bg-acid p-4">
              <p className="mono-label text-[0.52rem]">Partnerships</p>
              <p className="mt-1 text-sm leading-relaxed">
                For sponsorship and corporate partnerships, use the dedicated inquiry process so it is tracked properly.
              </p>
              <Link href="/partner-with-us#inquiry" className="link-arrow mt-2 inline-flex text-[0.62rem]">
                Partnership inquiry <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_#171021] md:p-8">
            <h2 className="display-tight text-2xl uppercase">Send a message</h2>
            <p className="mt-1 text-xs text-ink/55">Fields marked * are required. We respond using the details provided.</p>
            <div className="mt-5">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-bone/40">
        <div className="container-x py-10">
          <p className="max-w-2xl text-sm leading-relaxed text-ink/60">
            Looking for a registration, certificate or event-specific answer? Include the event name and your
            confirmation ID. Participant records are never shared publicly.
          </p>
        </div>
      </section>
    </>
  );
}
