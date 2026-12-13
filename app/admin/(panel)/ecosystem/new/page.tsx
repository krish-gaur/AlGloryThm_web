import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveDomain } from "@/lib/actions/admin/ecosystem";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { domainFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New ecosystem domain — AlGloryThM Admin" };

export default async function NewDomainPage() {
  await requireAdmin("ecosystem.manage");
  const count = await db.ecosystemDomain.count();

  return (
    <div>
      <PageHeader
        title="New ecosystem domain"
        description="Domains are broad technology areas, not products or event topics."
        secondary={{ label: "Back to ecosystem", href: "/admin/ecosystem" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={saveDomain}
          cancelHref="/admin/ecosystem"
          submitLabel="Create domain"
          fields={domainFields().map((field) =>
            field.name === "order" ? { ...field, defaultValue: count } : field,
          )}
        />
      </div>
    </div>
  );
}
