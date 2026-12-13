import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/about", "/ecosystem", "/events", "/announcements", "/partners", "/partner-with-us", "/contact", "/privacy", "/terms"].map(
    (path) => ({
      url: absoluteUrl(path || "/"),
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    }),
  );

  try {
    const [events, announcements] = await Promise.all([
      db.event.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      db.announcement.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    ]);
    return [
      ...staticRoutes,
      ...events.map((event) => ({
        url: absoluteUrl(`/events/${event.slug}`),
        lastModified: event.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...announcements.map((announcement) => ({
        url: absoluteUrl(`/announcements/${announcement.slug}`),
        lastModified: announcement.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
