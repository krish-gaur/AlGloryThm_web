import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { savePartner } from "@/lib/actions/admin/partners";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { partnerFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New partner — AlGloryThM Admin" };

export default async function NewPartnerPage() {
  await requireAdmin("partners.manage");
  const count = await db.partner.count();

  return (
    <div>
      <PageHeader
        title="Add partner"
        description="Use the partner's official logo file. Do not recreate or recolour a trademark."
        secondary={{ label: "Back to partners", href: "/admin/partners" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={savePartner}
          cancelHref="/admin/partners"
          submitLabel="Add partner"
          fields={partnerFields().map((field) =>
            field.name === "order" ? { ...field, defaultValue: count } : field,
          )}
        />
      </div>
    </div>
  );
}
