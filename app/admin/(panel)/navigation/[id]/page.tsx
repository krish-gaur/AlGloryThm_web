import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveNavigationItem } from "@/lib/actions/admin/content";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { navigationFields, withDefaults } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit navigation link — AlGloryThM Admin" };

export default async function EditNavigationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("navigation.manage");
  const { id } = await params;
  const item = await db.navigationItem.findUnique({ where: { id } });
  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title={item.label}
        description={`${item.location.toLowerCase()} link · ${item.href}`}
        secondary={{ label: "Back to navigation", href: "/admin/navigation" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={saveNavigationItem}
          cancelHref="/admin/navigation"
          submitLabel="Save link"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: item.id },
            ...withDefaults(navigationFields(), {
              label: item.label,
              href: item.href,
              location: item.location,
              group: item.group,
              order: item.order,
              isExternal: item.isExternal,
              isVisible: item.isVisible,
            }),
          ]}
        />
      </div>
    </div>
  );
}
