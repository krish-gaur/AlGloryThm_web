import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export const getDomains = cache(async (includeUnpublished = false) => {
  return db.ecosystemDomain.findMany({
    where: includeUnpublished ? {} : { isPublished: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
});

export const getTeam = cache(async () => {
  return db.teamMember.findMany({
    where: { isActive: true, isArchived: false },
    include: { role: true },
    orderBy: [{ role: { order: "asc" } }, { displayOrder: "asc" }, { name: "asc" }],
  });
});

export const getTeamWithRoles = cache(async () => {
  const [roles, members] = await Promise.all([
    db.teamRole.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    getTeam(),
  ]);
  return { roles, members };
});

export const eventInclude = {
  domains: { include: { domain: true } },
  speakers: { orderBy: { order: "asc" } },
  agenda: { orderBy: { order: "asc" } },
  faqs: { orderBy: { order: "asc" } },
  gallery: { orderBy: { order: "asc" } },
  partners: { include: { partner: true }, orderBy: { order: "asc" } },
  decks: { where: { isPublic: true }, orderBy: { createdAt: "desc" } },
  _count: { select: { registrations: true } },
} satisfies Prisma.EventInclude;

export type PublicEvent = Prisma.EventGetPayload<{ include: typeof eventInclude }>;

export const getPublishedEvents = cache(async () => {
  return db.event.findMany({
    where: { status: "PUBLISHED" },
    include: eventInclude,
    orderBy: { startsAt: "asc" },
  });
});

export const getEventBySlug = cache(async (slug: string) => {
  return db.event.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: eventInclude,
  });
});

export const getFeaturedEvents = cache(async (limit = 3) => {
  return db.event.findMany({
    where: { status: "PUBLISHED", isFeatured: true },
    include: eventInclude,
    orderBy: { startsAt: "asc" },
    take: limit,
  });
});

export const getUpcomingEvents = cache(async (limit = 4) => {
  return db.event.findMany({
    where: { status: "PUBLISHED", endsAt: { gte: new Date() } },
    include: eventInclude,
    orderBy: { startsAt: "asc" },
    take: limit,
  });
});

export const getAnnouncements = cache(async (limit?: number) => {
  return db.announcement.findMany({
    where: { status: "PUBLISHED", OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }] },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
});

export const getAnnouncementBySlug = cache(async (slug: string) => {
  return db.announcement.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
    },
  });
});

export const getPartners = cache(async () => {
  return db.partner.findMany({
    where: { isPublished: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
});

export const getPackages = cache(async () => {
  return db.sponsorshipPackage.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { priceInPaise: "asc" }],
  });
});

export const getGeneralDeck = cache(async () => {
  return db.sponsorshipDeck.findFirst({
    where: { isPublic: true, eventId: null },
    orderBy: { createdAt: "desc" },
  });
});

export const getPage = cache(async (slug: string) => {
  return db.page.findFirst({ where: { slug, status: "PUBLISHED" } });
});

export const getEventRegistrationFields = cache(async (eventId: string) => {
  return db.eventRegistrationField.findMany({
    where: { eventId },
    orderBy: { order: "asc" },
  });
});

export type RegistrationOpenState = {
  open: boolean;
  reason: string;
  seatsLeft: number | null;
};

export async function registrationState(event: PublicEvent): Promise<RegistrationOpenState> {
  const now = new Date();
  if (event.registrationStatus === "CLOSED") {
    return { open: false, reason: "Registration is closed.", seatsLeft: null };
  }
  if (event.registrationStatus === "PAUSED") {
    return { open: false, reason: "Registration is temporarily paused.", seatsLeft: null };
  }
  if (event.registrationOpensAt && now < event.registrationOpensAt) {
    return { open: false, reason: "Registration has not opened yet.", seatsLeft: null };
  }
  if (event.registrationClosesAt && now > event.registrationClosesAt) {
    return { open: false, reason: "The registration deadline has passed.", seatsLeft: null };
  }
  if (event.endsAt < now) {
    return { open: false, reason: "This event has already taken place.", seatsLeft: null };
  }

  let seatsLeft: number | null = null;
  if (event.capacity) {
    const taken = await db.eventRegistration.count({
      where: { eventId: event.id, status: { in: ["PENDING", "APPROVED", "CHECKED_IN"] } },
    });
    seatsLeft = Math.max(0, event.capacity - taken);
    if (seatsLeft === 0) {
      return { open: false, reason: "This event is at capacity.", seatsLeft: 0 };
    }
  }
  return { open: true, reason: "", seatsLeft };
}
