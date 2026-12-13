import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getAnnouncements } from "@/lib/queries";
import { AnnouncementCard } from "@/components/site/Cards";
import { EmptyState, IndexTag } from "@/components/site/Bits";
import { ANNOUNCEMENT_CATEGORY_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Announcements",
  description:
    "Community news, event announcements, opportunities, partnerships and important updates from AlGloryThM.",
  alternates: { canonical: "/announcements" },
  openGraph: { title: "AlGloryThM Announcements", url: absoluteUrl("/announcements") },
};

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const all = await getAnnouncements();
  const categories = Object.entries(ANNOUNCEMENT_CATEGORY_LABELS);
  const active = params.category && categories.some(([key]) => key === params.category) ? params.category : null;
  const list = active ? all.filter((item) => item.category === active) : all;
  const [featured, ...rest] = list;

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="grid-lines absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-14 md:py-18">
          <div className="flex items-center gap-3">
            <IndexTag tone="acid">Dispatches</IndexTag>
            <span className="mono-label text-[0.55rem] text-ink/50">Announcements / public record</span>
          </div>
          <h1 className="display mt-6 max-w-4xl text-[clamp(2.8rem,8.5vw,6.4rem)]">
            What the
            <br />
            community <span className="text-violet">is doing.</span>
          </h1>
          <p className="mt-4 max-w-xl text-pretty leading-relaxed text-ink/65">
            News, opportunities and updates published by the AlGloryThM team. Each entry is managed from the admin
            content system.
          </p>
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="container-x py-10 md:py-14">
          <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-2">
            <Link
              href="/announcements"
              className={cn(
                "shrink-0 border-2 border-ink px-3 py-2 font-mono text-[0.62rem] uppercase tracking-wider",
                !active ? "bg-ink text-paper" : "bg-paper hover:bg-acid/40",
              )}
            >
              All ({all.length})
            </Link>
            {categories.map(([key, label]) => {
              const count = all.filter((item) => item.category === key).length;
              return (
                <Link
                  key={key}
                  href={`/announcements?category=${key}`}
                  className={cn(
                    "shrink-0 border-2 border-ink px-3 py-2 font-mono text-[0.62rem] uppercase tracking-wider",
                    active === key ? "bg-ink text-paper" : "bg-paper hover:bg-acid/40",
                  )}
                >
                  {label} ({count})
                </Link>
              );
            })}
          </div>

          {featured ? (
            <>
              <div className="mt-8 grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <AnnouncementCard announcement={featured} featured />
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                  {rest.slice(0, 2).map((item) => (
                    <AnnouncementCard key={item.id} announcement={item} />
                  ))}
                  {rest.length === 0 && (
                    <div className="flex items-center border-2 border-dashed border-ink/30 p-6 text-sm text-ink/50">
                      More entries are on the way.
                    </div>
                  )}
                </div>
              </div>
              {rest.length > 2 && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.slice(2).map((item) => (
                    <AnnouncementCard key={item.id} announcement={item} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="No announcements in this category"
                body="Announcements are drafted, scheduled and published from the admin panel. Published entries appear here with their category and date."
              />
            </div>
          )}
        </div>
      </section>

      <section className="bg-bone/40">
        <div className="container-x flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-ink/60">
            Looking for something specific? Opportunities and partnerships are also routed through the contact channel.
          </p>
          <Link href="/contact" className="link-arrow inline-flex w-fit text-ink">
            Contact the team <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
