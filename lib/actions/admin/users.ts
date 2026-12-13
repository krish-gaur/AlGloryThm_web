"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { can, getPermissions, requireAdminAction, requireSuperAdmin } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { adminUserCreateSchema, adminUserUpdateSchema } from "@/lib/validation";
import { hashPassword, passwordProblem } from "@/lib/auth/crypto";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";
import type { UserRole } from "@prisma/client";

function revalidateUsers() {
  revalidatePath("/admin/users");
  revalidatePath("/admin/permissions");
  revalidatePath("/admin/audit-logs");
}

async function superAdminCount(excludeId?: string): Promise<number> {
  return db.user.count({
    where: { role: "SUPER_ADMIN", isActive: true, ...(excludeId ? { id: { not: excludeId } } : {}) },
  });
}

export async function createAdminUser(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireSuperAdmin();
    const parsed = adminUserCreateSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: formData.get("role") ?? "CONTENT_MANAGER",
    });
    if (!parsed.success) return fail("Check the user fields.", zodFields(parsed.error));
    const problem = passwordProblem(parsed.data.password);
    if (problem) return fail(problem, { password: problem });

    const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) return fail("An account with that email already exists.", { email: "Email already in use." });

    const created = await db.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: hashPassword(parsed.data.password),
        role: parsed.data.role,
      },
    });
    await recordAudit({
      actor: session.user,
      action: "user.create",
      entityType: "User",
      entityId: created.id,
      summary: `Created ${created.role} account ${created.email}`,
    });
    revalidateUsers();
    return success("Admin user created.");
  } catch (error) {
    return friendlyError(error, "Could not create the admin user.");
  }
}

export async function updateAdminUser(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "");
    const parsed = adminUserUpdateSchema.safeParse({
      name: formData.get("name"),
      role: formData.get("role"),
      isActive: formData.get("isActive"),
      password: formData.get("password") ?? "",
    });
    if (!parsed.success) return fail("Check the user fields.", zodFields(parsed.error));

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) return fail("User not found.");

    if (parsed.data.role !== "SUPER_ADMIN" && existing.role === "SUPER_ADMIN") {
      if ((await superAdminCount(id)) === 0) return fail("At least one active Super Admin must remain.");
    }
    if (!parsed.data.isActive && existing.role === "SUPER_ADMIN") {
      if ((await superAdminCount(id)) === 0) return fail("At least one active Super Admin must remain.");
    }
    if (existing.id === session.user.id && !parsed.data.isActive) {
      return fail("You cannot deactivate your own account.");
    }

    if (parsed.data.password) {
      const problem = passwordProblem(parsed.data.password);
      if (problem) return fail(problem, { password: problem });
    }

    await db.user.update({
      where: { id },
      data: {
        name: parsed.data.name,
        role: parsed.data.role,
        isActive: parsed.data.isActive,
        ...(parsed.data.password ? { passwordHash: hashPassword(parsed.data.password) } : {}),
      },
    });

    if (!parsed.data.isActive || parsed.data.password) {
      await db.session.deleteMany({ where: { userId: id } });
    }

    await recordAudit({
      actor: session.user,
      action: "user.update",
      entityType: "User",
      entityId: id,
      summary: `Updated account ${existing.email} (${parsed.data.role}${parsed.data.isActive ? "" : ", disabled"})`,
    });
    revalidateUsers();
    return success("Admin user updated.");
  } catch (error) {
    return friendlyError(error, "Could not update the admin user.");
  }
}

export async function deleteAdminUser(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "");
    if (id === session.user.id) return fail("You cannot delete your own account.");
    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) return fail("User not found.");
    if (existing.role === "SUPER_ADMIN" && (await superAdminCount(id)) === 0) {
      return fail("At least one active Super Admin must remain.");
    }
    await db.user.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "user.delete",
      entityType: "User",
      entityId: id,
      summary: `Deleted account ${existing.email}`,
    });
    revalidateUsers();
    return success("Admin user deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the admin user.");
  }
}

export async function saveRolePermissions(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireSuperAdmin();
    const role = String(formData.get("role") ?? "");
    if (!["ADMIN", "EVENT_MANAGER", "CONTENT_MANAGER"].includes(role)) {
      return fail("Super Admin permissions are fixed and cannot be edited.");
    }
    const keys = formData.getAll("permissions").filter((value): value is string => typeof value === "string");
    const permissions = await db.permission.findMany({ where: { key: { in: keys } } });

    await db.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { role: role as UserRole } });
      if (permissions.length > 0) {
        await tx.rolePermission.createMany({
          data: permissions.map((permission) => ({ role: role as UserRole, permissionId: permission.id })),
          skipDuplicates: true,
        });
      }
    });

    await recordAudit({
      actor: session.user,
      action: "permissions.update",
      entityType: "RolePermission",
      entityId: role,
      summary: `Updated permissions for ${role} (${permissions.length} keys)`,
      metadata: { keys },
    });
    revalidateUsers();
    return success(`Permissions updated for ${role.replace(/_/g, " ")}.`);
  } catch (error) {
    return friendlyError(error, "Could not update permissions.");
  }
}

export async function currentPermissions(): Promise<string[]> {
  const session = await requireAdminAction("dashboard.view");
  return Array.from(await getPermissions(session.user.role));
}

export async function canManage(): Promise<boolean> {
  const session = await requireAdminAction("dashboard.view");
  return can(session.user.role, "users.manage");
}
