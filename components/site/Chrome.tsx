import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getFooterGroups, getNavigation, getSettings } from "@/lib/site-data";
import { Logo } from "@/components/site/Logo";
import { HeaderNav } from "@/components/site/HeaderNav";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const [nav, settings] = await Promise.all([getNavigation(), getSettings()]);
  const headerItems = nav
    .filter((item) => item.location === "HEADER")
    .map((item) => ({ id: item.id, label: item.label, href: item.href, isExternal: item.isExternal }));
  const ticker =
    settings["announcement.bar"] ||
    "AlGloryThM — eight technology domains, one community / build loud, learn in public";

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
      <div className="bg-ink text-paper">
        <div className="container-x flex items-center justify-between gap-4 py-1.5">
          <p className="mono-label truncate text-[0.55rem] text-paper/80">{ticker}</p>
          <p className="mono-label hidden shrink-0 text-[0.55rem] text-acid sm:block">Est. by builders</p>
        </div>
      </div>
      <div className="container-x flex items-center justify-between gap-6 py-3">
        <Logo priority />
        <div className="flex items-center gap-3">
          <HeaderNav items={headerItems} />
          <Link href="/partner-with-us" className="btn btn-primary btn-sm hidden md:inline-flex">
            Partner with us <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const [groups, settings] = await Promise.all([getFooterGroups(), getSettings()]);
  const socials = [
    { label: "LinkedIn", href: settings["social.linkedin"] },
    { label: "Instagram", href: settings["social.instagram"] },
    { label: "X", href: settings["social.x"] },
    { label: "YouTube", href: settings["social.youtube"] },
    { label: "Discord", href: settings["social.discord"] },
  ].filter((social): social is { label: string; href: string } => Boolean(social.href));

  return (
    <footer className="relative overflow-hidden border-t-2 border-ink bg-ink text-paper">
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <p className="mono-label text-acid">AlGloryThM / Community OS</p>
          <p className="mt-4 max-w-sm text-pretty text-[0.98rem] leading-relaxed text-paper/70">
            {settings["site.tagline"] || "A technology community built on curiosity, craft and collaboration."}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {socials.length > 0 ? (
              socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="border border-paper/40 px-2.5 py-1.5 font-mono text-[0.62rem] uppercase tracking-wider transition-colors hover:border-acid hover:text-acid"
                >
                  {social.label}
                </a>
              ))
            ) : (
              <span className="border border-paper/25 px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-wider text-paper/40">
                Social links are configured in the admin panel
              </span>
            )}
          </div>
          {settings["contact.email"] && (
            <a href={`mailto:${settings["contact.email"]}`} className="link-arrow mt-6 inline-flex text-acid">
              {settings["contact.email"]}
            </a>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {groups.map(({ group, links }) => (
            <div key={group}>
              <p className="mono-label mb-4 text-paper/40">{group}</p>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      className="text-sm text-paper/75 transition-colors hover:text-acid"
                      target={link.isExternal ? "_blank" : undefined}
                      rel={link.isExternal ? "noreferrer noopener" : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x flex flex-col gap-4 border-t border-paper/20 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-paper/45">
          © {new Date().getFullYear()} AlGloryThM. All rights reserved.
        </p>
        <Link
          href="/admin"
          className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-paper/45 transition-colors hover:text-acid"
        >
          Admin access →
        </Link>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none select-none whitespace-nowrap px-2 text-center font-display text-[clamp(3.5rem,14vw,12rem)] leading-[0.8] tracking-[-0.04em] text-transparent",
        )}
        style={{ WebkitTextStroke: "1px rgba(243,239,228,0.22)" }}
      >
        ALGLORYTHM
      </div>
    </footer>
  );
}
