import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { updateAdminUser } from "@/lib/actions/admin/users";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { userEditFields, withDefaults } from "@/lib/admin/fields";
import { ROLE_LABELS } from "@/lib/permissions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit admin user — AlGloryThM Admin", robots: { index: false, follow: false } };

export default async function EditAdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("users.manage");
  const { id } = await params;
  const user = await db.user.findUnique({ where: { id } });
  if (!user) notFound();

  return (
    <div>
      <PageHeader
        title={user.name}
        description={`${user.email} · ${ROLE_LABELS[user.role]}${user.isActive ? "" : " · disabled"}`}
        secondary={{ label: "Back to users", href: "/admin/users" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={updateAdminUser}
          cancelHref="/admin/users"
          submitLabel="Save user"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: user.id },
            ...withDefaults(userEditFields(), {
              name: user.name,
              role: user.role,
              isActive: user.isActive,
            }),
          ]}
        />
        <p className="mt-4 text-xs leading-relaxed text-ink/45">
          Changing the role or resetting the password signs this user out of every active session. At least one active
          Super Admin must always remain.
        </p>
      </div>
    </div>
  );
}
