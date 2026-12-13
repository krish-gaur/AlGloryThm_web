import Link from "next/link";
import { Download } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { updateRegistrationStatus } from "@/lib/actions/admin/registrations";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { Pagination } from "@/components/admin/Pagination";
import { APPROVAL_STATUS_OPTIONS } from "@/lib/admin/fields";
import { formatDateTime, paginate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Registrations — AlGloryThM Admin" };

const PER_PAGE = 25;

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ eventId?: string; status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin("registrations.manage");
  const params = await searchParams;
  const eventId = params.eventId || undefined;
  const status = params.status || undefined;
  const query = (params.q ?? "").trim();
  const requestedPage = Number(params.page ?? "1") || 1;

  const where = {
    ...(eventId ? { eventId } : {}),
    ...(status && status !== "ALL" ? { status: status as never } : {}),
    ...(query
      ? {
          OR: [
            { fullName: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
            { registrationCode: { contains: query, mode: "insensitive" as const } },
            { organization: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, events] = await Promise.all([
    db.eventRegistration.count({ where }),
    db.event.findMany({ select: { id: true, title: true }, orderBy: { startsAt: "desc" } }),
  ]);
  const paging = paginate(total, requestedPage, PER_PAGE);

  const registrations = await db.eventRegistration.findMany({
    where,
    include: { event: { select: { title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    skip: paging.skip,
    take: PER_PAGE,
  });

  const exportParams = new URLSearchParams();
  if (eventId) exportParams.set("eventId", eventId);
  if (status) exportParams.set("status", status);

  return (
    <div>
      <PageHeader
        title="Registrations"
        description="Private attendee records. Access is limited to registration managers; exports are written to the audit log."
        secondary={{ label: "Events", href: "/admin/events" }}
        action={{
          label: "Export CSV",
          href: `/api/admin/export/registrations${exportParams.toString() ? `?${exportParams.toString()}` : ""}`,
        }}
      />

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/registrations">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} placeholder="Name, email, ID" className="input max-w-[13rem]" />
          </div>
          <div>
            <label htmlFor="eventId" className="field-label">Event</label>
            <select id="eventId" name="eventId" defaultValue={eventId ?? ""} className="select max-w-[16rem]">
              <option value="">All events</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>{event.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="status" className="field-label">Status</label>
            <select id="status" name="status" defaultValue={status ?? ""} className="select max-w-[10rem]">
              <option value="">All</option>
              {APPROVAL_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/registrations" className="btn btn-sm btn-ghost">Reset</Link>
          <a
            href={`/api/admin/export/registrations${exportParams.toString() ? `?${exportParams.toString()}` : ""}`}
            className="btn btn-sm ml-auto"
          >
            <Download className="h-3.5 w-3.5" /> Export {total > 0 ? `${total} row${total === 1 ? "" : "s"}` : ""}
          </a>
        </form>

        {registrations.length === 0 ? (
          <EmptyTable
            message="No registrations match these filters. Public registration must be open for records to appear."
            action={{ label: "Open events", href: "/admin/events" }}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Attendee</th>
                    <th>Event</th>
                    <th>ID</th>
                    <th>Registered</th>
                    <th>Status</th>
                    <th>Change status</th>
                    <th className="text-right">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((registration) => (
                    <tr key={registration.id}>
                      <td>
                        <Link href={`/admin/registrations/${registration.id}`} className="font-semibold hover:underline">
                          {registration.fullName}
                        </Link>
                        <p className="text-[0.66rem] text-ink/50">{registration.email}</p>
                      </td>
                      <td className="text-xs">{registration.event.title}</td>
                      <td className="font-mono text-[0.62rem]">{registration.registrationCode}</td>
                      <td className="font-mono text-[0.6rem]">{formatDateTime(registration.createdAt)}</td>
                      <td><StatusPill status={registration.status} /></td>
                      <td>
                        <QuickStatus
                          action={updateRegistrationStatus}
                          id={registration.id}
                          current={registration.status}
                          options={APPROVAL_STATUS_OPTIONS}
                        />
                      </td>
                      <td className="text-right">
                        <Link href={`/admin/registrations/${registration.id}`} className="btn btn-sm">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              basePath="/admin/registrations"
              page={paging.page}
              pageCount={paging.pageCount}
              params={{ eventId, status, q: query || undefined }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
