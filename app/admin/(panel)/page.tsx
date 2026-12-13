import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Handshake,
  Inbox,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { getPermissions } from "@/lib/auth/session";
import { PageHeader, StatCard, Card, StatusPill } from "@/components/admin/UI";
import { formatDateTime, formatDate } from "@/lib/utils";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard — AlGloryThM Admin" };

export default async function AdminDashboardPage() {
  const session = await requireAdmin("dashboard.view");
  const permissions = await getPermissions(session.user.role);
  const allowed = new Set(permissions);

  const now = new Date();
  const [
    publishedEvents,
    upcomingEvents,
    pendingRegistrations,
    approvedRegistrations,
    newLeads,
    unreadMessages,
    teamCount,
    partnerCount,
    announcementCount,
    recentRegistrations,
    recentLeads,
    recentAudit,
    nextEvents,
  ] = await Promise.all([
    db.event.count({ where: { status: "PUBLISHED" } }),
    db.event.count({ where: { status: "PUBLISHED", startsAt: { gte: now } } }),
    db.eventRegistration.count({ where: { status: "PENDING" } }),
    db.eventRegistration.count({ where: { status: { in: ["APPROVED", "CHECKED_IN"] } } }),
    db.partnershipInquiry.count({ where: { status: "NEW" } }),
    db.contactMessage.count({ where: { isRead: false } }),
    db.teamMember.count({ where: { isActive: true, isArchived: false } }),
    db.partner.count({ where: { isPublished: true } }),
    db.announcement.count({ where: { status: "PUBLISHED" } }),
    db.eventRegistration.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { event: { select: { title: true } } },
    }),
    db.partnershipInquiry.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
    db.auditLog.findMany({ take: 8, orderBy: { createdAt: "desc" } }),
    db.event.findMany({
      where: { startsAt: { gte: now }, status: { in: ["PUBLISHED", "DRAFT"] } },
      orderBy: { startsAt: "asc" },
      take: 4,
      select: { id: true, title: true, startsAt: true, status: true, registrationStatus: true },
    }),
  ]);

  let databaseOk = true;
  try {
    await db.$queryRaw`SELECT 1`;
  } catch {
    databaseOk = false;
  }

  const currency = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
  const env = getEnv();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good to see you, ${session.user.name.split(" ")[0]}.`}
        description="This is the operating view for the AlGloryThM website: content, events, registrations and partnerships in one place."
        action={
          allowed.has("events.manage") ? { label: "New event", href: "/admin/events/new" } : undefined
        }
        secondary={{ label: "View public site", href: "/" }}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Published events"
          value={currency.format(publishedEvents)}
          hint={`${currency.format(upcomingEvents)} upcoming`}
          href="/admin/events"
          tone="violet"
        />
        <StatCard
          label="Registrations to review"
          value={currency.format(pendingRegistrations)}
          hint={`${currency.format(approvedRegistrations)} approved or checked in`}
          href="/admin/registrations?status=PENDING"
          tone="acid"
        />
        <StatCard
          label="New partnership leads"
          value={currency.format(newLeads)}
          hint="Move them through the CRM pipeline"
          href="/admin/leads?status=NEW"
          tone={newLeads > 0 ? "ember" : "paper"}
        />
        <StatCard
          label="Unread messages"
          value={currency.format(unreadMessages)}
          hint="Contact form enquiries"
          href="/admin/contact"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card
          title="Next on the calendar"
          description="Upcoming events, published or still in draft."
          action={
            <Link href="/admin/events" className="btn btn-sm">
              All events
            </Link>
          }
          className="xl:col-span-2"
        >
          {nextEvents.length === 0 ? (
            <div className="flex flex-col items-start gap-3 py-6">
              <p className="text-sm text-ink/60">
                No events scheduled yet. Create the first event to open registrations.
              </p>
              <Link href="/admin/events/new" className="btn btn-sm btn-primary">
                Create event
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">
              {nextEvents.map((event) => (
                <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <Link href={`/admin/events/${event.id}`} className="font-semibold hover:underline">
                      {event.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-ink/45">
                      {formatDateTime(event.startsAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={event.status} />
                    <StatusPill status={event.registrationStatus} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Site readiness" description="Honest signals — nothing here is invented.">
          <ul className="space-y-3 text-sm">
            <ChecklistItem
              done={teamCount > 0}
              label={teamCount > 0 ? `${teamCount} team member${teamCount === 1 ? "" : "s"} published` : "No team members added"}
              href="/admin/team"
            />
            <ChecklistItem
              done={partnerCount > 0}
              label={partnerCount > 0 ? `${partnerCount} partner${partnerCount === 1 ? "" : "s"} published` : "No partners added"}
              href="/admin/partners"
            />
            <ChecklistItem
              done={announcementCount > 0}
              label={
                announcementCount > 0
                  ? `${announcementCount} announcement${announcementCount === 1 ? "" : "s"} live`
                  : "No announcements published"
              }
              href="/admin/announcements"
            />
            <ChecklistItem
              done={upcomingEvents > 0}
              label={upcomingEvents > 0 ? `${upcomingEvents} upcoming event${upcomingEvents === 1 ? "" : "s"}` : "No upcoming events"}
              href="/admin/events"
            />
          </ul>
          <div className="mt-4 border-t-2 border-ink/15 pt-3">
            <p className="mono-label text-[0.48rem] text-ink/40">System</p>
            <dl className="mt-2 space-y-1.5 font-mono text-[0.65rem] text-ink/65">
              <div className="flex justify-between gap-3">
                <dt>Database</dt>
                <dd className="flex items-center gap-1">
                  {databaseOk ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-green-700" /> connected
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3 text-red-700" /> unreachable
                    </>
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Storage</dt>
                <dd>{env.STORAGE_DRIVER === "s3" ? "S3 / compatible" : "local disk"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Environment</dt>
                <dd>{env.NODE_ENV}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Google sign-in</dt>
                <dd>{env.GOOGLE_CLIENT_ID ? "configured" : "off"}</dd>
              </div>
            </dl>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card
          title="Latest registrations"
          description="Private attendee data. Exports are audit-logged."
          action={
            <Link href="/admin/registrations" className="btn btn-sm">
              Manage
            </Link>
          }
        >
          {recentRegistrations.length === 0 ? (
            <EmptyRow icon={<Ticket className="h-5 w-5" />} text="No registrations yet. They will appear here as soon as registration opens." />
          ) : (
            <ul className="divide-y divide-ink/10">
              {recentRegistrations.map((registration) => (
                <li key={registration.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/registrations/${registration.id}`} className="truncate text-sm font-semibold hover:underline">
                      {registration.fullName}
                    </Link>
                    <p className="truncate text-[0.68rem] text-ink/50">{registration.event.title}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={registration.status} />
                    <span className="font-mono text-[0.58rem] text-ink/40">{formatDate(registration.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Partnership pipeline"
          description="Recent enquiries from the Partner With Us form."
          action={
            <Link href="/admin/leads" className="btn btn-sm">
              Open CRM
            </Link>
          }
        >
          {recentLeads.length === 0 ? (
            <EmptyRow icon={<Handshake className="h-5 w-5" />} text="No partnership enquiries yet. Share the Partner With Us page to start conversations." />
          ) : (
            <ul className="divide-y divide-ink/10">
              {recentLeads.map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/leads/${lead.id}`} className="truncate text-sm font-semibold hover:underline">
                      {lead.companyName}
                    </Link>
                    <p className="truncate text-[0.68rem] text-ink/50">
                      {lead.contactName} · {lead.partnershipType.replace(/_/g, " ").toLowerCase()}
                    </p>
                  </div>
                  <StatusPill status={lead.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card
          title="Recent activity"
          description="Every administrative change is recorded."
          action={
            allowed.has("audit.view") ? (
              <Link href="/admin/audit-logs" className="btn btn-sm">
                Full log
              </Link>
            ) : undefined
          }
          className="xl:col-span-2"
        >
          {recentAudit.length === 0 ? (
            <EmptyRow icon={<ShieldCheck className="h-5 w-5" />} text="No administrative activity recorded yet." />
          ) : (
            <ul className="space-y-2.5">
              {recentAudit.map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 border-b border-ink/10 pb-2.5 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm">{entry.summary}</p>
                    <p className="mt-0.5 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-ink/40">
                      {entry.actorEmail} · {entry.action}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[0.56rem] text-ink/40">{formatDateTime(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Shortcuts" description="Jump into the work.">
          <div className="grid gap-2">
            {[
              { href: "/admin/events/new", label: "Create an event", permission: "events.manage", icon: CalendarDays },
              { href: "/admin/announcements/new", label: "Write an announcement", permission: "announcements.manage", icon: Sparkles },
              { href: "/admin/team/new", label: "Add a team member", permission: "team.manage", icon: Users },
              { href: "/admin/media", label: "Open media library", permission: "media.manage", icon: Inbox },
              { href: "/admin/homepage", label: "Edit homepage", permission: "homepage.manage", icon: Sparkles },
            ]
              .filter((item) => allowed.has(item.permission))
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between border-2 border-ink bg-paper px-3 py-2.5 text-sm transition-colors hover:bg-acid/40"
                >
                  <span className="flex items-center gap-2">
                    <item.icon className="h-4 w-4" /> {item.label}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function ChecklistItem({ done, label, href }: { done: boolean; label: string; href: string }) {
  return (
    <li>
      <Link href={href} className="flex items-start gap-2 hover:underline">
        {done ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
        ) : (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        )}
        <span className={done ? "text-ink/70" : "text-ink"}>{label}</span>
      </Link>
    </li>
  );
}

function EmptyRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-start gap-2 py-6 text-sm text-ink/50">
      <span className="mt-0.5 text-ink/30">{icon}</span>
      <p>{text}</p>
    </div>
  );
}
