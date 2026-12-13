"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { deckSchema, partnerSchema, sponsorshipPackageSchema } from "@/lib/validation";
import { parseRupeesToPaise, slugify } from "@/lib/utils";
import { saveUpload, safeOriginalName, validateUpload, UploadError } from "@/lib/storage";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";

function revalidatePartnerships() {
  revalidatePath("/");
  revalidatePath("/partners");
  revalidatePath("/partner-with-us");
  revalidatePath("/admin/partners");
  revalidatePath("/admin/packages");
  revalidatePath("/admin/decks");
  revalidatePath("/events");
}

export async function savePartner(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("partners.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = partnerSchema.safeParse({
      name: formData.get("name"),
      slug: formData.get("slug") ?? "",
      logoUrl: formData.get("logoUrl") ?? "",
      websiteUrl: formData.get("websiteUrl") ?? "",
      description: formData.get("description") ?? "",
      type: formData.get("type") ?? "TECHNOLOGY",
      isPublished: formData.get("isPublished"),
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    const data = {
      name: parsed.data.name,
      logoUrl: parsed.data.logoUrl ?? null,
      websiteUrl: parsed.data.websiteUrl ?? null,
      description: parsed.data.description ?? null,
      type: parsed.data.type,
      isPublished: parsed.data.isPublished,
      order: parsed.data.order,
    };

    if (id) {
      const existing = await db.partner.findUnique({ where: { id } });
      if (!existing) return fail("Partner not found.");
      let slug = existing.slug;
      const requested = slugify(parsed.data.slug || parsed.data.name);
      if (requested && requested !== existing.slug) {
        const clash = await db.partner.findUnique({ where: { slug: requested } });
        if (clash) return fail("That slug is already in use.", { slug: "Slug must be unique." });
        slug = requested;
      }
      await db.partner.update({ where: { id }, data: { ...data, slug } });
      await recordAudit({
        actor: session.user,
        action: "partner.update",
        entityType: "Partner",
        entityId: id,
        summary: `Updated partner ${parsed.data.name}`,
      });
    } else {
      const base = slugify(parsed.data.slug || parsed.data.name) || "partner";
      let slug = base;
      let counter = 1;
      while (await db.partner.findUnique({ where: { slug } })) {
        counter += 1;
        slug = `${base}-${counter}`;
      }
      const created = await db.partner.create({ data: { ...data, slug } });
      await recordAudit({
        actor: session.user,
        action: "partner.create",
        entityType: "Partner",
        entityId: created.id,
        summary: `Created partner ${created.name}`,
      });
    }
    revalidatePartnerships();
    return success("Partner saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the partner.");
  }
}

export async function deletePartner(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("partners.manage");
    const id = String(formData.get("id") ?? "");
    const partner = await db.partner.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "partner.delete",
      entityType: "Partner",
      entityId: id,
      summary: `Deleted partner ${partner.name}`,
    });
    revalidatePartnerships();
    return success("Partner deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the partner.");
  }
}

export async function savePackage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("packages.manage");
    const id = String(formData.get("id") ?? "");
    const benefits = String(formData.get("benefits") ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const parsed = sponsorshipPackageSchema.safeParse({
      name: formData.get("name"),
      slug: formData.get("slug") ?? "",
      priceRupees: formData.get("priceRupees"),
      description: formData.get("description"),
      benefits,
      logoPlacements: formData.get("logoPlacements") ?? "",
      speakingOpportunities: formData.get("speakingOpportunities") ?? "",
      socialMediaPromotion: formData.get("socialMediaPromotion") ?? "",
      boothOpportunities: formData.get("boothOpportunities") ?? "",
      eventBranding: formData.get("eventBranding") ?? "",
      customDeliverables: formData.get("customDeliverables") ?? "",
      order: formData.get("order") ?? 0,
      isActive: formData.get("isActive"),
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    const data = {
      name: parsed.data.name,
      priceInPaise: parseRupeesToPaise(parsed.data.priceRupees),
      description: parsed.data.description,
      benefits,
      logoPlacements: parsed.data.logoPlacements ?? null,
      speakingOpportunities: parsed.data.speakingOpportunities ?? null,
      socialMediaPromotion: parsed.data.socialMediaPromotion ?? null,
      boothOpportunities: parsed.data.boothOpportunities ?? null,
      eventBranding: parsed.data.eventBranding ?? null,
      customDeliverables: parsed.data.customDeliverables ?? null,
      order: parsed.data.order,
      isActive: parsed.data.isActive,
    };

    if (id) {
      const existing = await db.sponsorshipPackage.findUnique({ where: { id } });
      if (!existing) return fail("Package not found.");
      let slug = existing.slug;
      if (parsed.data.slug && parsed.data.slug !== existing.slug) {
        const clash = await db.sponsorshipPackage.findUnique({ where: { slug: parsed.data.slug } });
        if (clash) return fail("That slug is already in use.", { slug: "Slug must be unique." });
        slug = parsed.data.slug;
      }
      await db.sponsorshipPackage.update({ where: { id }, data: { ...data, slug } });
      await recordAudit({
        actor: session.user,
        action: "package.update",
        entityType: "SponsorshipPackage",
        entityId: id,
        summary: `Updated sponsorship package ${parsed.data.name}`,
      });
    } else {
      const base = slugify(parsed.data.slug || parsed.data.name) || "package";
      let slug = base;
      let counter = 1;
      while (await db.sponsorshipPackage.findUnique({ where: { slug } })) {
        counter += 1;
        slug = `${base}-${counter}`;
      }
      const created = await db.sponsorshipPackage.create({ data: { ...data, slug } });
      await recordAudit({
        actor: session.user,
        action: "package.create",
        entityType: "SponsorshipPackage",
        entityId: created.id,
        summary: `Created sponsorship package ${created.name}`,
      });
    }
    revalidatePartnerships();
    return success("Sponsorship package saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the package.");
  }
}

export async function deletePackage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("packages.manage");
    const id = String(formData.get("id") ?? "");
    const pkg = await db.sponsorshipPackage.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "package.delete",
      entityType: "SponsorshipPackage",
      entityId: id,
      summary: `Deleted sponsorship package ${pkg.name}`,
    });
    revalidatePartnerships();
    return success("Package deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the package.");
  }
}

export async function saveDeck(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("decks.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = deckSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description") ?? "",
      isPublic: formData.get("isPublic"),
      eventId: formData.get("eventId") ?? "",
      replacesId: formData.get("replacesId") ?? "",
    });
    if (!parsed.success) return fail("Check the deck fields.", zodFields(parsed.error));

    const file = formData.get("file");
    const hasFile = file instanceof File && file.size > 0;

    const existing = id ? await db.sponsorshipDeck.findUnique({ where: { id } }) : null;
    if (id && !existing) return fail("Deck not found.");
    if (!id && !hasFile) return fail("Attach a PDF file for the deck.", { file: "A PDF is required." });

    let fileUrl = existing?.fileUrl ?? "";
    let fileName = existing?.fileName ?? "";
    let fileSize = existing?.fileSize ?? 0;
    let mediaId: string | null = null;

    if (hasFile) {
      const pdf = file as File;
      validateUpload({ type: pdf.type, size: pdf.size, name: pdf.name }, "pdf");
      const stored = await saveUpload(pdf, "pdf");
      const asset = await db.mediaAsset.create({
        data: {
          filename: stored.filename,
          originalName: safeOriginalName(pdf.name),
          mimeType: stored.mimeType,
          size: stored.size,
          url: stored.url,
          category: "sponsorship-deck",
          isPrivate: !parsed.data.isPublic,
          uploadedById: session.user.id,
        },
      });
      mediaId = asset.id;
      fileUrl = stored.url;
      fileName = asset.originalName;
      fileSize = stored.size;
    }

    // Versioning: replacing an earlier deck increments its version.
    let version = existing?.version ?? 1;
    const replacesId = parsed.data.replacesId || null;
    if (!id && replacesId) {
      const previous = await db.sponsorshipDeck.findUnique({ where: { id: replacesId } });
      if (previous) version = previous.version + 1;
    }

    const event = parsed.data.eventId
      ? await db.event.findUnique({ where: { id: parsed.data.eventId }, select: { id: true, slug: true } })
      : null;
    if (parsed.data.eventId && !event) return fail("Selected event does not exist.", { eventId: "Event not found." });

    if (id) {
      const updated = await db.sponsorshipDeck.update({
        where: { id },
        data: {
          title: parsed.data.title,
          description: parsed.data.description ?? null,
          isPublic: parsed.data.isPublic,
          eventId: event?.id ?? null,
          fileUrl,
          fileName,
          fileSize,
          version,
          replacesId,
        },
      });
      if (mediaId) {
        await db.mediaAsset.update({ where: { id: mediaId }, data: { category: "sponsorship-deck" } });
      }
      await db.mediaAsset.updateMany({
        where: { url: fileUrl },
        data: { isPrivate: !updated.isPublic },
      });
      await recordAudit({
        actor: session.user,
        action: "deck.update",
        entityType: "SponsorshipDeck",
        entityId: id,
        summary: `Updated deck ${updated.title} (v${updated.version})`,
      });
    } else {
      const created = await db.sponsorshipDeck.create({
        data: {
          title: parsed.data.title,
          description: parsed.data.description ?? null,
          isPublic: parsed.data.isPublic,
          eventId: event?.id ?? null,
          fileUrl,
          fileName,
          fileSize,
          version,
          replacesId,
        },
      });
      await recordAudit({
        actor: session.user,
        action: "deck.create",
        entityType: "SponsorshipDeck",
        entityId: created.id,
        summary: `Uploaded deck ${created.title} (v${created.version})`,
      });
    }

    revalidatePath("/admin/decks");
    revalidatePath("/partner-with-us");
    if (event?.slug) revalidatePath(`/events/${event.slug}`);
    return success("Sponsorship deck saved.");
  } catch (error) {
    if (error instanceof UploadError) return fail(error.message, { file: error.message });
    return friendlyError(error, "Could not save the deck.");
  }
}

export async function toggleDeckPublic(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("decks.manage");
    const id = String(formData.get("id") ?? "");
    const deck = await db.sponsorshipDeck.findUnique({ where: { id } });
    if (!deck) return fail("Deck not found.");
    const isPublic = !deck.isPublic;
    await db.sponsorshipDeck.update({ where: { id }, data: { isPublic } });
    await db.mediaAsset.updateMany({ where: { url: deck.fileUrl }, data: { isPrivate: !isPublic } });
    await recordAudit({
      actor: session.user,
      action: "deck.visibility",
      entityType: "SponsorshipDeck",
      entityId: id,
      summary: `${isPublic ? "Published" : "Made private"} deck ${deck.title}`,
    });
    revalidatePath("/admin/decks");
    revalidatePath("/partner-with-us");
    revalidatePath("/events");
    return success(isPublic ? "Deck is now public." : "Deck is now private.");
  } catch (error) {
    return friendlyError(error, "Could not update the deck visibility.");
  }
}

export async function deleteDeck(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("decks.manage");
    const id = String(formData.get("id") ?? "");
    const deck = await db.sponsorshipDeck.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "deck.delete",
      entityType: "SponsorshipDeck",
      entityId: id,
      summary: `Deleted deck ${deck.title}`,
    });
    revalidatePath("/admin/decks");
    revalidatePath("/partner-with-us");
    revalidatePath("/events");
    return success("Deck deleted. The stored file remains in the media library.");
  } catch (error) {
    return friendlyError(error, "Could not delete the deck.");
  }
}
