import Link from "next/link";
import { Download } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { updateLeadStatus } from "@/lib/actions/admin/leads";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { Pagination } from "@/components/admin/Pagination";
import { INQUIRY_STATUS_OPTIONS } from "@/lib/admin/fields";
import { PARTNERSHIP_TYPE_LABELS } from "@/lib/constants";
import { formatDate, paginate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Partnership leads — AlGloryThM Admin" };

const PER_PAGE = 25;

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin("leads.manage");
  const params = await searchParams;
  const status = params.status || undefined;
  const query = (params.q ?? "").trim();
  const requestedPage = Number(params.page ?? "1") || 1;

  const where = {
    ...(status && status !== "ALL" ? { status: status as never } : {}),
    ...(query
      ? {
          OR: [
            { companyName: { contains: query, mode: "insensitive" as const } },
            { contactName: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, statusCounts] = await Promise.all([
    db.partnershipInquiry.count({ where }),
    db.partnershipInquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const paging = paginate(total, requestedPage, PER_PAGE);
  const leads = await db.partnershipInquiry.findMany({
    where,
    include: {
      package: { select: { name: true } },
      event: { select: { title: true } },
      _count: { select: { notes: true } },
    },
    orderBy: { createdAt: "desc" },
    skip: paging.skip,
    take: PER_PAGE,
  });

  return (
    <div>
      <PageHeader
        title="Partnership leads"
        description="A lightweight CRM: enquiries move from New to Contacted, Meeting, Proposal, Negotiation, Won or Lost."
        secondary={{ label: "Partner With Us page", href: "/partner-with-us" }}
        action={{ label: "Export CSV", href: `/api/admin/export/leads${status ? `?status=${status}` : ""}` }}
      />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {INQUIRY_STATUS_OPTIONS.map((option) => {
          const count = statusCounts.find((row) => row.status === option.value)?._count._all ?? 0;
          return (
            <Link
              key={option.value}
              href={`/admin/leads?status=${option.value}`}
              className={
                status === option.value
                  ? "border-2 border-ink bg-acid px-2.5 py-2"
                  : "border-2 border-ink bg-paper px-2.5 py-2 hover:bg-acid/30"
              }
            >
              <p className="mono-label text-[0.45rem] text-ink/50">{option.label}</p>
              <p className="display-tight text-lg">{count}</p>
            </Link>
          );
        })}
      </div>

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/leads">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} placeholder="Company, contact, email" className="input max-w-[15rem]" />
          </div>
          <div>
            <label htmlFor="status" className="field-label">Status</label>
            <select id="status" name="status" defaultValue={status ?? ""} className="select max-w-[11rem]">
              <option value="">All</option>
              {INQUIRY_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/leads" className="btn btn-sm btn-ghost">Reset</Link>
          <a
            href={`/api/admin/export/leads${status ? `?status=${status}` : ""}`}
            className="btn btn-sm ml-auto"
          >
            <Download className="h-3.5 w-3.5" /> Export {total > 0 ? `${total} row${total === 1 ? "" : "s"}` : ""}
          </a>
        </form>

        {leads.length === 0 ? (
          <EmptyTable message="No partnership enquiries match these filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Type</th>
                    <th>Package</th>
                    <th>Received</th>
                    <th>Status</th>
                    <th>Move to</th>
                    <th className="text-right">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <Link href={`/admin/leads/${lead.id}`} className="font-semibold hover:underline">
                          {lead.companyName}
                        </Link>
                        <p className="text-[0.66rem] text-ink/50">
                          {lead.contactName} · {lead.email}
                        </p>
                      </td>
                      <td className="text-xs">{PARTNERSHIP_TYPE_LABELS[lead.partnershipType]}</td>
                      <td className="text-xs">
                        {lead.package?.name ?? "—"}
                        {lead.budget && <p className="font-mono text-[0.56rem] text-ink/40">Budget: {lead.budget}</p>}
                      </td>
                      <td className="font-mono text-[0.6rem]">{formatDate(lead.createdAt)}</td>
                      <td>
                        <div className="flex flex-wrap items-center gap-1">
                          <StatusPill status={lead.status} />
                          {lead._count.notes > 0 && (
                            <span className="font-mono text-[0.55rem] text-ink/40">{lead._count.notes} note(s)</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <QuickStatus
                          action={updateLeadStatus}
                          id={lead.id}
                          current={lead.status}
                          options={INQUIRY_STATUS_OPTIONS}
                        />
                      </td>
                      <td className="text-right">
                        <Link href={`/admin/leads/${lead.id}`} className="btn btn-sm">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              basePath="/admin/leads"
              page={paging.page}
              pageCount={paging.pageCount}
              params={{ status, q: query || undefined }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
