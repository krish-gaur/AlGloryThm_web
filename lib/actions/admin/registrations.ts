"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { fail, friendlyError, success, type AdminState } from "@/lib/actions/admin/types";

const STATUSES = ["PENDING", "APPROVED", "REJECTED", "WAITLISTED", "CANCELLED", "CHECKED_IN"] as const;

function revalidateRegistrations(eventSlug?: string) {
  revalidatePath("/admin/registrations");
  revalidatePath("/admin");
  revalidatePath("/admin/events");
  if (eventSlug) revalidatePath(`/events/${eventSlug}`);
}

export async function updateRegistrationStatus(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("registrations.manage");
    const id = String(formData.get("id") ?? "");
    const status = String(formData.get("status") ?? "");
    if (!STATUSES.includes(status as (typeof STATUSES)[number])) return fail("Invalid registration status.");

    const registration = await db.eventRegistration.findUnique({
      where: { id },
      include: { event: { select: { title: true, slug: true, capacity: true } } },
    });
    if (!registration) return fail("Registration not found.");

    if (status === "APPROVED" && registration.event.capacity) {
      const approved = await db.eventRegistration.count({
        where: {
          eventId: registration.eventId,
          status: { in: ["APPROVED", "CHECKED_IN"] },
          id: { not: id },
        },
      });
      if (approved >= registration.event.capacity) {
        return fail("Approving this registration would exceed the event capacity.");
      }
    }

    await db.eventRegistration.update({
      where: { id },
      data: { status: status as (typeof STATUSES)[number] },
    });
    await recordAudit({
      actor: session.user,
      action: "registration.status",
      entityType: "EventRegistration",
      entityId: id,
      summary: `${registration.fullName} set to ${status} for ${registration.event.title}`,
    });
    revalidateRegistrations(registration.event.slug);
    return success(`Registration marked ${status.toLowerCase()}.`);
  } catch (error) {
    return friendlyError(error, "Could not update the registration.");
  }
}

export async function updateRegistrationNotes(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("registrations.manage");
    const id = String(formData.get("id") ?? "");
    const notes = String(formData.get("adminNotes") ?? "").slice(0, 2000);
    const registration = await db.eventRegistration.update({
      where: { id },
      data: { adminNotes: notes || null },
      include: { event: { select: { slug: true, title: true } } },
    });
    await recordAudit({
      actor: session.user,
      action: "registration.notes",
      entityType: "EventRegistration",
      entityId: id,
      summary: `Updated internal notes for ${registration.fullName}`,
    });
    revalidateRegistrations(registration.event.slug);
    return success("Notes saved.");
  } catch (error) {
    return friendlyError(error, "Could not save notes.");
  }
}

export async function deleteRegistration(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("registrations.manage");
    const id = String(formData.get("id") ?? "");
    const registration = await db.eventRegistration.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "registration.delete",
      entityType: "EventRegistration",
      entityId: id,
      summary: `Deleted registration ${registration.registrationCode}`,
    });
    revalidateRegistrations();
    return success("Registration deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the registration.");
  }
}
