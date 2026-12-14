"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import {
  agendaItemSchema,
  eventSchema,
  faqSchema,
  galleryImageSchema,
  registrationFieldSchema,
  speakerSchema,
} from "@/lib/validation";
import { slugify, toDate } from "@/lib/utils";
import { fail, friendlyError, success, zodFields, isRedirectError, type AdminState } from "@/lib/actions/admin/types";

function revalidateEvents(slug?: string) {
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/ecosystem");
  revalidatePath("/admin/events");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/events/${slug}`);
}

async function uniqueEventSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || "event";
  let candidate = root;
  let counter = 1;
  while (counter < 100) {
    const existing = await db.event.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === ignoreId) return candidate;
    counter += 1;
    candidate = `${root}-${counter}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveEvent(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const domainIds = formData.getAll("domainIds").filter((value): value is string => typeof value === "string");

    const parsed = eventSchema.safeParse({
      title: formData.get("title"),
      slug: formData.get("slug") ?? "",
      tagline: formData.get("tagline") ?? "",
      description: formData.get("description"),
      bannerUrl: formData.get("bannerUrl") ?? "",
      startsAt: formData.get("startsAt"),
      endsAt: formData.get("endsAt"),
      venue: formData.get("venue") ?? "",
      location: formData.get("location") ?? "",
      mode: formData.get("mode") ?? "OFFLINE",
      capacity: formData.get("capacity") ?? "",
      registrationOpensAt: formData.get("registrationOpensAt") ?? "",
      registrationClosesAt: formData.get("registrationClosesAt") ?? "",
      registrationStatus: formData.get("registrationStatus") ?? "CLOSED",
      approvalRequired: formData.get("approvalRequired"),
      isFeatured: formData.get("isFeatured"),
      status: formData.get("status") ?? "DRAFT",
      domainIds,
      seoTitle: formData.get("seoTitle") ?? "",
      seoDescription: formData.get("seoDescription") ?? "",
    });

    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));
    const data = parsed.data;

    const startsAt = new Date(data.startsAt);
    const endsAt = new Date(data.endsAt);
    const registrationOpensAt = toDate(data.registrationOpensAt);
    const registrationClosesAt = toDate(data.registrationClosesAt);

    const validDomains = await db.ecosystemDomain.findMany({
      where: { id: { in: data.domainIds } },
      select: { id: true },
    });

    const base = {
      title: data.title,
      tagline: data.tagline ?? null,
      description: data.description,
      bannerUrl: data.bannerUrl ?? null,
      startsAt,
      endsAt,
      venue: data.venue ?? null,
      location: data.location ?? null,
      mode: data.mode,
      capacity: data.capacity ?? null,
      registrationOpensAt,
      registrationClosesAt,
      registrationStatus: data.registrationStatus,
      approvalRequired: data.approvalRequired,
      isFeatured: data.isFeatured,
      status: data.status,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
    };

    if (id) {
      const existing = await db.event.findUnique({ where: { id } });
      if (!existing) return fail("Event not found.");
      let slug = existing.slug;
      if (data.slug && slugify(data.slug) !== existing.slug) {
        slug = await uniqueEventSlug(data.slug, id);
      }
      await db.event.update({
        where: { id },
        data: {
          ...base,
          slug,
          publishedAt: data.status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
        },
      });
      await db.eventDomain.deleteMany({ where: { eventId: id } });
      if (validDomains.length > 0) {
        await db.eventDomain.createMany({
          data: validDomains.map((domain) => ({ eventId: id, domainId: domain.id })),
          skipDuplicates: true,
        });
      }
      await upsertSeo(id, data.seoTitle, data.seoDescription);
      await recordAudit({
        actor: session.user,
        action: "event.update",
        entityType: "Event",
        entityId: id,
        summary: `Updated event ${data.title} (${data.status})`,
      });
      revalidateEvents(slug);
    } else {
      const slug = await uniqueEventSlug(data.slug || data.title);
      const created = await db.event.create({
        data: {
          ...base,
          slug,
          createdById: session.user.id,
          domains: { create: validDomains.map((domain) => ({ domainId: domain.id })) },
        },
      });
      await upsertSeo(created.id, data.seoTitle, data.seoDescription);
      await recordAudit({
        actor: session.user,
        action: "event.create",
        entityType: "Event",
        entityId: created.id,
        summary: `Created event ${created.title}`,
      });
      revalidateEvents(slug);
      redirect(`/admin/events/${created.id}?ok=created`);
    }

    return success("Event saved.");
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return friendlyError(error, "Could not save the event.");
  }
}

async function upsertSeo(eventId: string, title?: string | null, description?: string | null) {
  if (!title && !description) return;
  await db.seoMetadata.upsert({
    where: { entityType_entityId: { entityType: "event", entityId: eventId } },
    update: { title: title || null, description: description || null },
    create: { entityType: "event", entityId: eventId, title: title || null, description: description || null },
  });
}

export async function setEventStatus(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const status = String(formData.get("status") ?? "");
    if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) return fail("Invalid status.");
    const existing = await db.event.findUnique({ where: { id } });
    if (!existing) return fail("Event not found.");
    await db.event.update({
      where: { id },
      data: {
        status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
        publishedAt: status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
      },
    });
    await recordAudit({
      actor: session.user,
      action: `event.${status.toLowerCase()}`,
      entityType: "Event",
      entityId: id,
      summary: `Set event ${existing.title} to ${status}`,
    });
    revalidateEvents(existing.slug);
    return success(`Event ${status.toLowerCase()}.`);
  } catch (error) {
    return friendlyError(error, "Could not change the event status.");
  }
}

export async function toggleEventFeatured(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const event = await db.event.findUnique({ where: { id } });
    if (!event) return fail("Event not found.");
    await db.event.update({ where: { id }, data: { isFeatured: !event.isFeatured } });
    await recordAudit({
      actor: session.user,
      action: "event.feature",
      entityType: "Event",
      entityId: id,
      summary: `${event.isFeatured ? "Unfeatured" : "Featured"} ${event.title}`,
    });
    revalidateEvents(event.slug);
    return success("Featured flag updated.");
  } catch (error) {
    return friendlyError(error, "Could not update the event.");
  }
}

export async function deleteEvent(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const registrations = await db.eventRegistration.count({ where: { eventId: id } });
    if (registrations > 0) {
      return fail(`This event has ${registrations} registration(s). Archive it instead of deleting.`);
    }
    const event = await db.event.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "event.delete",
      entityType: "Event",
      entityId: id,
      summary: `Deleted event ${event.title}`,
    });
    revalidateEvents(event.slug);
    return success("Event deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the event.");
  }
}

// ── Agenda ────────────────────────────────────────────────────────────
export async function saveAgendaItem(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const eventId = String(formData.get("eventId") ?? "");
    const id = String(formData.get("id") ?? "");
    const parsed = agendaItemSchema.safeParse({
      timeLabel: formData.get("timeLabel"),
      title: formData.get("title"),
      description: formData.get("description") ?? "",
      speakerName: formData.get("speakerName") ?? "",
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the agenda fields.", zodFields(parsed.error));
    const data = {
      timeLabel: parsed.data.timeLabel,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      speakerName: parsed.data.speakerName ?? null,
      order: parsed.data.order,
    };
    if (id) {
      await db.eventAgendaItem.update({ where: { id }, data });
    } else {
      await db.eventAgendaItem.create({ data: { ...data, eventId } });
    }
    await recordAudit({
      actor: session.user,
      action: id ? "event.agenda.update" : "event.agenda.create",
      entityType: "Event",
      entityId: eventId,
      summary: `${id ? "Updated" : "Added"} agenda item ${data.title}`,
    });
    const event = await db.event.findUnique({ where: { id: eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${eventId}`);
    return success("Agenda saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the agenda item.");
  }
}

export async function deleteAgendaItem(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const item = await db.eventAgendaItem.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "event.agenda.delete",
      entityType: "Event",
      entityId: item.eventId,
      summary: `Deleted agenda item ${item.title}`,
    });
    const event = await db.event.findUnique({ where: { id: item.eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${item.eventId}`);
    return success("Agenda item removed.");
  } catch (error) {
    return friendlyError(error, "Could not remove the agenda item.");
  }
}

// ── Speakers ──────────────────────────────────────────────────────────
export async function saveSpeaker(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const eventId = String(formData.get("eventId") ?? "");
    const id = String(formData.get("id") ?? "");
    const parsed = speakerSchema.safeParse({
      name: formData.get("name"),
      title: formData.get("title") ?? "",
      organization: formData.get("organization") ?? "",
      bio: formData.get("bio") ?? "",
      photoUrl: formData.get("photoUrl") ?? "",
      linkedinUrl: formData.get("linkedinUrl") ?? "",
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the speaker fields.", zodFields(parsed.error));
    const data = {
      name: parsed.data.name,
      title: parsed.data.title ?? null,
      organization: parsed.data.organization ?? null,
      bio: parsed.data.bio ?? null,
      photoUrl: parsed.data.photoUrl ?? null,
      linkedinUrl: parsed.data.linkedinUrl ?? null,
      order: parsed.data.order,
    };
    if (id) {
      await db.eventSpeaker.update({ where: { id }, data });
    } else {
      await db.eventSpeaker.create({ data: { ...data, eventId } });
    }
    const event = await db.event.findUnique({ where: { id: eventId } });
    await recordAudit({
      actor: session.user,
      action: id ? "event.speaker.update" : "event.speaker.create",
      entityType: "Event",
      entityId: eventId,
      summary: `${id ? "Updated" : "Added"} speaker ${data.name}`,
    });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${eventId}`);
    return success("Speaker saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the speaker.");
  }
}

export async function deleteSpeaker(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const speaker = await db.eventSpeaker.delete({ where: { id } });
    const event = await db.event.findUnique({ where: { id: speaker.eventId } });
    await recordAudit({
      actor: session.user,
      action: "event.speaker.delete",
      entityType: "Event",
      entityId: speaker.eventId,
      summary: `Deleted speaker ${speaker.name}`,
    });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${speaker.eventId}`);
    return success("Speaker removed.");
  } catch (error) {
    return friendlyError(error, "Could not remove the speaker.");
  }
}

// ── FAQs ──────────────────────────────────────────────────────────────
export async function saveFaq(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("events.manage");
    const eventId = String(formData.get("eventId") ?? "");
    const id = String(formData.get("id") ?? "");
    const parsed = faqSchema.safeParse({
      question: formData.get("question"),
      answer: formData.get("answer"),
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the FAQ fields.", zodFields(parsed.error));
    if (id) {
      await db.eventFaq.update({ where: { id }, data: parsed.data });
    } else {
      await db.eventFaq.create({ data: { ...parsed.data, eventId } });
    }
    const event = await db.event.findUnique({ where: { id: eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${eventId}`);
    return success("FAQ saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the FAQ.");
  }
}

export async function deleteFaq(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const faq = await db.eventFaq.delete({ where: { id } });
    const event = await db.event.findUnique({ where: { id: faq.eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${faq.eventId}`);
    return success("FAQ removed.");
  } catch (error) {
    return friendlyError(error, "Could not remove the FAQ.");
  }
}

// ── Registration fields ───────────────────────────────────────────────
export async function saveRegistrationField(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("registrations.manage");
    const eventId = String(formData.get("eventId") ?? "");
    const id = String(formData.get("id") ?? "");
    const parsed = registrationFieldSchema.safeParse({
      label: formData.get("label"),
      type: formData.get("type") ?? "TEXT",
      placeholder: formData.get("placeholder") ?? "",
      helpText: formData.get("helpText") ?? "",
      options: formData.get("options") ?? "",
      required: formData.get("required"),
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the field settings.", zodFields(parsed.error));

    const options = parsed.data.options
      ? parsed.data.options.split(/[\n,]/).map((value) => value.trim()).filter(Boolean)
      : [];

    if (parsed.data.type === "SELECT" && options.length === 0) {
      return fail("Select fields need at least one option.", { options: "Add options separated by commas." });
    }

    const baseKey = slugify(parsed.data.label).replace(/-/g, "_") || "question";
    let key = baseKey;
    if (!id) {
      let counter = 1;
      while (await db.eventRegistrationField.findUnique({ where: { eventId_key: { eventId, key } } })) {
        counter += 1;
        key = `${baseKey}_${counter}`;
      }
    }

    const data = {
      label: parsed.data.label,
      type: parsed.data.type,
      placeholder: parsed.data.placeholder ?? null,
      helpText: parsed.data.helpText ?? null,
      options: typeof options === "string" ? options : options.join(", "),
      required: parsed.data.required,
      order: parsed.data.order,
    };

    if (id) {
      await db.eventRegistrationField.update({ where: { id }, data });
    } else {
      await db.eventRegistrationField.create({ data: { ...data, eventId, key } });
    }
    const event = await db.event.findUnique({ where: { id: eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${eventId}`);
    return success("Registration field saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the registration field.");
  }
}

export async function deleteRegistrationField(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("registrations.manage");
    const id = String(formData.get("id") ?? "");
    const field = await db.eventRegistrationField.delete({ where: { id } });
    const event = await db.event.findUnique({ where: { id: field.eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${field.eventId}`);
    return success("Registration field removed.");
  } catch (error) {
    return friendlyError(error, "Could not remove the field.");
  }
}

// ── Gallery ───────────────────────────────────────────────────────────
export async function saveGalleryImage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("events.manage");
    const eventId = String(formData.get("eventId") ?? "");
    const id = String(formData.get("id") ?? "");
    const parsed = galleryImageSchema.safeParse({
      url: formData.get("url"),
      altText: formData.get("altText") ?? "",
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the gallery fields.", zodFields(parsed.error));
    if (id) {
      await db.eventGalleryImage.update({ where: { id }, data: parsed.data });
    } else {
      await db.eventGalleryImage.create({ data: { ...parsed.data, eventId } });
    }
    const event = await db.event.findUnique({ where: { id: eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${eventId}`);
    return success("Gallery image saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the gallery image.");
  }
}

export async function deleteGalleryImage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const image = await db.eventGalleryImage.delete({ where: { id } });
    const event = await db.event.findUnique({ where: { id: image.eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${image.eventId}`);
    return success("Gallery image removed.");
  } catch (error) {
    return friendlyError(error, "Could not remove the gallery image.");
  }
}

// ── Event partners ────────────────────────────────────────────────────
export async function linkEventPartner(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("events.manage");
    const eventId = String(formData.get("eventId") ?? "");
    const partnerId = String(formData.get("partnerId") ?? "");
    const tier = String(formData.get("tier") ?? "PARTNER");
    if (!partnerId) return fail("Choose a partner to link.");
    const existing = await db.eventPartner.findUnique({ where: { eventId_partnerId: { eventId, partnerId } } });
    if (existing) return fail("This partner is already linked to the event.");
    await db.eventPartner.create({ data: { eventId, partnerId, tier } });
    const event = await db.event.findUnique({ where: { id: eventId } });
    const partner = await db.partner.findUnique({ where: { id: partnerId } });
    await recordAudit({
      actor: session.user,
      action: "event.partner.link",
      entityType: "Event",
      entityId: eventId,
      summary: `Linked partner ${partner?.name ?? partnerId} to ${event?.title ?? eventId}`,
    });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${eventId}`);
    return success("Partner linked.");
  } catch (error) {
    return friendlyError(error, "Could not link the partner.");
  }
}

export async function unlinkEventPartner(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    await requireAdminAction("events.manage");
    const id = String(formData.get("id") ?? "");
    const link = await db.eventPartner.delete({ where: { id } });
    const event = await db.event.findUnique({ where: { id: link.eventId } });
    revalidateEvents(event?.slug);
    revalidatePath(`/admin/events/${link.eventId}`);
    return success("Partner unlinked.");
  } catch (error) {
    return friendlyError(error, "Could not unlink the partner.");
  }
}
