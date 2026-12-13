"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { fail, friendlyError, success, type AdminState } from "@/lib/actions/admin/types";

export async function updateMediaAsset(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("media.manage");
    const id = String(formData.get("id") ?? "");
    const altText = String(formData.get("altText") ?? "").slice(0, 300);
    const category = String(formData.get("category") ?? "general").slice(0, 60);
    const asset = await db.mediaAsset.update({
      where: { id },
      data: { altText: altText || null, category: category || "general" },
    });
    await recordAudit({
      actor: session.user,
      action: "media.update",
      entityType: "MediaAsset",
      entityId: id,
      summary: `Updated media ${asset.originalName}`,
    });
    revalidatePath("/admin/media");
    return success("Media details saved.");
  } catch (error) {
    return friendlyError(error, "Could not update the media asset.");
  }
}

export async function deleteMediaAsset(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("media.manage");
    const id = String(formData.get("id") ?? "");
    const asset = await db.mediaAsset.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "media.delete",
      entityType: "MediaAsset",
      entityId: id,
      summary: `Deleted media record ${asset.originalName}; stored file kept for safety`,
    });
    revalidatePath("/admin/media");
    return success("Media record deleted. The stored file was kept to avoid breaking published pages.");
  } catch (error) {
    return friendlyError(error, "Could not delete the media asset.");
  }
}

export async function toggleMediaPrivacy(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("media.manage");
    const id = String(formData.get("id") ?? "");
    const asset = await db.mediaAsset.findUnique({ where: { id } });
    if (!asset) return fail("Media asset not found.");
    await db.mediaAsset.update({ where: { id }, data: { isPrivate: !asset.isPrivate } });
    await recordAudit({
      actor: session.user,
      action: "media.privacy",
      entityType: "MediaAsset",
      entityId: id,
      summary: `Marked ${asset.originalName} ${asset.isPrivate ? "public" : "private"}`,
    });
    revalidatePath("/admin/media");
    return success("Media visibility updated.");
  } catch (error) {
    return friendlyError(error, "Could not update media visibility.");
  }
}
