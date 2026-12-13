import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveEvent } from "@/lib/actions/admin/events";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { eventFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New event — AlGloryThM Admin" };

export default async function NewEventPage() {
  await requireAdmin("events.manage");
  const domains = await db.ecosystemDomain.findMany({
    where: { isPublished: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <div>
      <PageHeader
        title="New event"
        description="Save the core event first. You can then add agenda, speakers, FAQs, gallery, partners and custom registration fields."
        secondary={{ label: "Back to events", href: "/admin/events" }}
      />
      <div className="admin-card max-w-4xl p-5">
        <EntityForm
          action={saveEvent}
          cancelHref="/admin/events"
          submitLabel="Create event"
          fields={eventFields()}
        >
          <fieldset className="border-t-2 border-ink/15 pt-4">
            <legend className="field-label">Ecosystem domains</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {domains.map((domain) => (
                <label key={domain.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="domainIds" value={domain.id} className="checkbox" />
                  {domain.name}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-[0.68rem] text-ink/50">
              Domains connect an event to the ecosystem page and homepage filters.
            </p>
          </fieldset>
        </EntityForm>
      </div>
    </div>
  );
}
