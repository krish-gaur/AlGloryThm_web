import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteEvent, setEventStatus, toggleEventFeatured } from "@/lib/actions/admin/events";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { PUBLISH_STATUS_OPTIONS } from "@/lib/admin/fields";
import { formatDateTime, eventTemporalStatus } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Events — AlGloryThM Admin" };

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; when?: string }>;
}) {
  await requireAdmin("events.manage");
  const params = await searchParams;
  const status = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(params.status ?? "") ? params.status : undefined;
  const when = params.when;
  const query = (params.q ?? "").trim();
  const now = new Date();

  const events = await db.event.findMany({
    where: {
      ...(status ? { status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" as const } },
              { location: { contains: query, mode: "insensitive" as const } },
            ],
          }
        : {}),
      ...(when === "upcoming" ? { endsAt: { gte: now } } : {}),
      ...(when === "past" ? { endsAt: { lt: now } } : {}),
    },
    include: {
      _count: { select: { registrations: true } },
      domains: { include: { domain: { select: { name: true } } } },
    },
    orderBy: [{ startsAt: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="Events"
        description="Create events, control registration windows and manage the full event page: agenda, speakers, FAQs, gallery and partners."
        action={{ label: "New event", href: "/admin/events/new" }}
        secondary={{ label: "Registrations", href: "/admin/registrations" }}
      />

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/events">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} className="input max-w-[14rem]" />
          </div>
          <div>
            <label htmlFor="status" className="field-label">Status</label>
            <select id="status" name="status" defaultValue={status ?? ""} className="select max-w-[9rem]">
              <option value="">All</option>
              {PUBLISH_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="when" className="field-label">Timing</label>
            <select id="when" name="when" defaultValue={when ?? ""} className="select max-w-[9rem]">
              <option value="">All time</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/events" className="btn btn-sm btn-ghost">Reset</Link>
        </form>

        {events.length === 0 ? (
          <EmptyTable
            message="No events match these filters. Create the first event when the date and venue are confirmed."
            action={{ label: "Create event", href: "/admin/events/new" }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>When</th>
                  <th>Registrations</th>
                  <th>Status</th>
                  <th>Change status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => {
                  const temporal = eventTemporalStatus(event.startsAt, event.endsAt);
                  return (
                    <tr key={event.id}>
                      <td>
                        <Link href={`/admin/events/${event.id}`} className="font-semibold hover:underline">
                          {event.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-[0.56rem] text-ink/40">
                          /events/{event.slug} {event.domains.length > 0 && `· ${event.domains.map((domain) => domain.domain.name).join(", ")}`}
                        </p>
                      </td>
                      <td>
                        <p className="text-xs">{formatDateTime(event.startsAt)}</p>
                        <p className="font-mono text-[0.56rem] uppercase tracking-[0.1em] text-ink/40">
                          {temporal} · {event.mode.toLowerCase()}
                        </p>
                      </td>
                      <td>
                        <p className="font-mono text-xs">
                          {event._count.registrations}
                          {event.capacity ? ` / ${event.capacity}` : ""}
                        </p>
                        <p className="font-mono text-[0.54rem] uppercase text-ink/40">reg. {event.registrationStatus.toLowerCase()}</p>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          <StatusPill status={event.status} />
                          {event.isFeatured && <StatusPill status="FEATURED" />}
                        </div>
                      </td>
                      <td>
                        <QuickStatus
                          action={setEventStatus}
                          id={event.id}
                          current={event.status}
                          options={PUBLISH_STATUS_OPTIONS}
                        />
                      </td>
                      <td>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <ToggleButton
                            action={toggleEventFeatured}
                            id={event.id}
                            label="Feature"
                            activeLabel="Unfeature"
                            active={event.isFeatured}
                          />
                          <Link href={`/admin/events/${event.id}`} className="btn btn-sm">Manage</Link>
                          <DeleteButton
                            action={deleteEvent}
                            id={event.id}
                            compact
                            confirmText={`Delete "${event.title}"? Events with registrations cannot be deleted.`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
