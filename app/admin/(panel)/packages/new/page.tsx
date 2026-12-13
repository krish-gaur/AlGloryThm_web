import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { savePackage } from "@/lib/actions/admin/partners";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { packageFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New sponsorship package — AlGloryThM Admin" };

export default async function NewPackagePage() {
  await requireAdmin("packages.manage");
  const count = await db.sponsorshipPackage.count();

  return (
    <div>
      <PageHeader
        title="New sponsorship package"
        description="Describe what a partner receives. Benefits appear as a checklist on the public page."
        secondary={{ label: "Back to packages", href: "/admin/packages" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={savePackage}
          cancelHref="/admin/packages"
          submitLabel="Create package"
          fields={packageFields().map((field) =>
            field.name === "order" ? { ...field, defaultValue: count + 1 } : field,
          )}
        />
      </div>
    </div>
  );
}
