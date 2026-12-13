import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveTeamRole } from "@/lib/actions/admin/team";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { roleFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New team role — AlGloryThM Admin" };

export default async function NewTeamRolePage() {
  await requireAdmin("roles.manage");
  const count = await db.teamRole.count();

  return (
    <div>
      <PageHeader
        title="New team role"
        description="Roles are structural. Renaming one does not change the people assigned to it."
        secondary={{ label: "Back to roles", href: "/admin/team-roles" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={saveTeamRole}
          cancelHref="/admin/team-roles"
          submitLabel="Create role"
          fields={roleFields().map((field) =>
            field.name === "order" ? { ...field, defaultValue: count + 1 } : field,
          )}
        />
      </div>
    </div>
  );
}
