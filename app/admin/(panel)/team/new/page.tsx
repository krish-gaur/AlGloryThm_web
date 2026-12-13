import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveTeamMember } from "@/lib/actions/admin/team";
import { PageHeader, EmptyTable } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { memberFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add team member — AlGloryThM Admin" };

export default async function NewTeamMemberPage() {
  await requireAdmin("team.manage");
  const roles = await db.teamRole.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Add team member"
        description="Add a real person only after they have agreed to appear on the website."
        secondary={{ label: "Back to team", href: "/admin/team" }}
      />
      <div className="admin-card max-w-3xl p-5">
        {roles.length === 0 ? (
          <EmptyTable
            message="Create at least one active team role before adding members."
            action={{ label: "Manage team roles", href: "/admin/team-roles" }}
          />
        ) : (
          <>
            <EntityForm
              action={saveTeamMember}
              cancelHref="/admin/team"
              submitLabel="Add member"
              fields={memberFields(roles.map((role) => ({ id: role.id, name: role.name })))}
            />
            <p className="mt-4 text-xs text-ink/45">
              Need a role that does not exist yet? <Link href="/admin/team-roles/new" className="underline">Create a team role</Link>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
