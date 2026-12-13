"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { announcementSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";

function revalidateAnnouncements() {
  revalidatePath("/");
  revalidatePath("/announcements");
  revalidatePath("/admin/announcements");
}

export async function saveAnnouncement(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("announcements.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = announcementSchema.safeParse({
      title: formData.get("title"),
      slug: formData.get("slug") ?? "",
      description: formData.get("description"),
      coverImageUrl: formData.get("coverImageUrl") ?? "",
      category: formData.get("category") ?? "COMMUNITY_NEWS",
      publishedAt: formData.get("publishedAt") ?? "",
      status: formData.get("status") ?? "DRAFT",
      isFeatured: formData.get("isFeatured"),
      externalUrl: formData.get("externalUrl") ?? "",
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    const publishedAt = parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : null;
    if (publishedAt && Number.isNaN(publishedAt.getTime())) {
      return fail("Published date is invalid.", { publishedAt: "Enter a valid date and time." });
    }

    const publishedAtValue =
      parsed.data.status === "PUBLISHED" ? publishedAt ?? new Date() : publishedAt;

    if (id) {
      const data = {
        title: parsed.data.title,
        description: parsed.data.description,
        coverImageUrl: parsed.data.coverImageUrl ?? null,
        category: parsed.data.category,
        publishedAt: publishedAtValue,
        status: parsed.data.status,
        isFeatured: parsed.data.isFeatured,
        externalUrl: parsed.data.externalUrl ?? null,
      };
      const existing = await db.announcement.findUnique({ where: { id } });
      if (!existing) return fail("Announcement not found.");
      if (parsed.data.slug && parsed.data.slug !== existing.slug) {
        const clash = await db.announcement.findUnique({ where: { slug: parsed.data.slug } });
        if (clash) return fail("That slug is already in use.", { slug: "Slug must be unique." });
        await db.announcement.update({ where: { id }, data: { ...data, slug: parsed.data.slug } });
      } else {
        await db.announcement.update({ where: { id }, data });
      }
      await recordAudit({
        actor: session.user,
        action: "announcement.update",
        entityType: "Announcement",
        entityId: id,
        summary: `Updated announcement ${parsed.data.title} (${parsed.data.status})`,
      });
    } else {
      const base = slugify(parsed.data.slug || parsed.data.title) || "announcement";
      let slug = base;
      let counter = 1;
      while (await db.announcement.findUnique({ where: { slug } })) {
        counter += 1;
        slug = `${base}-${counter}`;
      }
      const created = await db.announcement.create({
        data: {
          title: parsed.data.title,
          slug,
          description: parsed.data.description,
          coverImageUrl: parsed.data.coverImageUrl ?? null,
          category: parsed.data.category,
          publishedAt: publishedAtValue,
          status: parsed.data.status,
          isFeatured: parsed.data.isFeatured,
          externalUrl: parsed.data.externalUrl ?? null,
          authorId: session.user.id,
        },
      });
      await recordAudit({
        actor: session.user,
        action: "announcement.create",
        entityType: "Announcement",
        entityId: created.id,
        summary: `Created announcement ${created.title} (${created.status})`,
      });
    }

    revalidateAnnouncements();
    return success("Announcement saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the announcement.");
  }
}

export async function setAnnouncementStatus(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("announcements.manage");
    const id = String(formData.get("id") ?? "");
    const status = String(formData.get("status") ?? "");
    if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) return fail("Invalid status.");
    const announcement = await db.announcement.update({
      where: { id },
      data: {
        status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
        publishedAt: status === "PUBLISHED" ? new Date() : undefined,
      },
    });
    await recordAudit({
      actor: session.user,
      action: `announcement.${status.toLowerCase()}`,
      entityType: "Announcement",
      entityId: id,
      summary: `${status === "PUBLISHED" ? "Published" : status === "ARCHIVED" ? "Archived" : "Unpublished"} ${announcement.title}`,
    });
    revalidateAnnouncements();
    return success(`Announcement ${status.toLowerCase()}.`);
  } catch (error) {
    return friendlyError(error, "Could not change the announcement status.");
  }
}

export async function toggleAnnouncementFeatured(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("announcements.manage");
    const id = String(formData.get("id") ?? "");
    const announcement = await db.announcement.findUnique({ where: { id } });
    if (!announcement) return fail("Announcement not found.");
    await db.announcement.update({ where: { id }, data: { isFeatured: !announcement.isFeatured } });
    await recordAudit({
      actor: session.user,
      action: "announcement.feature",
      entityType: "Announcement",
      entityId: id,
      summary: `${announcement.isFeatured ? "Unfeatured" : "Featured"} ${announcement.title}`,
    });
    revalidateAnnouncements();
    return success("Featured flag updated.");
  } catch (error) {
    return friendlyError(error, "Could not update the announcement.");
  }
}

export async function deleteAnnouncement(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("announcements.manage");
    const id = String(formData.get("id") ?? "");
    const announcement = await db.announcement.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "announcement.delete",
      entityType: "Announcement",
      entityId: id,
      summary: `Deleted announcement ${announcement.title}`,
    });
    revalidateAnnouncements();
    return success("Announcement deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the announcement.");
  }
}
