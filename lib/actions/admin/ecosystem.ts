"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { ecosystemDomainSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";

function revalidateDomains() {
  revalidatePath("/");
  revalidatePath("/ecosystem");
  revalidatePath("/admin/ecosystem");
}

export async function saveDomain(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("ecosystem.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = ecosystemDomainSchema.safeParse({
      name: formData.get("name"),
      description: formData.get("description"),
      imageUrl: formData.get("imageUrl") ?? "",
      icon: formData.get("icon") ?? "Sparkles",
      accent: formData.get("accent") ?? "violet",
      order: formData.get("order") ?? 0,
      isPublished: formData.get("isPublished"),
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    if (id) {
      await db.ecosystemDomain.update({
        where: { id },
        data: {
          name: parsed.data.name,
          description: parsed.data.description,
          imageUrl: parsed.data.imageUrl ?? null,
          icon: parsed.data.icon,
          accent: parsed.data.accent,
          order: parsed.data.order,
          isPublished: parsed.data.isPublished,
        },
      });
      await recordAudit({
        actor: session.user,
        action: "ecosystem.update",
        entityType: "EcosystemDomain",
        entityId: id,
        summary: `Updated domain ${parsed.data.name}`,
      });
    } else {
      const base = slugify(parsed.data.name) || "domain";
      let slug = base;
      let counter = 1;
      while (await db.ecosystemDomain.findUnique({ where: { slug } })) {
        counter += 1;
        slug = `${base}-${counter}`;
      }
      const created = await db.ecosystemDomain.create({
        data: {
          name: parsed.data.name,
          slug,
          description: parsed.data.description,
          imageUrl: parsed.data.imageUrl ?? null,
          icon: parsed.data.icon,
          accent: parsed.data.accent,
          order: parsed.data.order,
          isPublished: parsed.data.isPublished,
        },
      });
      await recordAudit({
        actor: session.user,
        action: "ecosystem.create",
        entityType: "EcosystemDomain",
        entityId: created.id,
        summary: `Created domain ${created.name}`,
      });
    }

    revalidateDomains();
    return success("Ecosystem domain saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the domain.");
  }
}

export async function deleteDomain(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("ecosystem.manage");
    const id = String(formData.get("id") ?? "");
    const linked = await db.eventDomain.count({ where: { domainId: id } });
    if (linked > 0) return fail(`This domain is linked to ${linked} event(s). Remove those links first.`);
    const domain = await db.ecosystemDomain.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "ecosystem.delete",
      entityType: "EcosystemDomain",
      entityId: id,
      summary: `Deleted domain ${domain.name}`,
    });
    revalidateDomains();
    return success("Domain deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the domain.");
  }
}
