import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { savePartner } from "@/lib/actions/admin/partners";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { partnerFields, withDefaults } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit partner — AlGloryThM Admin" };

export default async function EditPartnerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("partners.manage");
  const { id } = await params;
  const partner = await db.partner.findUnique({ where: { id } });
  if (!partner) notFound();

  return (
    <div>
      <PageHeader
        title={partner.name}
        description={`Public reference: /partners#${partner.slug}`}
        secondary={{ label: "Back to partners", href: "/admin/partners" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={savePartner}
          cancelHref="/admin/partners"
          submitLabel="Save partner"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: partner.id },
            ...withDefaults(partnerFields(), {
              name: partner.name,
              slug: partner.slug,
              logoUrl: partner.logoUrl,
              websiteUrl: partner.websiteUrl,
              description: partner.description,
              type: partner.type,
              order: partner.order,
              isPublished: partner.isPublished,
            }),
          ]}
        />
      </div>
    </div>
  );
}
