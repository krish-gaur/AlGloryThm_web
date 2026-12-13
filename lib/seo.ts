import "server-only";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export type SeoOverride = {
  title: string | null;
  description: string | null;
  ogImageUrl: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
} | null;

export async function seoOverride(entityType: string, entityId: string): Promise<SeoOverride> {
  try {
    return await db.seoMetadata.findUnique({
      where: { entityType_entityId: { entityType, entityId } },
    });
  } catch {
    return null;
  }
}

/**
 * Merge an admin-managed SEO override on top of content-derived fallbacks.
 * Used by dynamic detail pages so the SEO module changes what search engines see.
 */
export function mergeSeo(
  seo: SeoOverride,
  fallback: { title: string; description: string; path: string; image?: string | null },
): Metadata {
  const title = seo?.title || fallback.title;
  const description = seo?.description || fallback.description;
  const image = seo?.ogImageUrl || fallback.image || undefined;
  return {
    title,
    description,
    alternates: { canonical: seo?.canonicalUrl || fallback.path },
    robots: seo?.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url: seo?.canonicalUrl || absoluteUrl(fallback.path),
      images: image ? [{ url: image }] : undefined,
    },
  };
}
