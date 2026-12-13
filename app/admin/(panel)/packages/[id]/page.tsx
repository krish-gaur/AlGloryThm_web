import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { savePackage } from "@/lib/actions/admin/partners";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { packageFields, withDefaults } from "@/lib/admin/fields";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit sponsorship package — AlGloryThM Admin" };

export default async function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("packages.manage");
  const { id } = await params;
  const pkg = await db.sponsorshipPackage.findUnique({ where: { id } });
  if (!pkg) notFound();

  const benefits = Array.isArray(pkg.benefits) ? (pkg.benefits as string[]).join("\n") : "";

  const fields = withDefaults(packageFields(), {
    name: pkg.name,
    slug: pkg.slug,
    priceRupees: pkg.priceInPaise / 100,
    description: pkg.description,
    logoPlacements: pkg.logoPlacements,
    speakingOpportunities: pkg.speakingOpportunities,
    socialMediaPromotion: pkg.socialMediaPromotion,
    boothOpportunities: pkg.boothOpportunities,
    eventBranding: pkg.eventBranding,
    customDeliverables: pkg.customDeliverables,
    order: pkg.order,
    isActive: pkg.isActive,
  }).map((field) => (field.name === "benefits" ? { ...field, defaultValue: benefits } : field));

  return (
    <div>
      <PageHeader
        title={pkg.name}
        description={`Current price: ${formatINR(pkg.priceInPaise)} · Slug: ${pkg.slug}`}
        secondary={{ label: "Back to packages", href: "/admin/packages" }}
      />
      <div className="admin-card max-w-2xl p-5">
        <EntityForm
          action={savePackage}
          cancelHref="/admin/packages"
          submitLabel="Save package"
          fields={[{ name: "id", type: "hidden", label: "id", defaultValue: pkg.id }, ...fields]}
        />
      </div>
    </div>
  );
}
