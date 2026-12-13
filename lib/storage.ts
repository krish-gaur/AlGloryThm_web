import "server-only";
import { mkdir, stat, unlink, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { getEnv } from "@/lib/env";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_PDF_BYTES = 20 * 1024 * 1024;

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const PDF_TYPES: Record<string, string> = { "application/pdf": "pdf" };

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

export type StoredFile = {
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  checksum: string;
};

export type StorageDriver = {
  put(buffer: Buffer, opts: { extension: string; contentType: string }): Promise<{ key: string; url: string }>;
  delete(key: string): Promise<void>;
  read(key: string): Promise<{ stream: ReadableStream; contentType?: string } | null>;
};

function extensionFor(mimeType: string, kind: "image" | "pdf"): string {
  const map = kind === "image" ? IMAGE_TYPES : PDF_TYPES;
  const ext = map[mimeType];
  if (!ext) throw new UploadError(`Unsupported file type: ${mimeType || "unknown"}`);
  return ext;
}

export function validateUpload(
  file: { type: string; size: number; name: string },
  kind: "image" | "pdf",
): { extension: string; maxBytes: number } {
  const maxBytes = kind === "image" ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;
  if (!file.type) throw new UploadError("File type could not be determined.");
  const extension = extensionFor(file.type, kind);
  if (file.size <= 0) throw new UploadError("File is empty.");
  if (file.size > maxBytes) {
    throw new UploadError(`File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB limit.`);
  }
  // Block dangerous executable-looking names regardless of MIME.
  if (/\.(exe|bat|cmd|sh|ps1|js|mjs|html?|php)$/i.test(file.name)) {
    throw new UploadError("This file extension is not allowed.");
  }
  return { extension, maxBytes };
}

class LocalDriver implements StorageDriver {
  private root: string;
  private publicPath: string;

  constructor() {
    const env = getEnv();
    this.root = path.resolve(process.cwd(), env.LOCAL_STORAGE_DIR);
    this.publicPath = env.LOCAL_STORAGE_PUBLIC_PATH.replace(/\/$/, "");
  }

  async put(buffer: Buffer, opts: { extension: string; contentType: string }) {
    await mkdir(this.root, { recursive: true });
    const key = `${randomUUID()}.${opts.extension}`;
    await writeFile(path.join(this.root, key), buffer);
    return { key, url: `${this.publicPath}/${key}` };
  }

  async delete(key: string) {
    if (key.includes("/") || key.includes("..")) return;
    await unlink(path.join(this.root, key)).catch(() => undefined);
  }

  async read(key: string) {
    if (key.includes("/") || key.includes("..") || key.includes("\\")) return null;
    const full = path.join(this.root, key);
    if (!full.startsWith(this.root)) return null;
    try {
      const info = await stats(full);
      if (!info) return null;
      const { createReadStream } = await import("node:fs");
      const nodeStream = createReadStream(full);
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          nodeStream.on("data", (chunk) => controller.enqueue(new Uint8Array(chunk as Buffer)));
          nodeStream.on("end", () => controller.close());
          nodeStream.on("error", (error) => controller.error(error));
        },
        cancel() {
          nodeStream.destroy();
        },
      });
      return { stream };
    } catch {
      return null;
    }
  }
}

async function stats(full: string) {
  try {
    return await stat(full);
  } catch {
    return null;
  }
}

class S3Driver implements StorageDriver {
  // Lazily constructed so a local deployment never needs S3 credentials.
  private async client() {
    const env = getEnv();
    const { S3Client } = await import("@aws-sdk/client-s3");
    return new S3Client({
      region: env.S3_REGION || "auto",
      endpoint: env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(env.S3_ENDPOINT),
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      },
    });
  }

  async put(buffer: Buffer, opts: { extension: string; contentType: string }) {
    const env = getEnv();
    if (!env.S3_BUCKET) throw new UploadError("S3_BUCKET is not configured.");
    const key = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${opts.extension}`;
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await this.client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: opts.contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    const base = env.S3_PUBLIC_BASE_URL.replace(/\/$/, "");
    return { key, url: `${base}/${key}` };
  }

  async delete(key: string) {
    const env = getEnv();
    const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await this.client();
    await client.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
  }

  async read() {
    // S3 objects are served from the configured public/CDN base URL.
    return null;
  }
}

let driver: StorageDriver | null = null;

export function storage(): StorageDriver {
  if (!driver) {
    driver = getEnv().STORAGE_DRIVER === "s3" ? new S3Driver() : new LocalDriver();
  }
  return driver;
}

export async function saveUpload(
  file: File,
  kind: "image" | "pdf",
): Promise<StoredFile> {
  const { extension } = validateUpload(
    { type: file.type, size: file.size, name: file.name },
    kind,
  );
  const buffer = Buffer.from(await file.arrayBuffer());
  const checksum = createHash("sha256").update(buffer).digest("hex").slice(0, 16);
  const stored = await storage().put(buffer, { extension, contentType: file.type });
  return {
    filename: stored.key.split("/").pop() ?? stored.key,
    url: stored.url,
    mimeType: file.type,
    size: buffer.byteLength,
    checksum,
  };
}

export function safeOriginalName(name: string): string {
  return name.replace(/[^\w.\- ]+/g, "_").slice(0, 180) || "upload";
}
