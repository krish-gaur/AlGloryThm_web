import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveTeamRole } from "@/lib/actions/admin/team";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { roleFields, withDefaults } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit team role — AlGloryThM Admin" };

export default async function EditTeamRolePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("roles.manage");
  const { id } = await params;
  const role = await db.teamRole.findUnique({ where: { id } });
  if (!role) notFound();

  return (
    <div>
      <PageHeader
        title={role.name}
        description={`Slug: ${role.slug}. Slugs are generated automatically and stay stable.`}
        secondary={{ label: "Back to roles", href: "/admin/team-roles" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={saveTeamRole}
          cancelHref="/admin/team-roles"
          submitLabel="Save role"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: role.id },
            ...withDefaults(roleFields(), {
              name: role.name,
              description: role.description,
              order: role.order,
              isActive: role.isActive,
            }),
          ]}
        />
      </div>
    </div>
  );
}
