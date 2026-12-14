import Link from "next/link";
import { db } from "@/lib/db";
import { PartnerType } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/session";
import { deletePartner } from "@/lib/actions/admin/partners";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PARTNER_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata = { title: "Partners — AlGloryThM Admin" };

export default async function AdminPartnersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  await requireAdmin("partners.manage");
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const type = params.type;

  const partners = await db.partner.findMany({
    where: {
      ...(query ? { name: { contains: query } } : {}),
      ...(type ? { type: type as PartnerType } : {}),
    },
    include: { _count: { select: { events: true } } },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Partners"
        description="Only publish partners after written approval. Logos are never generated or recoloured by the site."
        action={{ label: "Add partner", href: "/admin/partners/new" }}
        secondary={{ label: "View partners page", href: "/partners" }}
      />

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/partners">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} className="input max-w-[14rem]" />
          </div>
          <div>
            <label htmlFor="type" className="field-label">Type</label>
            <select id="type" name="type" defaultValue={type ?? ""} className="select max-w-[12rem]">
              <option value="">All</option>
              {Object.entries(PARTNER_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/partners" className="btn btn-sm btn-ghost">Reset</Link>
        </form>

        {partners.length === 0 ? (
          <EmptyTable
            message="No partners added. The public partners page deliberately stays empty until real partners are confirmed."
            action={{ label: "Add a partner", href: "/admin/partners/new" }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Type</th>
                  <th>Events</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {partners.map((partner) => (
                  <tr key={partner.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-10 w-16 shrink-0 items-center justify-center border-2 border-ink bg-bone p-1">
                          {partner.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={partner.logoUrl} alt="" className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span className="font-mono text-[0.5rem] uppercase text-ink/35">No logo</span>
                          )}
                        </span>
                        <div>
                          <p className="font-semibold">{partner.name}</p>
                          {partner.websiteUrl && (
                            <a href={partner.websiteUrl} target="_blank" rel="noreferrer" className="font-mono text-[0.56rem] text-ink/45 underline">
                              {partner.websiteUrl}
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-xs">{PARTNER_TYPE_LABELS[partner.type]}</td>
                    <td className="font-mono text-xs">{partner._count.events}</td>
                    <td className="font-mono text-xs">{partner.order}</td>
                    <td><StatusPill status={partner.isPublished ? "PUBLISHED" : "DRAFT"} /></td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/partners/${partner.id}`} className="btn btn-sm">Edit</Link>
                        <DeleteButton
                          action={deletePartner}
                          id={partner.id}
                          compact
                          confirmText={`Delete partner "${partner.name}"? Event links will also be removed.`}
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
