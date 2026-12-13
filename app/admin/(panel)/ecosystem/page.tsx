import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteDomain } from "@/lib/actions/admin/ecosystem";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { DomainIcon } from "@/components/site/DomainIcon";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ecosystem — AlGloryThM Admin" };

export default async function AdminEcosystemPage() {
  await requireAdmin("ecosystem.manage");
  const domains = await db.ecosystemDomain.findMany({
    include: { _count: { select: { events: true } } },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Ecosystem domains"
        description="The eight technology domains shown on the homepage and ecosystem page. Renaming a domain updates it everywhere."
        action={{ label: "New domain", href: "/admin/ecosystem/new" }}
        secondary={{ label: "View ecosystem", href: "/ecosystem" }}
      />

      <Card>
        {domains.length === 0 ? (
          <EmptyTable message="No domains yet." action={{ label: "Create a domain", href: "/admin/ecosystem/new" }} />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Domain</th>
                  <th>Accent</th>
                  <th>Events</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {domains.map((domain) => (
                  <tr key={domain.id}>
                    <td>
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-paper">
                          <DomainIcon name={domain.icon} className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-semibold">{domain.name}</p>
                          <p className="mt-0.5 max-w-md text-[0.68rem] leading-relaxed text-ink/50">
                            {domain.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-[0.62rem] uppercase">{domain.accent}</td>
                    <td className="font-mono text-xs">{domain._count.events}</td>
                    <td className="font-mono text-xs">{domain.order}</td>
                    <td><StatusPill status={domain.isPublished ? "PUBLISHED" : "DRAFT"} /></td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/ecosystem/${domain.id}`} className="btn btn-sm">Edit</Link>
                        <DeleteButton
                          action={deleteDomain}
                          id={domain.id}
                          compact
                          confirmText={`Delete the "${domain.name}" domain? Only possible when no events are linked.`}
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
