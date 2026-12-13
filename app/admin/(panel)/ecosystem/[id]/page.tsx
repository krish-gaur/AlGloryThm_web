import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveDomain } from "@/lib/actions/admin/ecosystem";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { domainFields, withDefaults } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit ecosystem domain — AlGloryThM Admin" };

export default async function EditDomainPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("ecosystem.manage");
  const { id } = await params;
  const domain = await db.ecosystemDomain.findUnique({ where: { id } });
  if (!domain) notFound();

  return (
    <div>
      <PageHeader
        title={domain.name}
        description={`Public URL: /ecosystem#${domain.slug}`}
        secondary={{ label: "Back to ecosystem", href: "/admin/ecosystem" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={saveDomain}
          cancelHref="/admin/ecosystem"
          submitLabel="Save domain"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: domain.id },
            ...withDefaults(domainFields(), {
              name: domain.name,
              description: domain.description,
              imageUrl: domain.imageUrl,
              icon: domain.icon,
              accent: domain.accent,
              order: domain.order,
              isPublished: domain.isPublished,
            }),
          ]}
        />
      </div>
    </div>
  );
}
