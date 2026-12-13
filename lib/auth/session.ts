import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { db } from "@/lib/db";
import { hashIp, randomToken, sha256 } from "@/lib/auth/crypto";
import { ROLE_DEFAULT_PERMISSIONS, type PermissionKey } from "@/lib/permissions";
import { headers } from "next/headers";
import { getEnv } from "@/lib/env";

export const SESSION_COOKIE = "alg_session";
const SESSION_TTL_DAYS = 30;

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  imageUrl: string | null;
};

export type AdminSession = {
  id: string;
  user: AdminUser;
  expiresAt: Date;
};

function clientIpFromHeaders(h: Headers): string | null {
  const trustProxy = getEnv().TRUST_PROXY === "1";
  if (trustProxy) {
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  }
  return h.get("x-real-ip");
}

export async function createSession(userId: string): Promise<void> {
  const token = randomToken(48);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  const h = await headers();
  const ip = clientIpFromHeaders(h);

  await db.session.create({
    data: {
      tokenHash: sha256(token),
      userId,
      expiresAt,
      ipHash: hashIp(ip),
      userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: getEnv().NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: getEnv().NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export const getSession = cache(async (): Promise<AdminSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await db.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  if (!session.user.isActive) return null;

  return {
    id: session.id,
    expiresAt: session.expiresAt,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      imageUrl: session.user.imageUrl,
    },
  };
});

export const getPermissions = cache(async (role: UserRole): Promise<Set<string>> => {
  if (role === "SUPER_ADMIN") return new Set(ROLE_DEFAULT_PERMISSIONS.SUPER_ADMIN);
  const rows = await db.rolePermission.findMany({
    where: { role },
    include: { permission: true },
  });
  if (rows.length === 0) {
    return new Set(ROLE_DEFAULT_PERMISSIONS[role] ?? []);
  }
  return new Set(rows.map((row) => row.permission.key));
});

export async function can(role: UserRole, permission: PermissionKey): Promise<boolean> {
  if (role === "SUPER_ADMIN") return true;
  const permissions = await getPermissions(role);
  return permissions.has(permission);
}

/** For pages/layouts: redirects unauthenticated or unauthorised users. */
export async function requireAdmin(permission?: PermissionKey): Promise<AdminSession> {
  const session = await getSession();
  if (!session) {
    const h = await headers();
    const path = h.get("x-invoke-path") ?? "/admin";
    redirect(`/admin/login?next=${encodeURIComponent(path)}`);
  }
  if (permission && !(await can(session.user.role, permission))) {
    redirect("/admin/forbidden");
  }
  return session;
}

export class AuthorizationError extends Error {
  constructor(message = "Not authorised.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

/** For server actions: throws a typed error instead of redirecting. */
export async function requireAdminAction(
  permission: PermissionKey,
): Promise<AdminSession> {
  const session = await getSession();
  if (!session) throw new AuthorizationError("Your session expired. Sign in again.");
  if (!(await can(session.user.role, permission))) {
    throw new AuthorizationError("You do not have permission to perform this action.");
  }
  return session;
}

export async function requireSuperAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) throw new AuthorizationError("Your session expired. Sign in again.");
  if (session.user.role !== "SUPER_ADMIN") {
    throw new AuthorizationError("Only a Super Admin can perform this action.");
  }
  return session;
}
