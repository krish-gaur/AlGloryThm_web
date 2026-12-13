import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPage } from "@/lib/queries";
import { RichText } from "@/components/site/Bits";
import { formatDate } from "@/lib/utils";
import { mergeSeo, seoOverride } from "@/lib/seo";

export async function legalMetadata(slug: string, fallbackTitle: string): Promise<Metadata> {
  const page = await getPage(slug);
  const seo = page ? await seoOverride("page", page.id) : null;
  return mergeSeo(seo, {
    title: page?.title || fallbackTitle,
    description: `${page?.title || fallbackTitle} for AlGloryThM.`,
    path: `/${slug}`,
  });
}

export async function LegalPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const page = await getPage(slug);
  if (!page) notFound();

  return (
    <article>
      <header className="border-b-2 border-ink">
        <div className="container-x py-12 md:py-16">
          <Link href="/" className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-wider text-ink/55 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <p className="mono-label mt-6 text-violet">Legal / {slug}</p>
          <h1 className="display mt-3 text-[clamp(2.2rem,6.5vw,5rem)]">{page.title || fallbackTitle}</h1>
          <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-wider text-ink/45">
            Last updated {formatDate(page.updatedAt)}
          </p>
        </div>
      </header>
      <div className="container-x grid gap-10 py-12 md:py-16 lg:grid-cols-[0.25fr_0.75fr]">
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="border-2 border-ink bg-bone/60 p-4">
            <p className="mono-label text-[0.52rem] text-ink/50">Publication note</p>
            <p className="mt-2 text-xs leading-relaxed text-ink/60">
              This document is managed through the admin panel. Publish only reviewed, approved legal copy.
            </p>
          </div>
        </aside>
        <div className="max-w-3xl">
          <RichText body={page.body} />
          <div className="mt-10 flex flex-wrap gap-3 border-t-2 border-ink/15 pt-6">
            <Link href="/privacy" className="btn btn-sm">Privacy Policy</Link>
            <Link href="/terms" className="btn btn-sm">Terms and Conditions</Link>
            <Link href="/contact" className="btn btn-sm">Contact</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
