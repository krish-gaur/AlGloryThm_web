"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth/session";
import { recordAudit } from "@/lib/audit";
import { teamMemberSchema, teamRoleSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { fail, friendlyError, success, zodFields, type AdminState } from "@/lib/actions/admin/types";

function revalidateTeam() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/team");
  revalidatePath("/admin/team-roles");
}

async function uniqueSlug(base: string, table: "role" | "member", ignoreId?: string): Promise<string> {
  const root = slugify(base) || "role";
  let candidate = root;
  let counter = 1;
  while (counter < 50) {
    const existing =
      table === "role"
        ? await db.teamRole.findUnique({ where: { slug: candidate } })
        : null;
    if (!existing || existing.id === ignoreId) return candidate;
    counter += 1;
    candidate = `${root}-${counter}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveTeamRole(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("roles.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = teamRoleSchema.safeParse({
      name: formData.get("name"),
      description: formData.get("description") ?? "",
      order: formData.get("order") ?? 0,
      isActive: formData.get("isActive"),
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    if (id) {
      await db.teamRole.update({
        where: { id },
        data: {
          name: parsed.data.name,
          description: parsed.data.description ?? null,
          order: parsed.data.order,
          isActive: parsed.data.isActive,
        },
      });
      await recordAudit({
        actor: session.user,
        action: "team_role.update",
        entityType: "TeamRole",
        entityId: id,
        summary: `Updated team role ${parsed.data.name}`,
      });
    } else {
      const slug = await uniqueSlug(parsed.data.name, "role");
      const created = await db.teamRole.create({
        data: {
          name: parsed.data.name,
          slug,
          description: parsed.data.description ?? null,
          order: parsed.data.order,
          isActive: parsed.data.isActive,
        },
      });
      await recordAudit({
        actor: session.user,
        action: "team_role.create",
        entityType: "TeamRole",
        entityId: created.id,
        summary: `Created team role ${created.name}`,
      });
    }

    revalidateTeam();
    return success("Team role saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the team role.");
  }
}

export async function deleteTeamRole(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("roles.manage");
    const id = String(formData.get("id") ?? "");
    const members = await db.teamMember.count({ where: { roleId: id } });
    if (members > 0) {
      return fail(`This role still has ${members} member(s). Reassign or archive them first.`);
    }
    const role = await db.teamRole.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "team_role.delete",
      entityType: "TeamRole",
      entityId: id,
      summary: `Deleted team role ${role.name}`,
    });
    revalidateTeam();
    return success("Team role deleted.");
  } catch (error) {
    return friendlyError(error, "Could not delete the team role.");
  }
}

export async function saveTeamMember(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("team.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = teamMemberSchema.safeParse({
      name: formData.get("name"),
      designation: formData.get("designation"),
      roleId: formData.get("roleId"),
      photoUrl: formData.get("photoUrl") ?? "",
      linkedinUrl: formData.get("linkedinUrl") ?? "",
      bio: formData.get("bio") ?? "",
      displayOrder: formData.get("displayOrder") ?? 0,
      isFeatured: formData.get("isFeatured"),
      isActive: formData.get("isActive"),
    });
    if (!parsed.success) return fail("Check the highlighted fields.", zodFields(parsed.error));

    const role = await db.teamRole.findUnique({ where: { id: parsed.data.roleId } });
    if (!role) return fail("Select an existing team role.", { roleId: "Role not found." });

    const data = {
      name: parsed.data.name,
      designation: parsed.data.designation,
      roleId: parsed.data.roleId,
      photoUrl: parsed.data.photoUrl ?? null,
      linkedinUrl: parsed.data.linkedinUrl ?? null,
      bio: parsed.data.bio ?? null,
      displayOrder: parsed.data.displayOrder,
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    };

    if (id) {
      await db.teamMember.update({ where: { id }, data });
      await recordAudit({
        actor: session.user,
        action: "team_member.update",
        entityType: "TeamMember",
        entityId: id,
        summary: `Updated team member ${parsed.data.name}`,
      });
    } else {
      const created = await db.teamMember.create({ data });
      await recordAudit({
        actor: session.user,
        action: "team_member.create",
        entityType: "TeamMember",
        entityId: created.id,
        summary: `Added team member ${created.name}`,
      });
    }

    revalidateTeam();
    return success("Team member saved.");
  } catch (error) {
    return friendlyError(error, "Could not save the team member.");
  }
}

export async function archiveTeamMember(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("team.manage");
    const id = String(formData.get("id") ?? "");
    const member = await db.teamMember.findUnique({ where: { id } });
    if (!member) return fail("Member not found.");
    const archived = !member.isArchived;
    await db.teamMember.update({ where: { id }, data: { isArchived: archived, isActive: !archived } });
    await recordAudit({
      actor: session.user,
      action: archived ? "team_member.archive" : "team_member.restore",
      entityType: "TeamMember",
      entityId: id,
      summary: `${archived ? "Archived" : "Restored"} ${member.name}`,
    });
    revalidateTeam();
    return success(archived ? "Member archived." : "Member restored.");
  } catch (error) {
    return friendlyError(error, "Could not update the member.");
  }
}

export async function deleteTeamMember(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const session = await requireAdminAction("team.manage");
    const id = String(formData.get("id") ?? "");
    const member = await db.teamMember.delete({ where: { id } });
    await recordAudit({
      actor: session.user,
      action: "team_member.delete",
      entityType: "TeamMember",
      entityId: id,
      summary: `Deleted team member ${member.name}`,
    });
    revalidateTeam();
    return success("Team member removed.");
  } catch (error) {
    return friendlyError(error, "Could not remove the member. Archive them instead if they should be preserved.");
  }
}
