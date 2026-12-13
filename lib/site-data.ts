import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { HomepageSection, NavigationItem } from "@prisma/client";

export const getSettings = cache(async (): Promise<Record<string, string>> => {
  const rows = await db.websiteSetting.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
});

export async function getSetting(key: string, fallback = ""): Promise<string> {
  const settings = await getSettings();
  return settings[key] || fallback;
}

export const getNavigation = cache(async (): Promise<NavigationItem[]> => {
  return db.navigationItem.findMany({
    where: { isVisible: true },
    orderBy: [{ location: "asc" }, { group: "asc" }, { order: "asc" }],
  });
});

export const getHomepageSections = cache(async (): Promise<HomepageSection[]> => {
  return db.homepageSection.findMany({
    where: { isEnabled: true },
    orderBy: { order: "asc" },
  });
});

export const getPageSections = cache(async (pageKey: string) => {
  return db.pageSection.findMany({
    where: { pageKey, isEnabled: true },
    orderBy: { order: "asc" },
  });
});

export function sectionMap<T extends { key: string }>(sections: T[]): Record<string, T> {
  return Object.fromEntries(sections.map((section) => [section.key, section]));
}

export function pageSectionMap<T extends { sectionKey: string }>(sections: T[]): Record<string, T> {
  return Object.fromEntries(sections.map((section) => [section.sectionKey, section]));
}

export const getFooterGroups = cache(async () => {
  const items = await db.navigationItem.findMany({
    where: { location: "FOOTER", isVisible: true },
    orderBy: { order: "asc" },
  });
  const groups = new Map<string, NavigationItem[]>();
  for (const item of items) {
    const key = item.group || "More";
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  return Array.from(groups.entries()).map(([group, links]) => ({ group, links }));
});
