"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import {
  homepageSectionSchema,
  navigationItemSchema,
  pageSchema,
  pageSectionSchema,
  seoSchema,
  settingSchema,
} from "@/lib/validation";
import { isSafeHttpUrl, isSafeInternalPath } from "@/lib/utils";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";

function revalidateSite(paths: string[]) {
  for (const path of paths) revalidatePath(path);
  revalidatePath("/");
}

export async function saveHomepageSection(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("homepage.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = homepageSectionSchema.safeParse({
      eyebrow: formData.get("eyebrow") ?? "",
      heading: formData.get("heading"),
      body: formData.get("body") ?? "",
      imageUrl: formData.get("imageUrl") ?? "",
      ctaLabel: formData.get("ctaLabel") ?? "",
      ctaHref: formData.get("ctaHref") ?? "",
      secondaryCtaLabel: formData.get("secondaryCtaLabel") ?? "",
      secondaryCtaHref: formData.get("secondaryCtaHref") ?? "",
      isEnabled: formData.get("isEnabled"),
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    for (const [label, value] of [
      ["ctaHref", parsed.data.ctaHref],
      ["secondaryCtaHref", parsed.data.secondaryCtaHref],
    ] as const) {
      if (value && !isSafeInternalPath(value) && !isSafeHttpUrl(value)) {
        return fail("Links must be internal paths or full http(s) URLs.", { [label]: "Invalid link." });
      }
    }

    const updated = await db.homepageSection.update({
      where: { id },
      data: {
        eyebrow: parsed.data.eyebrow ?? null,
        heading: parsed.data.heading,
        body: parsed.data.body ?? null,
        imageUrl: parsed.data.imageUrl ?? null,
        ctaLabel: parsed.data.ctaLabel ?? null,
        ctaHref: parsed.data.ctaHref ?? null,
        secondaryCtaLabel: parsed.data.secondaryCtaLabel ?? null,
        secondaryCtaHref: parsed.data.secondaryCtaHref ?? null,
        isEnabled: parsed.data.isEnabled,
        order: parsed.data.order,
      },
    });
    await recordAudit({
      actor: session.user,
      action: "homepage.update",
      entityType: "HomepageSection",
      entityId: id,
      summary: `Updated homepage section ${updated.key}`,
    });
    revalidateSite(["/admin/homepage"]);
    return success("Homepage section saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the homepage section.");
  }
}

export async function savePageSection(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("about.manage");
    const id = String(formData.get("id") ?? "");
    const pageKey = String(formData.get("pageKey") ?? "about");
    const parsed = pageSectionSchema.safeParse({
      eyebrow: formData.get("eyebrow") ?? "",
      heading: formData.get("heading"),
      body: formData.get("body") ?? "",
      imageUrl: formData.get("imageUrl") ?? "",
      isEnabled: formData.get("isEnabled"),
      order: formData.get("order") ?? 0,
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    const updated = await db.pageSection.update({
      where: { id },
      data: {
        eyebrow: parsed.data.eyebrow ?? null,
        heading: parsed.data.heading,
        body: parsed.data.body ?? null,
        imageUrl: parsed.data.imageUrl ?? null,
        isEnabled: parsed.data.isEnabled,
        order: parsed.data.order,
      },
    });
    await recordAudit({
      actor: session.user,
      action: "page_section.update",
      entityType: "PageSection",
      entityId: id,
      summary: `Updated ${pageKey} section ${updated.sectionKey}`,
    });
    revalidateSite(["/about", "/admin/about", "/partner-with-us"]);
    return success("Page section saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the page section.");
  }
}

export async function saveSetting(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("settings.manage");
    const parsed = settingSchema.safeParse({
      key: formData.get("key"),
      value: formData.get("value") ?? "",
      group: formData.get("group") ?? "general",
      type: formData.get("type") ?? "text",
    });
    if (!parsed.success) return fail("Check the setting values.", zodFields(parsed.error));

    if (parsed.data.type === "url" && parsed.data.value && !isSafeHttpUrl(parsed.data.value)) {
      return fail("Enter a full URL starting with http:// or https://.", { value: "Invalid URL." });
    }

    await db.websiteSetting.upsert({
      where: { key: parsed.data.key },
      update: { value: parsed.data.value, group: parsed.data.group, type: parsed.data.type },
      create: parsed.data,
    });
    await recordAudit({
      actor: session.user,
      action: "settings.update",
      entityType: "WebsiteSetting",
      entityId: parsed.data.key,
      summary: `Updated setting ${parsed.data.key}`,
    });
    revalidateSite(["/admin/settings", "/contact", "/partner-with-us", "/privacy", "/terms"]);
    return success("Setting saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the setting.");
  }
}

export async function saveNavigationItem(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("navigation.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = navigationItemSchema.safeParse({
      label: formData.get("label"),
      href: formData.get("href"),
      location: formData.get("location") ?? "HEADER",
      group: formData.get("group") ?? "",
      order: formData.get("order") ?? 0,
      isExternal: formData.get("isExternal"),
      isVisible: formData.get("isVisible"),
    });
    if (!parsed.success) return fail("Check the navigation fields.", zodFields(parsed.error));

    if (!isSafeInternalPath(parsed.data.href) && !isSafeHttpUrl(parsed.data.href)) {
      return fail("Links must be internal paths or full http(s) URLs.", { href: "Invalid link." });
    }

    const data = {
      label: parsed.data.label,
      href: parsed.data.href,
      location: parsed.data.location,
      group: parsed.data.group ?? null,
      order: parsed.data.order,
      isExternal: parsed.data.isExternal || isSafeHttpUrl(parsed.data.href),
      isVisible: parsed.data.isVisible,
    };

    if (id) {
      await db.navigationItem.update({ where: { id }, data });
    } else {
      await db.navigationItem.create({ data });
    }
    await recordAudit({
      actor: session.user,
      action: id ? "navigation.update" : "navigation.create",
      entityType: "NavigationItem",
      entityId: id || null,
      summary: `${id ? "Updated" : "Created"} navigation item ${data.label}`,
    });
    revalidateSite(["/admin/navigation"]);
    return success("Navigation item saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the navigation item.");
  }
}

export async function deleteNavigationItem(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("navigation.manage");
    const id = String(formData.get("id") ?? "");
    const item = await db.navigationItem.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "navigation.delete",
      entityType: "NavigationItem",
      entityId: id,
      summary: `Deleted navigation item ${item.label}`,
    });
    revalidateSite(["/admin/navigation"]);
    return success("Navigation item deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the navigation item.");
  }
}

export async function saveSeoMetadata(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("seo.manage");
    const entityType = String(formData.get("entityType") ?? "");
    const entityId = String(formData.get("entityId") ?? "");
    if (!entityType || !entityId) return fail("Missing entity reference.");

    const parsed = seoSchema.safeParse({
      title: formData.get("title") ?? "",
      description: formData.get("description") ?? "",
      ogImageUrl: formData.get("ogImageUrl") ?? "",
      canonicalUrl: formData.get("canonicalUrl") ?? "",
      noIndex: formData.get("noIndex"),
    });
    if (!parsed.success) return fail("Check the SEO fields.", zodFields(parsed.error));

    await db.seoMetadata.upsert({
      where: { entityType_entityId: { entityType, entityId } },
      update: {
        title: parsed.data.title ?? null,
        description: parsed.data.description ?? null,
        ogImageUrl: parsed.data.ogImageUrl ?? null,
        canonicalUrl: parsed.data.canonicalUrl ?? null,
        noIndex: parsed.data.noIndex,
      },
      create: {
        entityType,
        entityId,
        title: parsed.data.title ?? null,
        description: parsed.data.description ?? null,
        ogImageUrl: parsed.data.ogImageUrl ?? null,
        canonicalUrl: parsed.data.canonicalUrl ?? null,
        noIndex: parsed.data.noIndex,
      },
    });
    await recordAudit({
      actor: session.user,
      action: "seo.update",
      entityType,
      entityId,
      summary: `Updated SEO metadata for ${entityType} ${entityId}`,
    });
    revalidatePath("/admin/seo");
    revalidatePath("/");
    return success("SEO metadata saved.");
  } catch (error) {
    return friendlyError(error, "Could not save SEO metadata.");
  }
}

export async function savePage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("settings.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = pageSchema.safeParse({
      title: formData.get("title"),
      body: formData.get("body"),
      status: formData.get("status") ?? "PUBLISHED",
    });
    if (!parsed.success) return fail("Check the page fields.", zodFields(parsed.error));
    const page = await db.page.update({
      where: { id },
      data: { title: parsed.data.title, body: parsed.data.body, status: parsed.data.status },
    });
    await recordAudit({
      actor: session.user,
      action: "page.update",
      entityType: "Page",
      entityId: id,
      summary: `Updated legal page ${page.slug}`,
    });
    revalidatePage(page.slug);
    return success("Page saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the page.");
  }
}

function revalidatePage(slug: string) {
  revalidatePath(`/${slug}`);
  revalidatePath("/admin/settings");
}
