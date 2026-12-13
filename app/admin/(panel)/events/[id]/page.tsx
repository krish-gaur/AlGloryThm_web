import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit3, ExternalLink, ImageIcon, Ticket } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import {
  deleteAgendaItem,
  deleteEvent,
  deleteFaq,
  deleteGalleryImage,
  deleteRegistrationField,
  deleteSpeaker,
  linkEventPartner,
  saveAgendaItem,
  saveEvent,
  saveFaq,
  saveGalleryImage,
  saveRegistrationField,
  saveSpeaker,
  toggleEventFeatured,
  unlinkEventPartner,
} from "@/lib/actions/admin/events";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import {
  eventFields,
  REGISTRATION_FIELD_TYPE_OPTIONS,
  withDefaults,
} from "@/lib/admin/fields";
import { eventTemporalStatus, formatDateTime, formatDateTimeInput } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage event — AlGloryThM Admin" };

export default async function EditEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ agenda?: string; speaker?: string; faq?: string; field?: string; gallery?: string; ok?: string }>;
}) {
  await requireAdmin("events.manage");
  const { id } = await params;
  const edit = await searchParams;

  const [event, domains, allPartners, seo] = await Promise.all([
    db.event.findUnique({
      where: { id },
      include: {
        agenda: { orderBy: { order: "asc" } },
        speakers: { orderBy: { order: "asc" } },
        faqs: { orderBy: { order: "asc" } },
        gallery: { orderBy: { order: "asc" } },
        fields: { orderBy: { order: "asc" } },
        partners: { include: { partner: true }, orderBy: { order: "asc" } },
        domains: true,
      },
    }),
    db.ecosystemDomain.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] }),
    db.partner.findMany({ orderBy: { name: "asc" } }),
    db.seoMetadata.findUnique({ where: { entityType_entityId: { entityType: "event", entityId: id } } }),
  ]);
  if (!event) notFound();

  const regCounts = await db.eventRegistration.groupBy({
    by: ["status"],
    where: { eventId: id },
    _count: { _all: true },
  });

  const linkedDomainIds = new Set(event.domains.map((domain) => domain.domainId));
  const linkedPartnerIds = new Set(event.partners.map((link) => link.partnerId));
  const availablePartners = allPartners.filter((partner) => !linkedPartnerIds.has(partner.id));

  const agendaEdit = edit.agenda ? event.agenda.find((item) => item.id === edit.agenda) : undefined;
  const speakerEdit = edit.speaker ? event.speakers.find((item) => item.id === edit.speaker) : undefined;
  const faqEdit = edit.faq ? event.faqs.find((item) => item.id === edit.faq) : undefined;
  const fieldEdit = edit.field ? event.fields.find((item) => item.id === edit.field) : undefined;
  const galleryEdit = edit.gallery ? event.gallery.find((item) => item.id === edit.gallery) : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title={event.title}
        description={`/events/${event.slug} · ${eventTemporalStatus(event.startsAt, event.endsAt)} · ${event.mode.toLowerCase()}`}
        secondary={{ label: "Back to events", href: "/admin/events" }}
      />

      {edit.ok === "created" && (
        <div className="border-2 border-ink bg-acid/40 p-3 text-sm">
          Event created. Add the details below, then publish it when ready.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={event.status} />
        <StatusPill status={event.registrationStatus} />
        {event.isFeatured && <StatusPill status="FEATURED" />}
        {event.status === "PUBLISHED" && (
          <Link href={`/events/${event.slug}`} target="_blank" className="btn btn-sm">
            View public page <ExternalLink className="h-3 w-3" />
          </Link>
        )}
        <Link href={`/admin/registrations?event=${event.id}`} className="btn btn-sm">
          <Ticket className="h-3.5 w-3.5" /> Registrations ({regCounts.reduce((sum, row) => sum + row._count._all, 0)})
        </Link>
        <ToggleButton
          action={toggleEventFeatured}
          id={event.id}
          label="Feature"
          activeLabel="Unfeature"
          active={event.isFeatured}
        />
        <DeleteButton
          action={deleteEvent}
          id={event.id}
          confirmText={`Permanently delete "${event.title}"? Events with registrations cannot be deleted.`}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {(
          [
            ["PENDING", "Pending"],
            ["APPROVED", "Approved"],
            ["WAITLISTED", "Waitlisted"],
            ["CHECKED_IN", "Checked in"],
            ["REJECTED", "Rejected"],
            ["CANCELLED", "Cancelled"],
          ] as const
        ).map(([key, label]) => {
          const count = regCounts.find((row) => row.status === key)?._count._all ?? 0;
          return (
            <div key={key} className="border-2 border-ink bg-paper px-3 py-2">
              <p className="mono-label text-[0.48rem] text-ink/45">{label}</p>
              <p className="display-tight text-xl">{count}</p>
            </div>
          );
        })}
      </div>

      <Card title="Event details" description="Core information, timing and registration rules.">
        <EntityForm
          action={saveEvent}
          cancelHref="/admin/events"
          submitLabel="Save event"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: event.id },
            ...withDefaults(eventFields(), {
              title: event.title,
              slug: event.slug,
              tagline: event.tagline,
              description: event.description,
              bannerUrl: event.bannerUrl,
              startsAt: formatDateTimeInput(event.startsAt),
              endsAt: formatDateTimeInput(event.endsAt),
              venue: event.venue,
              location: event.location,
              mode: event.mode,
              capacity: event.capacity,
              registrationOpensAt: formatDateTimeInput(event.registrationOpensAt),
              registrationClosesAt: formatDateTimeInput(event.registrationClosesAt),
              registrationStatus: event.registrationStatus,
              status: event.status,
              approvalRequired: event.approvalRequired,
              isFeatured: event.isFeatured,
              seoTitle: seo?.title,
              seoDescription: seo?.description,
            }),
          ]}
        >
          <fieldset className="border-t-2 border-ink/15 pt-4">
            <legend className="field-label">Ecosystem domains</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {domains.map((domain) => (
                <label key={domain.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="domainIds"
                    value={domain.id}
                    defaultChecked={linkedDomainIds.has(domain.id)}
                    className="checkbox"
                  />
                  {domain.name}
                  {!domain.isPublished && <span className="font-mono text-[0.55rem] uppercase text-ink/40">draft</span>}
                </label>
              ))}
            </div>
          </fieldset>
        </EntityForm>
      </Card>

      <Card title="Agenda" description="Ordered run-of-show. Leave empty if the schedule is not ready.">
        {event.agenda.length === 0 ? (
          <p className="mb-4 text-sm text-ink/50">No agenda items yet.</p>
        ) : (
          <ul className="mb-5 divide-y divide-ink/10">
            {event.agenda.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-sm font-semibold">
                    <span className="font-mono text-[0.62rem] uppercase text-ink/50">{item.timeLabel}</span>{" "}
                    {item.title}
                  </p>
                  {item.speakerName && <p className="text-[0.68rem] text-ink/50">{item.speakerName}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/events/${id}?agenda=${item.id}#agenda`} className="btn btn-sm">Edit</Link>
                  <DeleteButton action={deleteAgendaItem} id={item.id} compact />
                </div>
              </li>
            ))}
          </ul>
        )}

        <div id="agenda" className="border-t-2 border-ink/15 pt-4">
          <p className="mb-3 flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/50">
            <Edit3 className="h-3.5 w-3.5" /> {agendaEdit ? "Edit agenda item" : "Add agenda item"}
          </p>
          <EntityForm
            action={saveAgendaItem}
            cancelHref={`/admin/events/${id}#agenda`}
            submitLabel={agendaEdit ? "Save item" : "Add item"}
            compact
            fields={[
              { name: "eventId", type: "hidden", label: "eventId", defaultValue: id },
              ...(agendaEdit ? [{ name: "id", type: "hidden" as const, label: "id", defaultValue: agendaEdit.id }] : []),
              { name: "timeLabel", label: "Time", type: "text", required: true, defaultValue: agendaEdit?.timeLabel },
              { name: "order", label: "Order", type: "number", min: 0, defaultValue: agendaEdit?.order ?? event.agenda.length },
              { name: "title", label: "Title", type: "text", required: true, full: true, defaultValue: agendaEdit?.title },
              {
                name: "speakerName",
                label: "Speaker (optional)",
                type: "text",
                full: true,
                defaultValue: agendaEdit?.speakerName,
              },
              {
                name: "description",
                label: "Description",
                type: "textarea",
                rows: 2,
                full: true,
                defaultValue: agendaEdit?.description,
              },
            ]}
          />
        </div>
      </Card>

      <Card title="Speakers" description="Only add speakers who have confirmed and approved their profile.">
        {event.speakers.length === 0 ? (
          <p className="mb-4 text-sm text-ink/50">No speakers added.</p>
        ) : (
          <ul className="mb-5 divide-y divide-ink/10">
            {event.speakers.map((speaker) => (
              <li key={speaker.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-sm font-semibold">{speaker.name}</p>
                  <p className="text-[0.68rem] text-ink/50">
                    {[speaker.title, speaker.organization].filter(Boolean).join(" · ") || "No title"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/events/${id}?speaker=${speaker.id}#speaker`} className="btn btn-sm">Edit</Link>
                  <DeleteButton action={deleteSpeaker} id={speaker.id} compact />
                </div>
              </li>
            ))}
          </ul>
        )}
        <div id="speaker" className="border-t-2 border-ink/15 pt-4">
          <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/50">
            {speakerEdit ? "Edit speaker" : "Add speaker"}
          </p>
          <EntityForm
            action={saveSpeaker}
            cancelHref={`/admin/events/${id}#speaker`}
            submitLabel={speakerEdit ? "Save speaker" : "Add speaker"}
            fields={[
              { name: "eventId", type: "hidden", label: "eventId", defaultValue: id },
              ...(speakerEdit ? [{ name: "id", type: "hidden" as const, label: "id", defaultValue: speakerEdit.id }] : []),
              { name: "name", label: "Name", type: "text", required: true, defaultValue: speakerEdit?.name },
              { name: "order", label: "Order", type: "number", min: 0, defaultValue: speakerEdit?.order ?? event.speakers.length },
              { name: "title", label: "Title", type: "text", defaultValue: speakerEdit?.title },
              { name: "organization", label: "Organisation", type: "text", defaultValue: speakerEdit?.organization },
              { name: "linkedinUrl", label: "LinkedIn", type: "url", full: true, defaultValue: speakerEdit?.linkedinUrl },
              { name: "photoUrl", label: "Photo", type: "image", full: true, defaultValue: speakerEdit?.photoUrl },
              { name: "bio", label: "Short bio", type: "textarea", rows: 3, full: true, defaultValue: speakerEdit?.bio },
            ]}
          />
        </div>
      </Card>

      <Card title="FAQs" description="Answer the questions people ask before registering.">
        {event.faqs.length === 0 ? (
          <p className="mb-4 text-sm text-ink/50">No FAQs added.</p>
        ) : (
          <ul className="mb-5 divide-y divide-ink/10">
            {event.faqs.map((faq) => (
              <li key={faq.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <p className="max-w-xl text-sm">{faq.question}</p>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/events/${id}?faq=${faq.id}#faq`} className="btn btn-sm">Edit</Link>
                  <DeleteButton action={deleteFaq} id={faq.id} compact />
                </div>
              </li>
            ))}
          </ul>
        )}
        <div id="faq" className="border-t-2 border-ink/15 pt-4">
          <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/50">
            {faqEdit ? "Edit FAQ" : "Add FAQ"}
          </p>
          <EntityForm
            action={saveFaq}
            cancelHref={`/admin/events/${id}#faq`}
            submitLabel={faqEdit ? "Save FAQ" : "Add FAQ"}
            compact
            fields={[
              { name: "eventId", type: "hidden", label: "eventId", defaultValue: id },
              ...(faqEdit ? [{ name: "id", type: "hidden" as const, label: "id", defaultValue: faqEdit.id }] : []),
              { name: "question", label: "Question", type: "text", required: true, full: true, defaultValue: faqEdit?.question },
              { name: "answer", label: "Answer", type: "textarea", rows: 3, required: true, full: true, defaultValue: faqEdit?.answer },
              { name: "order", label: "Order", type: "number", min: 0, defaultValue: faqEdit?.order ?? event.faqs.length },
            ]}
          />
        </div>
      </Card>

      <Card
        title="Registration form fields"
        description="Name and email are always collected. Add event-specific questions here."
      >
        {event.fields.length === 0 ? (
          <p className="mb-4 text-sm text-ink/50">No custom fields. The default form collects name, email, phone, organisation and LinkedIn.</p>
        ) : (
          <ul className="mb-5 divide-y divide-ink/10">
            {event.fields.map((field) => (
              <li key={field.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p className="text-sm font-semibold">
                    {field.label} {field.required && <span className="text-ember">*</span>}
                  </p>
                  <p className="font-mono text-[0.56rem] uppercase text-ink/40">
                    {field.type} · key: {field.key}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/events/${id}?field=${field.id}#field`} className="btn btn-sm">Edit</Link>
                  <DeleteButton action={deleteRegistrationField} id={field.id} compact />
                </div>
              </li>
            ))}
          </ul>
        )}
        <div id="field" className="border-t-2 border-ink/15 pt-4">
          <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/50">
            {fieldEdit ? "Edit field" : "Add field"}
          </p>
          <EntityForm
            action={saveRegistrationField}
            cancelHref={`/admin/events/${id}#field`}
            submitLabel={fieldEdit ? "Save field" : "Add field"}
            fields={[
              { name: "eventId", type: "hidden", label: "eventId", defaultValue: id },
              ...(fieldEdit ? [{ name: "id", type: "hidden" as const, label: "id", defaultValue: fieldEdit.id }] : []),
              { name: "label", label: "Label", type: "text", required: true, defaultValue: fieldEdit?.label },
              {
                name: "type",
                label: "Type",
                type: "select",
                options: REGISTRATION_FIELD_TYPE_OPTIONS,
                defaultValue: fieldEdit?.type ?? "TEXT",
              },
              { name: "placeholder", label: "Placeholder", type: "text", defaultValue: fieldEdit?.placeholder },
              { name: "helpText", label: "Help text", type: "text", defaultValue: fieldEdit?.helpText },
              {
                name: "options",
                label: "Select options",
                type: "textarea",
                rows: 2,
                full: true,
                defaultValue: Array.isArray(fieldEdit?.options) ? (fieldEdit.options as string[]).join(", ") : "",
                help: "Only for Select fields. Separate options with commas or new lines.",
              },
              { name: "order", label: "Order", type: "number", min: 0, defaultValue: fieldEdit?.order ?? event.fields.length },
              { name: "required", label: "Required", type: "checkbox", defaultValue: fieldEdit?.required ?? false },
            ]}
          />
        </div>
      </Card>

      <Card title="Gallery" description="Photos from previous editions or the venue. Images are served from the media library.">
        {event.gallery.length === 0 ? (
          <div className="mb-4 flex items-center gap-2 text-sm text-ink/50">
            <ImageIcon className="h-4 w-4" /> No gallery images.
          </div>
        ) : (
          <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {event.gallery.map((image) => (
              <div key={image.id} className="border-2 border-ink bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.altText ?? ""} className="h-24 w-full object-cover" />
                <div className="flex items-center justify-between gap-1 p-1.5">
                  <Link href={`/admin/events/${id}?gallery=${image.id}#gallery`} className="font-mono text-[0.55rem] uppercase underline">
                    Edit
                  </Link>
                  <DeleteButton action={deleteGalleryImage} id={image.id} compact />
                </div>
              </div>
            ))}
          </div>
        )}
        <div id="gallery" className="border-t-2 border-ink/15 pt-4">
          <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/50">
            {galleryEdit ? "Edit image" : "Add image"}
          </p>
          <EntityForm
            action={saveGalleryImage}
            cancelHref={`/admin/events/${id}#gallery`}
            submitLabel={galleryEdit ? "Save image" : "Add image"}
            compact
            fields={[
              { name: "eventId", type: "hidden", label: "eventId", defaultValue: id },
              ...(galleryEdit ? [{ name: "id", type: "hidden" as const, label: "id", defaultValue: galleryEdit.id }] : []),
              { name: "url", label: "Image", type: "image", required: true, full: true, defaultValue: galleryEdit?.url },
              { name: "altText", label: "Alt text", type: "text", full: true, defaultValue: galleryEdit?.altText },
              { name: "order", label: "Order", type: "number", min: 0, defaultValue: galleryEdit?.order ?? event.gallery.length },
            ]}
          />
        </div>
      </Card>

      <Card title="Event partners" description="Partners linked here appear on the event page with their logos.">
        {event.partners.length === 0 ? (
          <p className="mb-4 text-sm text-ink/50">No partners linked to this event.</p>
        ) : (
          <ul className="mb-5 divide-y divide-ink/10">
            {event.partners.map((link) => (
              <li key={link.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-sm font-semibold">{link.partner.name}</p>
                  <p className="font-mono text-[0.56rem] uppercase text-ink/40">{link.tier}</p>
                </div>
                <DeleteButton action={unlinkEventPartner} id={link.id} label="Unlink" compact />
              </li>
            ))}
          </ul>
        )}
        <div className="border-t-2 border-ink/15 pt-4">
          <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/50">Link a partner</p>
          {availablePartners.length === 0 ? (
            <div className="text-sm text-ink/50">
              <EmptyTable message="All partners are already linked, or none exist yet." action={{ label: "Add a partner", href: "/admin/partners/new" }} />
            </div>
          ) : (
            <EntityForm
              action={linkEventPartner}
              submitLabel="Link partner"
              fields={[
                { name: "eventId", type: "hidden", label: "eventId", defaultValue: id },
                {
                  name: "partnerId",
                  label: "Partner",
                  type: "select",
                  required: true,
                  options: availablePartners.map((partner) => ({ value: partner.id, label: partner.name })),
                },
                {
                  name: "tier",
                  label: "Tier",
                  type: "text",
                  defaultValue: "PARTNER",
                  help: "For example Title, Gold, Community.",
                },
              ]}
            />
          )}
        </div>
      </Card>

      <p className="text-xs leading-relaxed text-ink/40">
        Registration status is currently {event.registrationStatus.toLowerCase()}. Capacity{" "}
        {event.capacity ? `${event.capacity} seats` : "is unlimited"}. Approvals{" "}
        {event.approvalRequired ? "are required." : "are automatic."}{" "}
        {event.registrationClosesAt ? `Closes ${formatDateTime(event.registrationClosesAt)}.` : "No deadline set."}
      </p>
    </div>
  );
}
