import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { PageHeader, Card, EmptyTable } from "@/components/admin/UI";
import { Pagination } from "@/components/admin/Pagination";
import { formatDateTime, paginate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Audit logs — AlGloryThM Admin", robots: { index: false, follow: false } };

const PER_PAGE = 50;

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; entityType?: string; page?: string }>;
}) {
  await requireAdmin("audit.view");
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const entityType = params.entityType || undefined;
  const requestedPage = Number(params.page ?? "1") || 1;

  const where = {
    ...(entityType ? { entityType } : {}),
    ...(query
      ? {
          OR: [
            { summary: { contains: query, mode: "insensitive" as const } },
            { actorEmail: { contains: query, mode: "insensitive" as const } },
            { action: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, entityTypes] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({ distinct: ["entityType"], select: { entityType: true }, orderBy: { entityType: "asc" } }),
  ]);
  const paging = paginate(total, requestedPage, PER_PAGE);
  const logs = await db.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: paging.skip,
    take: PER_PAGE,
  });

  return (
    <div>
      <PageHeader
        title="Audit logs"
        description="An append-only record of administrative changes, sign-ins and data exports. Retention is controlled at the database level."
        secondary={{ label: "Dashboard", href: "/admin" }}
      />

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/audit-logs">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} placeholder="Summary, actor, action" className="input max-w-[16rem]" />
          </div>
          <div>
            <label htmlFor="entityType" className="field-label">Entity</label>
            <select id="entityType" name="entityType" defaultValue={entityType ?? ""} className="select max-w-[13rem]">
              <option value="">All</option>
              {entityTypes.map((entry) => (
                <option key={entry.entityType} value={entry.entityType}>{entry.entityType}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/audit-logs" className="btn btn-sm btn-ghost">Reset</Link>
          <span className="ml-auto font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink/40">{total} entries</span>
        </form>

        {logs.length === 0 ? (
          <EmptyTable message="No audit entries match these filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="whitespace-nowrap font-mono text-[0.58rem]">{formatDateTime(log.createdAt)}</td>
                      <td className="font-mono text-[0.6rem]">{log.actorEmail}</td>
                      <td className="font-mono text-[0.6rem] uppercase">{log.action}</td>
                      <td className="font-mono text-[0.58rem]">
                        {log.entityType}
                        {log.entityId && <span className="block text-ink/35">{log.entityId.slice(0, 8)}…</span>}
                      </td>
                      <td className="text-xs">
                        {log.summary}
                        {log.metadata && typeof log.metadata === "object" && Object.keys(log.metadata as object).length > 0 && (
                          <details className="mt-0.5">
                            <summary className="cursor-pointer font-mono text-[0.52rem] uppercase text-ink/40">Metadata</summary>
                            <pre className="mt-1 max-w-md overflow-x-auto whitespace-pre-wrap break-all bg-bone p-2 text-[0.58rem]">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          </details>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              basePath="/admin/audit-logs"
              page={paging.page}
              pageCount={paging.pageCount}
              params={{ q: query || undefined, entityType }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
