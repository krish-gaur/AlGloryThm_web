import { headers } from "next/headers";
import { getEnv } from "@/lib/env";
import { hashIp } from "@/lib/auth/crypto";
import { db } from "@/lib/db";

export class RateLimitError extends Error {
  constructor(public retryAfterSeconds: number) {
    super("Too many requests. Please wait and try again.");
    this.name = "RateLimitError";
  }
}

export async function requestIp(): Promise<string | null> {
  const h = await headers();
  const trustProxy = getEnv().TRUST_PROXY === "1";
  if (trustProxy) {
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  }
  return h.get("x-real-ip") ?? null;
}

/**
 * Durable fixed-window limiter backed by PostgreSQL so that limits hold
 * across multiple server instances. Key is hashed before storage.
 */
export async function enforceRateLimit(
  scope: string,
  limit: number,
  windowSeconds: number,
  identifier?: string,
): Promise<void> {
  const ip = identifier ?? (await requestIp()) ?? "unknown";
  const key = `${scope}:${hashIp(ip) ?? "unknown"}`.slice(0, 190);
  const windowMs = windowSeconds * 1000;
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);

  await db.$executeRaw`
    INSERT INTO "RateLimitWindow" ("key", "windowStart", "count")
    VALUES (${key}, ${windowStart}, 1)
    ON CONFLICT ("key", "windowStart")
    DO UPDATE SET "count" = "RateLimitWindow"."count" + 1
  `;

  const row = await db.rateLimitWindow.findUnique({
    where: { key_windowStart: { key, windowStart } },
  });

  if (row && row.count > limit) {
    const retryAfter = Math.max(
      1,
      Math.ceil((windowStart.getTime() + windowMs - Date.now()) / 1000),
    );
    throw new RateLimitError(retryAfter);
  }

  // Opportunistic cleanup of expired windows (bounded, cheap).
  if (Math.random() < 0.02) {
    await db.rateLimitWindow
      .deleteMany({ where: { windowStart: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } })
      .catch(() => undefined);
  }
}

export async function assertSameOrigin(): Promise<void> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("host");
  if (!origin) return; // non-browser clients / same-origin form posts
  try {
    const originHost = new URL(origin).host;
    if (!host || originHost !== host) {
      throw new Error("Cross-origin request rejected.");
    }
  } catch {
    throw new Error("Invalid request origin.");
  }
}

export async function clientMeta(): Promise<{ ipHash: string | null; userAgent: string | null }> {
  const h = await headers();
  const ip = await requestIp();
  return {
    ipHash: hashIp(ip),
    userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
  };
}
