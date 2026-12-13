import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveHomepageSection } from "@/lib/actions/admin/content";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homepage — AlGloryThM Admin" };

export default async function AdminHomepagePage() {
  await requireAdmin("homepage.manage");
  const sections = await db.homepageSection.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <PageHeader
        title="Homepage"
        description="Each block on the homepage is a managed section. Disabled sections disappear from the public site without deleting their content."
        secondary={{ label: "View homepage", href: "/" }}
      />

      <div className="space-y-3">
        {sections.map((section) => (
          <details key={section.id} className="admin-card group">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="mono-label text-[0.5rem] text-ink/40">Section · {section.key}</p>
                <p className="mt-0.5 font-semibold">{section.heading}</p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.1em]">
                <span className={section.isEnabled ? "text-green-700" : "text-ink/40"}>
                  {section.isEnabled ? "Live" : "Disabled"}
                </span>
                <span className="text-ink/35">Updated {formatDateTime(section.updatedAt)}</span>
                <span className="btn btn-sm group-open:hidden">Edit</span>
              </div>
            </summary>
            <div className="border-t-2 border-ink/15 p-4">
              <EntityForm
                action={saveHomepageSection}
                cancelHref="/admin/homepage"
                submitLabel="Save section"
                fields={[
                  { name: "id", type: "hidden", label: "id", defaultValue: section.id },
                  {
                    name: "eyebrow",
                    label: "Eyebrow",
                    type: "text",
                    defaultValue: section.eyebrow,
                    help: "Small label above the heading.",
                  },
                  { name: "order", label: "Order", type: "number", min: 0, max: 99, defaultValue: section.order },
                  {
                    name: "heading",
                    label: "Heading",
                    type: "textarea",
                    rows: 3,
                    required: true,
                    full: true,
                    defaultValue: section.heading,
                    help: "Line breaks are preserved on the public site.",
                  },
                  { name: "body", label: "Body copy", type: "textarea", rows: 5, full: true, defaultValue: section.body },
                  { name: "imageUrl", label: "Image", type: "image", full: true, defaultValue: section.imageUrl },
                  { name: "ctaLabel", label: "Primary button label", type: "text", defaultValue: section.ctaLabel },
                  { name: "ctaHref", label: "Primary button link", type: "text", defaultValue: section.ctaHref },
                  {
                    name: "secondaryCtaLabel",
                    label: "Secondary button label",
                    type: "text",
                    defaultValue: section.secondaryCtaLabel,
                  },
                  {
                    name: "secondaryCtaHref",
                    label: "Secondary button link",
                    type: "text",
                    defaultValue: section.secondaryCtaHref,
                  },
                  { name: "isEnabled", label: "Show this section", type: "checkbox", defaultValue: section.isEnabled },
                ]}
              />
            </div>
          </details>
        ))}
      </div>

      <p className="mt-6 max-w-2xl text-xs leading-relaxed text-ink/45">
        Sections are created by the seed because the homepage layout expects specific blocks (hero, events, ecosystem,
        partners). Editing copy, imagery, links and visibility is fully supported here.
      </p>
    </div>
  );
}
