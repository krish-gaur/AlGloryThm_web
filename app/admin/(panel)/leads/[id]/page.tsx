import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { addLeadNote, deleteLead, updateLead, updateLeadStatus } from "@/lib/actions/admin/leads";
import { PageHeader, Card, StatusPill, FieldRow } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { INQUIRY_STATUS_OPTIONS } from "@/lib/admin/fields";
import { PARTNERSHIP_TYPE_LABELS } from "@/lib/constants";
import { formatDateTime, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Lead detail — AlGloryThM Admin" };

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("leads.manage");
  const { id } = await params;
  const lead = await db.partnershipInquiry.findUnique({
    where: { id },
    include: {
      package: true,
      event: { select: { id: true, title: true } },
      notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!lead) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={lead.companyName}
        description={`${PARTNERSHIP_TYPE_LABELS[lead.partnershipType]} · received ${formatDateTime(lead.createdAt)}`}
        secondary={{ label: "Back to leads", href: "/admin/leads" }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={lead.status} />
        <QuickStatus
          action={updateLeadStatus}
          id={lead.id}
          current={lead.status}
          options={INQUIRY_STATUS_OPTIONS}
        />
        <div className="ml-auto">
          <DeleteButton
            action={deleteLead}
            id={lead.id}
            confirmText={`Permanently delete the lead from ${lead.companyName}?`}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Enquiry">
          <dl className="space-y-3">
            <FieldRow label="Company">{lead.companyName}</FieldRow>
            <FieldRow label="Contact">{lead.contactName}</FieldRow>
            <FieldRow label="Email"><a className="underline" href={`mailto:${lead.email}`}>{lead.email}</a></FieldRow>
            <FieldRow label="Phone">{lead.phone ?? "—"}</FieldRow>
            <FieldRow label="Website">
              {lead.website ? (
                <a className="underline" href={lead.website} target="_blank" rel="noreferrer">{lead.website}</a>
              ) : (
                "—"
              )}
            </FieldRow>
            <FieldRow label="Budget">{lead.budget ?? "—"}</FieldRow>
            <FieldRow label="Package">
              {lead.package ? `${lead.package.name} · ${formatINR(lead.package.priceInPaise)}` : "—"}
            </FieldRow>
            <FieldRow label="Event">
              {lead.event ? (
                <Link href={`/admin/events/${lead.event.id}`} className="underline">{lead.event.title}</Link>
              ) : (
                "—"
              )}
            </FieldRow>
          </dl>
        </Card>

        <Card title="Message">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{lead.message}</p>
          <p className="mt-4 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-ink/40">
            Last updated {formatDateTime(lead.updatedAt)}
          </p>
        </Card>
      </div>

      <Card title="Pipeline update" description="Set the current stage and keep internal context. Never shown publicly.">
        <EntityForm
          action={updateLead}
          submitLabel="Save lead"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: lead.id },
            {
              name: "status",
              label: "Status",
              type: "select",
              options: INQUIRY_STATUS_OPTIONS,
              defaultValue: lead.status,
              required: true,
            },
            {
              name: "internalNotes",
              label: "Internal notes",
              type: "textarea",
              rows: 5,
              full: true,
              defaultValue: lead.internalNotes,
            },
          ]}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Activity notes" description="A dated timeline of conversations.">
          {lead.notes.length === 0 ? (
            <p className="text-sm text-ink/50">No notes yet.</p>
          ) : (
            <ul className="space-y-3">
              {lead.notes.map((note) => (
                <li key={note.id} className="border-l-2 border-ink pl-3">
                  <p className="whitespace-pre-wrap text-sm">{note.body}</p>
                  <p className="mt-1 font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ink/40">
                    {note.author?.name ?? "Admin"} · {formatDateTime(note.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Add a note">
          <EntityForm
            action={addLeadNote}
            submitLabel="Add note"
            compact
            fields={[
              { name: "inquiryId", type: "hidden", label: "inquiryId", defaultValue: lead.id },
              { name: "body", label: "Note", type: "textarea", rows: 5, required: true, full: true },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
