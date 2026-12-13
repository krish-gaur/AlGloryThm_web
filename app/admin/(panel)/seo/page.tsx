import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveSeoMetadata } from "@/lib/actions/admin/content";
import { PageHeader, Card, StatusPill } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "SEO metadata — AlGloryThM Admin" };

const ENTITY_TYPES = [
  { value: "event", label: "Event" },
  { value: "announcement", label: "Announcement" },
  { value: "page", label: "Page" },
] as const;

export default async function AdminSeoPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; id?: string }>;
}) {
  await requireAdmin("seo.manage");
  const params = await searchParams;
  const type = ENTITY_TYPES.some((entry) => entry.value === params.type) ? params.type! : "event";
  const selectedId = params.id ?? "";

  const [events, announcements, pages, overrides] = await Promise.all([
    db.event.findMany({ select: { id: true, title: true }, orderBy: { startsAt: "desc" } }),
    db.announcement.findMany({ select: { id: true, title: true }, orderBy: { createdAt: "desc" } }),
    db.page.findMany({ select: { id: true, title: true, slug: true }, orderBy: { slug: "asc" } }),
    db.seoMetadata.findMany({ orderBy: { updatedAt: "desc" }, take: 100 }),
  ]);

  const options =
    type === "event"
      ? events.map((event) => ({ id: event.id, label: event.title }))
      : type === "announcement"
        ? announcements.map((announcement) => ({ id: announcement.id, label: announcement.title }))
        : pages.map((page) => ({ id: page.id, label: `${page.title} (/${page.slug})` }));

  const selectedLabel = options.find((option) => option.id === selectedId)?.label ?? "";
  const existing =
    selectedId && ENTITY_TYPES.some((entry) => entry.value === type)
      ? await db.seoMetadata.findUnique({
          where: { entityType_entityId: { entityType: type, entityId: selectedId } },
        })
      : null;

  const titleFor = (entityType: string, entityId: string) => {
    if (entityType === "event") return events.find((event) => event.id === entityId)?.title;
    if (entityType === "announcement") return announcements.find((item) => item.id === entityId)?.title;
    return pages.find((page) => page.id === entityId)?.title;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SEO metadata"
        description="Per-entity overrides for search and social previews. Global defaults live in Settings."
        secondary={{ label: "Settings", href: "/admin/settings" }}
      />

      <Card title="Choose a record" description="Select an event, announcement or legal page to override.">
        <form className="flex flex-wrap items-end gap-2" action="/admin/seo">
          <div>
            <label htmlFor="type" className="field-label">Type</label>
            <select id="type" name="type" defaultValue={type} className="select max-w-[12rem]">
              {ENTITY_TYPES.map((entry) => (
                <option key={entry.value} value={entry.value}>{entry.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="id" className="field-label">Record</label>
            <select id="id" name="id" defaultValue={selectedId} className="select max-w-[22rem]">
              <option value="">Choose…</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm btn-primary">Load</button>
        </form>
      </Card>

      {selectedId && (
        <Card
          title={selectedLabel ? `Override: ${selectedLabel}` : "Metadata override"}
          description="Empty fields fall back to the content's own title and description."
        >
          <EntityForm
            action={saveSeoMetadata}
            submitLabel="Save metadata"
            fields={[
              { name: "entityType", type: "hidden", label: "entityType", defaultValue: type },
              { name: "entityId", type: "hidden", label: "entityId", defaultValue: selectedId },
              {
                name: "title",
                label: "SEO title",
                type: "text",
                full: true,
                defaultValue: existing?.title,
                help: "Ideally under 60 characters.",
              },
              {
                name: "description",
                label: "Meta description",
                type: "textarea",
                rows: 3,
                full: true,
                defaultValue: existing?.description,
                help: "Ideally under 160 characters.",
              },
              {
                name: "ogImageUrl",
                label: "Social share image",
                type: "image",
                full: true,
                defaultValue: existing?.ogImageUrl,
              },
              {
                name: "canonicalUrl",
                label: "Canonical URL",
                type: "url",
                full: true,
                defaultValue: existing?.canonicalUrl,
              },
              {
                name: "noIndex",
                label: "Exclude from search engines",
                type: "checkbox",
                defaultValue: existing?.noIndex ?? false,
              },
            ]}
          />
        </Card>
      )}

      <Card title="Existing overrides" description="A quick audit of records with custom metadata.">
        {overrides.length === 0 ? (
          <p className="text-sm text-ink/50">No overrides yet. Content uses its own titles and descriptions.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Record</th>
                  <th>Title</th>
                  <th>No-index</th>
                  <th>Updated</th>
                  <th className="text-right">Edit</th>
                </tr>
              </thead>
              <tbody>
                {overrides.map((row) => (
                  <tr key={row.id}>
                    <td className="font-mono text-[0.6rem] uppercase">{row.entityType}</td>
                    <td className="max-w-[16rem] truncate">{titleFor(row.entityType, row.entityId) ?? row.entityId}</td>
                    <td className="max-w-[16rem] truncate text-xs">{row.title ?? "—"}</td>
                    <td>{row.noIndex ? <StatusPill status="REJECTED" /> : "No"}</td>
                    <td className="font-mono text-[0.6rem]">{formatDateTime(row.updatedAt)}</td>
                    <td className="text-right">
                      <Link
                        href={`/admin/seo?type=${row.entityType}&id=${row.entityId}`}
                        className="btn btn-sm"
                      >
                        Edit
                      </Link>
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
