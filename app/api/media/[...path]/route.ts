import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getEnv } from "@/lib/env";
import { db } from "@/lib/db";
import { can, getSession } from "@/lib/auth/session";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const key = path.join("/");
  if (key.includes("..") || key.includes("\\") || !key) {
    return new NextResponse("Not found", { status: 404 });
  }

  const filename = key.split("/").pop() ?? "";
  const asset = filename
    ? await db.mediaAsset.findUnique({ where: { filename }, select: { isPrivate: true } }).catch(() => null)
    : null;

  if (asset?.isPrivate) {
    const session = await getSession();
    if (!session || !(await can(session.user.role, "media.manage"))) {
      return new NextResponse("Not found", { status: 404 });
    }
  }

  const env = getEnv();
  if (env.STORAGE_DRIVER === "s3") {
    // Private objects are never exposed through the public CDN redirect.
    if (asset?.isPrivate) return new NextResponse("Not found", { status: 404 });
    const base = env.S3_PUBLIC_BASE_URL.replace(/\/$/, "");
    if (!base) return new NextResponse("Not found", { status: 404 });
    return NextResponse.redirect(`${base}/${key}`, 307);
  }

  const result = await storage().read(key);
  if (!result) return new NextResponse("Not found", { status: 404 });

  const extension = key.split(".").pop()?.toLowerCase() ?? "";
  const contentType = MIME_BY_EXT[extension];
  if (!contentType) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(result.stream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": asset?.isPrivate
        ? "private, no-store"
        : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
    },
  });
}
