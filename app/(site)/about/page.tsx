import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Compass, Eye, Flag, Users } from "lucide-react";
import { getPageSections, pageSectionMap } from "@/lib/site-data";
import { getTeamWithRoles } from "@/lib/queries";
import { RichText, SectionHead, IndexTag } from "@/components/site/Bits";
import { TeamCard } from "@/components/site/Cards";
import { Marquee } from "@/components/site/Marquee";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "AlGloryThM is a technology community built around learning in public, building with intent and growing together. Meet the mission, philosophy and team.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About AlGloryThM", url: absoluteUrl("/about") },
};

export default async function AboutPage() {
  const [sections, { roles, members }] = await Promise.all([getPageSections("about"), getTeamWithRoles()]);
  const map = pageSectionMap(sections);
  const membersByRole = roles.map((role) => ({
    role,
    people: members.filter((member) => member.roleId === role.id),
  }));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="grid-lines absolute inset-0" aria-hidden="true" />
        <div className="container-x relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="flex items-center gap-3">
              <IndexTag tone="violet">About</IndexTag>
              <span className="mono-label text-[0.58rem] text-ink/50">Community profile / 01</span>
            </div>
            <h1 className="display mt-6 text-[clamp(2.8rem,8vw,6.4rem)]">
              We build
              <br />
              <span className="text-violet">in public.</span>
              <br />
              <span className="outlined">Together.</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-ink/70">
              {map["story"]?.body?.split("\n")[0] ||
                "AlGloryThM is a technology community for people who learn by making. We host sessions, publish our work and create room for builders across disciplines."}
            </p>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute inset-x-4 top-0 rotate-[2deg] border-2 border-ink bg-lilac p-4 shadow-[10px_10px_0_0_#171021]">
              <Image
                src="/brand/alglorythm-logo.jpeg"
                alt="AlGloryThM official logo"
                width={520}
                height={520}
                className="h-auto w-full border border-ink/30"
                sizes="320px"
              />
            </div>
            <div className="absolute -bottom-6 left-0 rotate-[-4deg] border-2 border-ink bg-acid px-4 py-3 shadow-[5px_5px_0_0_#171021]">
              <p className="mono-label text-[0.55rem]">Est. by builders</p>
              <p className="display-tight text-xl">Community first</p>
            </div>
          </div>
        </div>
      </section>

      <Marquee items={["Curiosity", "Craft", "Collaboration", "Ownership", "Open knowledge", "Real outcomes"]} color="violet" />

      {/* Story + mission/vision */}
      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-12 py-16 md:py-20 lg:grid-cols-[0.35fr_1fr]">
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <p className="mono-label text-violet">01 / Narrative</p>
            <h2 className="display mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              {map["story"]?.heading || "Our story"}
            </h2>
            <div className="mt-5 hidden border-l-2 border-ink pl-4 lg:block">
              <p className="font-mono text-[0.62rem] uppercase leading-relaxed tracking-wider text-ink/45">
                A community is infrastructure.
                <br />
                We treat it that way.
              </p>
            </div>
          </aside>
          <div>
            <RichText body={map["story"]?.body} className="max-w-2xl text-ink/75" />

            <div className="mt-12 grid gap-0 sm:grid-cols-2">
              <div className="border-2 border-ink bg-lilac p-6">
                <span className="flex h-9 w-9 items-center justify-center border-2 border-ink bg-paper">
                  <Flag className="h-4 w-4" />
                </span>
                <h3 className="display-tight mt-4 text-2xl">{map["mission"]?.heading || "Mission"}</h3>
                <div className="mt-3 text-sm leading-relaxed text-ink/75">
                  <RichText body={map["mission"]?.body} />
                </div>
              </div>
              <div className="border-2 border-ink border-l-0 bg-acid p-6 sm:border-l-2">
                <span className="flex h-9 w-9 items-center justify-center border-2 border-ink bg-paper">
                  <Eye className="h-4 w-4" />
                </span>
                <h3 className="display-tight mt-4 text-2xl">{map["vision"]?.heading || "Vision"}</h3>
                <div className="mt-3 text-sm leading-relaxed text-ink/75">
                  <RichText body={map["vision"]?.body} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we do / who we serve */}
      <section className="border-b-2 border-ink bg-ink text-paper">
        <div className="container-x py-16 md:py-20">
          <SectionHead
            index="02"
            eyebrow="Practice"
            title={map["what-we-do"]?.heading || "What we do"}
            description={map["what-we-do"]?.body?.split("\n")[0]}
            dark
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <RichText body={map["what-we-do"]?.body} className="max-w-2xl text-paper/75" />
            <div className="grid gap-3">
              {[
                { icon: Users, title: "Community programs", body: "Meetups, study groups and open sessions built around participation." },
                { icon: Compass, title: "Events with intent", body: "Agenda, speakers, registrations and follow-through managed end to end." },
                { icon: Flag, title: "Knowledge in the open", body: "Announcements, resources and event outcomes published for everyone." },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 border border-paper/25 p-4">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-acid" />
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-paper/60">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Who we serve + philosophy */}
      <section className="border-b-2 border-ink">
        <div className="container-x grid gap-12 py-16 md:py-20 lg:grid-cols-2">
          <div>
            <p className="mono-label text-violet">03 / Audience</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.4vw,3.4rem)]">
              {map["who-we-serve"]?.heading || "Who we serve"}
            </h2>
            <RichText body={map["who-we-serve"]?.body} className="mt-5 text-ink/70" />
            <div className="mt-6 flex flex-wrap gap-2">
              {["Students", "Engineers", "Founders", "Researchers", "Designers", "Operators"].map((tag) => (
                <span key={tag} className="border-2 border-ink bg-paper px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-wider">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="sticker bg-violet p-7 text-white">
              <p className="mono-label text-acid">04 / Philosophy</p>
              <h2 className="display-tight mt-3 text-[clamp(1.7rem,3.4vw,2.6rem)] uppercase leading-[0.95]">
                {map["philosophy"]?.heading || "Community philosophy"}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/85">
                <RichText body={map["philosophy"]?.body} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="border-b-2 border-ink bg-bone/40">
        <div className="container-x py-16 md:py-20">
          <SectionHead
            index="05"
            eyebrow="Leadership and team"
            title="The people behind the work"
            description="Roles are defined and managed by the community. Appointments are published only when confirmed."
            action={{ label: "Partner with us", href: "/partner-with-us" }}
          />

          {members.length > 0 ? (
            <div className="mt-10">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {members.map((member) => (
                  <TeamCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {membersByRole.map(({ role }) => (
                <div key={role.id} className="flex items-start gap-4 border-2 border-ink bg-paper p-5">
                  <span className="display text-3xl text-ink/15">{String(role.order).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-semibold">{role.name}</h3>
                    <p className="mono-label mt-1 text-[0.52rem] text-ink/45">Appointment pending</p>
                    {role.description && <p className="mt-2 text-xs leading-relaxed text-ink/55">{role.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 border-2 border-dashed border-ink/35 p-5">
            <p className="text-sm leading-relaxed text-ink/60">
              <strong className="font-semibold text-ink">A note on this page.</strong> Team members, roles and
              biographies are added through the admin panel. We do not publish names, photographs or bios without an
              appointment and consent.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div>
            <p className="mono-label text-violet">Work with us</p>
            <h2 className="display mt-2 text-[clamp(1.8rem,4vw,3rem)]">Build the next chapter with AlGloryThM.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/partner-with-us" className="btn btn-primary">
              Partner with us <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn">
              Contact the team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
