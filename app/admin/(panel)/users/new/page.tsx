import { requireAdmin } from "@/lib/auth/session";
import { createAdminUser } from "@/lib/actions/admin/users";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { userCreateFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create admin user — AlGloryThM Admin", robots: { index: false, follow: false } };

export default async function NewAdminUserPage() {
  await requireAdmin("users.manage");

  return (
    <div>
      <PageHeader
        title="Create admin user"
        description="Accounts are provisioned manually. Passwords must be at least 12 characters and are hashed with scrypt."
        secondary={{ label: "Back to users", href: "/admin/users" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={createAdminUser}
          cancelHref="/admin/users"
          submitLabel="Create user"
          fields={userCreateFields()}
        />
      </div>
    </div>
  );
}
