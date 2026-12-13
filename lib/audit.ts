import "server-only";
import { db } from "@/lib/db";
import { requestIp } from "@/lib/rate-limit";
import { hashIp } from "@/lib/auth/crypto";
import type { AdminSession } from "@/lib/auth/session";

type AuditInput = {
  actor: Pick<AdminSession["user"], "id" | "email"> | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
};

/** Fire-and-forget audit trail. Never blocks a business transaction. */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    const ip = await requestIp();
    await db.auditLog.create({
      data: {
        actorId: input.actor?.id ?? null,
        actorEmail: input.actor?.email ?? "system",
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        metadata: (input.metadata ?? {}) as never,
        ipHash: hashIp(ip),
      },
    });
  } catch (error) {
    console.error("[audit] failed to record entry", error);
  }
}
