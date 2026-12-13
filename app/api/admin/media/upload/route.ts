import { NextResponse } from "next/server";
import { getSession, can } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { saveUpload, safeOriginalName, UploadError, validateUpload } from "@/lib/storage";
import { recordAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (!(await can(session.user.role, "media.manage"))) {
    return NextResponse.json({ error: "Not authorised to upload media." }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = formData.get("kind") === "pdf" ? "pdf" : "image";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file received." }, { status: 400 });
    }
    validateUpload({ type: file.type, size: file.size, name: file.name }, kind);

    const stored = await saveUpload(file, kind);
    const asset = await db.mediaAsset.create({
      data: {
        filename: stored.filename,
        originalName: safeOriginalName(file.name),
        mimeType: stored.mimeType,
        size: stored.size,
        url: stored.url,
        category: kind === "pdf" ? "document" : "image",
        isPrivate: false,
        uploadedById: session.user.id,
      },
    });

    await recordAudit({
      actor: session.user,
      action: "media.upload",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: `Uploaded ${asset.originalName} (${Math.round(asset.size / 1024)} KB)`,
    });

    return NextResponse.json({ id: asset.id, url: asset.url, filename: asset.filename });
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[media] upload failed", error);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
