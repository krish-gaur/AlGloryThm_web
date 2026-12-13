import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAnnouncementBySlug, getAnnouncements } from "@/lib/queries";
import { ANNOUNCEMENT_CATEGORY_LABELS } from "@/lib/constants";
import { RichText, IndexTag } from "@/components/site/Bits";
import { AnnouncementCard } from "@/components/site/Cards";
import { formatDate, truncate } from "@/lib/utils";
import { mergeSeo, seoOverride } from "@/lib/seo";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const announcement = await getAnnouncementBySlug(slug);
  if (!announcement) return { title: "Announcement not found" };
  const description = truncate(announcement.description, 170);
  const seo = await seoOverride("announcement", announcement.id);
  return mergeSeo(seo, {
    title: announcement.title,
    description,
    path: `/announcements/${announcement.slug}`,
    image: announcement.coverImageUrl,
  });
}

export default async function AnnouncementDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const announcement = await getAnnouncementBySlug(slug);
  if (!announcement) notFound();

  const others = (await getAnnouncements(6)).filter((item) => item.id !== announcement.id).slice(0, 3);

  return (
    <>
      <article>
        <header className="border-b-2 border-ink">
          <div className="container-x py-8 md:py-12">
            <Link href="/announcements" className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-wider text-ink/55 hover:text-ink">
              <ArrowLeft className="h-3.5 w-3.5" /> Announcements
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <IndexTag tone="acid">{ANNOUNCEMENT_CATEGORY_LABELS[announcement.category]}</IndexTag>
              <span className="mono-label text-[0.56rem] text-ink/45">
                {formatDate(announcement.publishedAt ?? announcement.createdAt)}
              </span>
              {announcement.isFeatured && <IndexTag tone="violet">Featured</IndexTag>}
            </div>
            <h1 className="display mt-5 max-w-5xl text-[clamp(2.2rem,6.5vw,5rem)] text-balance">{announcement.title}</h1>
            <p className="mt-5 max-w-3xl text-pretty text-lg leading-relaxed text-ink/65">{announcement.description}</p>
            {announcement.externalUrl && (
              <a href={announcement.externalUrl} target="_blank" rel="noreferrer noopener" className="btn btn-sm mt-6">
                Open external link <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </header>

        {announcement.coverImageUrl && (
          <div className="border-b-2 border-ink">
            <div className="relative aspect-[16/8] max-h-[560px] w-full">
              <Image src={announcement.coverImageUrl} alt={announcement.title} fill priority sizes="100vw" className="object-cover" />
            </div>
          </div>
        )}

        <div className="container-x grid gap-12 py-12 md:py-16 lg:grid-cols-[0.25fr_0.75fr]">
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <p className="mono-label text-violet">Filed under</p>
            <p className="mt-2 text-sm font-semibold">{ANNOUNCEMENT_CATEGORY_LABELS[announcement.category]}</p>
            <p className="mt-4 mono-label text-ink/40">Published</p>
            <p className="mt-1 text-sm">{formatDate(announcement.publishedAt ?? announcement.createdAt)}</p>
            <Link href="/announcements" className="link-arrow mt-6 inline-flex text-[0.62rem]">
              Back to feed
            </Link>
          </aside>
          <div className="max-w-3xl">
            <RichText body={announcement.description} />
            <p className="mt-8 border-t-2 border-ink/15 pt-4 font-mono text-[0.6rem] uppercase tracking-wider text-ink/40">
              Published by AlGloryThM
            </p>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section className="border-t-2 border-ink bg-bone/40">
          <div className="container-x py-12">
            <p className="mono-label text-violet">Keep reading</p>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {others.map((item) => (
                <AnnouncementCard key={item.id} announcement={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
