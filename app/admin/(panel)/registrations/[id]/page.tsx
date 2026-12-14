import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import {
  deleteRegistration,
  updateRegistrationNotes,
  updateRegistrationStatus,
} from "@/lib/actions/admin/registrations";
import { PageHeader, Card, StatusPill, FieldRow } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { APPROVAL_STATUS_OPTIONS } from "@/lib/admin/fields";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Registration detail — AlGloryThM Admin", robots: { index: false, follow: false } };

export default async function RegistrationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("registrations.manage");
  const { id } = await params;
  const registration = await db.eventRegistration.findUnique({
    where: { id },
    include: {
      event: { select: { id: true, title: true, slug: true, startsAt: true, venue: true, fields: true } },
    },
  });
  if (!registration) notFound();

  const answers = typeof registration.answers === "string" ? JSON.parse(registration.answers) : (registration.answers as Record<string, unknown>);
  const fieldLabels = new Map(registration.event.fields.map((field) => [field.key, field.label]));

  return (
    <div className="space-y-6">
      <PageHeader
        title={registration.fullName}
        description={`${registration.email} · ${registration.registrationCode}`}
        secondary={{ label: "Back to registrations", href: "/admin/registrations" }}
        action={{ label: "Open event", href: `/admin/events/${registration.event.id}` }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={registration.status} />
        <QuickStatus
          action={updateRegistrationStatus}
          id={registration.id}
          current={registration.status}
          options={APPROVAL_STATUS_OPTIONS}
        />
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink/40">
          Registered {formatDateTime(registration.createdAt)}
        </span>
        <div className="ml-auto">
          <DeleteButton
            action={deleteRegistration}
            id={registration.id}
            confirmText={`Permanently delete the registration for ${registration.fullName}? This cannot be undone.`}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Attendee">
          <dl className="space-y-3">
            <FieldRow label="Full name">{registration.fullName}</FieldRow>
            <FieldRow label="Email"><a className="underline" href={`mailto:${registration.email}`}>{registration.email}</a></FieldRow>
            <FieldRow label="Phone">{registration.phone ?? "—"}</FieldRow>
            <FieldRow label="Organisation">{registration.organization ?? "—"}</FieldRow>
            <FieldRow label="Designation">{registration.designation ?? "—"}</FieldRow>
            <FieldRow label="LinkedIn">
              {registration.linkedinUrl ? (
                <a className="underline" href={registration.linkedinUrl} target="_blank" rel="noreferrer">
                  {registration.linkedinUrl}
                </a>
              ) : (
                "—"
              )}
            </FieldRow>
          </dl>
        </Card>

        <Card title="Event">
          <dl className="space-y-3">
            <FieldRow label="Event">
              <Link href={`/admin/events/${registration.event.id}`} className="underline">{registration.event.title}</Link>
            </FieldRow>
            <FieldRow label="Starts">{formatDateTime(registration.event.startsAt)}</FieldRow>
            <FieldRow label="Venue">{registration.event.venue ?? "—"}</FieldRow>
            <FieldRow label="Registration ID"><span className="font-mono">{registration.registrationCode}</span></FieldRow>
            <FieldRow label="Last updated">{formatDateTime(registration.updatedAt)}</FieldRow>
          </dl>
        </Card>
      </div>

      {Object.keys(answers).length > 0 && (
        <Card title="Registration answers" description="Event-specific questions from the public form.">
          <dl className="grid gap-3 sm:grid-cols-2">
            {Object.entries(answers).map(([key, value]) => (
              <FieldRow key={key} label={fieldLabels.get(key) ?? key}>
                {Array.isArray(value) ? value.join(", ") : String(value ?? "—")}
              </FieldRow>
            ))}
          </dl>
        </Card>
      )}

      <Card title="Internal notes" description="Visible only to administrators. Never shown on the public confirmation page.">
        <EntityForm
          action={updateRegistrationNotes}
          submitLabel="Save notes"
          compact
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: registration.id },
            {
              name: "adminNotes",
              label: "Notes",
              type: "textarea",
              rows: 5,
              full: true,
              defaultValue: registration.adminNotes,
            },
          ]}
        />
      </Card>

      <p className="text-xs text-ink/40">
        This page is private and excluded from search engines. Registration data should be handled according to the
        organisation&apos;s privacy policy.
      </p>
    </div>
  );
}
