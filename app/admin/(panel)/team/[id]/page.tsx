import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveTeamMember } from "@/lib/actions/admin/team";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { memberFields, withDefaults } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit team member — AlGloryThM Admin" };

export default async function EditTeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("team.manage");
  const { id } = await params;
  const [member, roles] = await Promise.all([
    db.teamMember.findUnique({ where: { id } }),
    db.teamRole.findMany({ where: { isActive: true }, orderBy: [{ order: "asc" }, { name: "asc" }] }),
  ]);
  if (!member) notFound();

  const finalFields = withDefaults(
    memberFields(roles.map((role) => ({ id: role.id, name: role.name }))),
    {
      name: member.name,
      designation: member.designation,
      roleId: member.roleId,
      photoUrl: member.photoUrl,
      linkedinUrl: member.linkedinUrl,
      bio: member.bio,
      displayOrder: member.displayOrder,
      isFeatured: member.isFeatured,
      isActive: member.isActive,
    },
  );

  return (
    <div>
      <PageHeader
        title={member.name}
        description="Update profile details. Archived members remain in the database but disappear from the public site."
        secondary={{ label: "Back to team", href: "/admin/team" }}
      />
      <div className="admin-card max-w-3xl p-5">
        <EntityForm
          action={saveTeamMember}
          cancelHref="/admin/team"
          submitLabel="Save member"
          fields={[{ name: "id", type: "hidden", label: "id", defaultValue: member.id }, ...finalFields]}
        />
      </div>
    </div>
  );
}
