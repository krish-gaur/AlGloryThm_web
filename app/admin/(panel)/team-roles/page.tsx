import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteTeamRole } from "@/lib/actions/admin/team";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team roles — AlGloryThM Admin" };

export default async function AdminTeamRolesPage() {
  await requireAdmin("roles.manage");
  const roles = await db.teamRole.findMany({
    include: { _count: { select: { members: true } } },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Team roles"
        description="Roles define the structure of the team. Members are assigned to one role each."
        action={{ label: "New role", href: "/admin/team-roles/new" }}
        secondary={{ label: "Team members", href: "/admin/team" }}
      />

      <Card>
        {roles.length === 0 ? (
          <EmptyTable
            message="No team roles defined."
            action={{ label: "Create the first role", href: "/admin/team-roles/new" }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Slug</th>
                  <th>Members</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr key={role.id}>
                    <td>
                      <p className="font-semibold">{role.name}</p>
                      {role.description && <p className="mt-0.5 max-w-sm text-[0.68rem] text-ink/50">{role.description}</p>}
                    </td>
                    <td className="font-mono text-[0.65rem] text-ink/55">{role.slug}</td>
                    <td className="font-mono text-xs">{role._count.members}</td>
                    <td className="font-mono text-xs">{role.order}</td>
                    <td><StatusPill status={role.isActive ? "ACTIVE" : "PAUSED"} /></td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/team-roles/${role.id}`} className="btn btn-sm">Edit</Link>
                        <DeleteButton
                          action={deleteTeamRole}
                          id={role.id}
                          compact
                          confirmText={`Delete role "${role.name}"? This is only possible when it has no members.`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
