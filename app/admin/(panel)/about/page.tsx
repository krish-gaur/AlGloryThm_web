import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { savePageSection } from "@/lib/actions/admin/content";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "About page — AlGloryThM Admin" };

const TABS = [
  { key: "about", label: "About", href: "/about" },
  { key: "partner-with-us", label: "Partner With Us", href: "/partner-with-us" },
] as const;

export default async function AdminAboutPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin("about.manage");
  const params = await searchParams;
  const activeKey = params.page === "partner-with-us" ? "partner-with-us" : "about";
  const sections = await db.pageSection.findMany({
    where: { pageKey: activeKey },
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="Page content"
        description="Long-form editorial sections for the About page and the Partner With Us pitch. Change copy, imagery, order and visibility."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/about?page=${tab.key}`}
            className={cn("btn btn-sm", activeKey === tab.key && "btn-primary")}
          >
            {tab.label}
          </Link>
        ))}
        <Link href={TABS.find((tab) => tab.key === activeKey)?.href ?? "/about"} className="btn btn-sm btn-ghost">
          View public page ↗
        </Link>
      </div>

      <div className="space-y-3">
        {sections.map((section) => (
          <details key={section.id} className="admin-card group">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="mono-label text-[0.5rem] text-ink/40">{activeKey} · {section.sectionKey}</p>
                <p className="mt-0.5 font-semibold">{section.heading}</p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.1em]">
                <span className={section.isEnabled ? "text-green-700" : "text-ink/40"}>
                  {section.isEnabled ? "Live" : "Disabled"}
                </span>
                <span className="btn btn-sm group-open:hidden">Edit</span>
              </div>
            </summary>
            <div className="border-t-2 border-ink/15 p-4">
              <EntityForm
                action={savePageSection}
                cancelHref={`/admin/about?page=${activeKey}`}
                submitLabel="Save section"
                fields={[
                  { name: "id", type: "hidden", label: "id", defaultValue: section.id },
                  { name: "pageKey", type: "hidden", label: "pageKey", defaultValue: section.pageKey },
                  {
                    name: "eyebrow",
                    label: "Eyebrow",
                    type: "text",
                    defaultValue: section.eyebrow,
                  },
                  { name: "order", label: "Order", type: "number", min: 0, max: 99, defaultValue: section.order },
                  {
                    name: "heading",
                    label: "Heading",
                    type: "text",
                    required: true,
                    full: true,
                    defaultValue: section.heading,
                  },
                  {
                    name: "body",
                    label: "Body copy",
                    type: "textarea",
                    rows: 10,
                    full: true,
                    defaultValue: section.body,
                    help:
                      activeKey === "partner-with-us"
                        ? "Long editorial copy is supported. Paragraphs are separated by blank lines."
                        : "Paragraphs are separated by blank lines.",
                  },
                  { name: "imageUrl", label: "Image", type: "image", full: true, defaultValue: section.imageUrl },
                  { name: "isEnabled", label: "Show this section", type: "checkbox", defaultValue: section.isEnabled },
                ]}
              />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
