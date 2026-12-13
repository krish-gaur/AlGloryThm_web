"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { inquiryStatusSchema, leadUpdateSchema } from "@/lib/validation";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";

function revalidateLeads() {
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function updateLead(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("leads.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = leadUpdateSchema.safeParse({
      status: formData.get("status"),
      internalNotes: formData.get("internalNotes") ?? "",
    });
    if (!parsed.success) return fail("Check the lead fields.", zodFields(parsed.error));

    const lead = await db.partnershipInquiry.update({
      where: { id },
      data: {
        status: parsed.data.status,
        internalNotes: parsed.data.internalNotes ?? null,
      },
    });
    await recordAudit({
      actor: session.user,
      action: "lead.update",
      entityType: "PartnershipInquiry",
      entityId: id,
      summary: `Lead ${lead.companyName} set to ${lead.status}`,
    });
    revalidateLeads();
    return success("Lead updated.");
  } catch (error) {
    return friendlyError(error, "Could not update the lead.");
  }
}

export async function updateLeadStatus(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("leads.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = inquiryStatusSchema.safeParse(formData.get("status"));
    if (!parsed.success) return fail("Invalid lead status.");
    const lead = await db.partnershipInquiry.update({ where: { id }, data: { status: parsed.data } });
    await recordAudit({
      actor: session.user,
      action: "lead.status",
      entityType: "PartnershipInquiry",
      entityId: id,
      summary: `Lead ${lead.companyName} → ${lead.status}`,
    });
    revalidateLeads();
    return success(`Lead moved to ${parsed.data.toLowerCase().replace(/_/g, " ")}.`);
  } catch (error) {
    return friendlyError(error, "Could not update the lead status.");
  }
}

export async function addLeadNote(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("leads.manage");
    const inquiryId = String(formData.get("inquiryId") ?? "");
    const body = String(formData.get("body") ?? "").trim();
    if (body.length < 2) return fail("Write a note before saving.", { body: "Note is required." });
    await db.inquiryNote.create({
      data: { inquiryId, authorId: session.user.id, body: body.slice(0, 4000) },
    });
    await recordAudit({
      actor: session.user,
      action: "lead.note",
      entityType: "PartnershipInquiry",
      entityId: inquiryId,
      summary: "Added an internal note to a lead",
    });
    revalidateLeads();
    revalidatePath(`/admin/leads/${inquiryId}`);
    return success("Note added.");
  } catch (error) {
    return friendlyError(error, "Could not add the note.");
  }
}

export async function deleteLead(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("leads.manage");
    const id = String(formData.get("id") ?? "");
    const lead = await db.partnershipInquiry.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "lead.delete",
      entityType: "PartnershipInquiry",
      entityId: id,
      summary: `Deleted lead ${lead.companyName}`,
    });
    revalidateLeads();
    return success("Lead deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the lead.");
  }
}

export async function markContactMessageRead(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("contact.manage");
    const id = String(formData.get("id") ?? "");
    const message = await db.contactMessage.findUnique({ where: { id } });
    if (!message) return fail("Message not found.");
    await db.contactMessage.update({ where: { id }, data: { isRead: !message.isRead } });
    await recordAudit({
      actor: session.user,
      action: "contact.read",
      entityType: "ContactMessage",
      entityId: id,
      summary: `${message.isRead ? "Marked unread" : "Marked read"} contact message from ${message.name}`,
    });
    revalidatePath("/admin/contact");
    return success("Message updated.");
  } catch (error) {
    return friendlyError(error, "Could not update the message.");
  }
}

export async function deleteContactMessage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("contact.manage");
    const id = String(formData.get("id") ?? "");
    const message = await db.contactMessage.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "contact.delete",
      entityType: "ContactMessage",
      entityId: id,
      summary: `Deleted contact message from ${message.name}`,
    });
    revalidatePath("/admin/contact");
    return success("Message deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the message.");
  }
}
