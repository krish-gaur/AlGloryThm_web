import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deletePackage } from "@/lib/actions/admin/partners";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sponsorship packages — AlGloryThM Admin" };

export default async function AdminPackagesPage() {
  await requireAdmin("packages.manage");
  const packages = await db.sponsorshipPackage.findMany({
    include: { _count: { select: { inquiries: true } } },
    orderBy: [{ order: "asc" }, { priceInPaise: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Sponsorship packages"
        description="Five tiers drive the Partner With Us page and the enquiry form. Prices are stored in paise and displayed in rupees."
        action={{ label: "New package", href: "/admin/packages/new" }}
        secondary={{ label: "View Partner With Us", href: "/partner-with-us" }}
      />

      <Card>
        {packages.length === 0 ? (
          <EmptyTable message="No packages configured." action={{ label: "Create a package", href: "/admin/packages/new" }} />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Price</th>
                  <th>Benefits</th>
                  <th>Enquiries</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td>
                      <p className="font-semibold">{pkg.name}</p>
                      <p className="mt-0.5 max-w-md text-[0.68rem] text-ink/50">{pkg.description}</p>
                    </td>
                    <td className="whitespace-nowrap font-mono text-xs">{formatINR(pkg.priceInPaise)}</td>
                    <td className="font-mono text-xs">{Array.isArray(pkg.benefits) ? pkg.benefits.length : 0}</td>
                    <td className="font-mono text-xs">{pkg._count.inquiries}</td>
                    <td><StatusPill status={pkg.isActive ? "ACTIVE" : "ARCHIVED"} /></td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/packages/${pkg.id}`} className="btn btn-sm">Edit</Link>
                        <DeleteButton
                          action={deletePackage}
                          id={pkg.id}
                          compact
                          confirmText={`Delete package "${pkg.name}"? Existing enquiries keep their history but lose the package link.`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
