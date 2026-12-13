import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveNavigationItem } from "@/lib/actions/admin/content";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { navigationFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New navigation link — AlGloryThM Admin" };

export default async function NewNavigationPage() {
  await requireAdmin("navigation.manage");
  const count = await db.navigationItem.count({ where: { location: "HEADER" } });

  return (
    <div>
      <PageHeader
        title="New navigation link"
        description="Footer links can be grouped (for example Explore, Community, Legal)."
        secondary={{ label: "Back to navigation", href: "/admin/navigation" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={saveNavigationItem}
          cancelHref="/admin/navigation"
          submitLabel="Create link"
          fields={navigationFields().map((field) =>
            field.name === "order" ? { ...field, defaultValue: count + 1 } : field,
          )}
        />
      </div>
    </div>
  );
}
