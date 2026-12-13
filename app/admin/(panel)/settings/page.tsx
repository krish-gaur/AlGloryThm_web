import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { savePage, saveSetting } from "@/lib/actions/admin/content";
import { PageHeader, Card } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings — AlGloryThM Admin" };

const GROUP_LABELS: Record<string, string> = {
  general: "General",
  contact: "Contact details",
  social: "Social profiles",
  seo: "SEO defaults",
};

const GROUP_ORDER = ["general", "contact", "social", "seo"];

export default async function AdminSettingsPage() {
  await requireAdmin("settings.manage");
  const [settings, pages] = await Promise.all([
    db.websiteSetting.findMany({ orderBy: [{ group: "asc" }, { key: "asc" }] }),
    db.page.findMany({ orderBy: { slug: "asc" } }),
  ]);

  const groups = new Map<string, typeof settings>();
  for (const setting of settings) {
    const list = groups.get(setting.group) ?? [];
    list.push(setting);
    groups.set(setting.group, list);
  }
  const orderedGroups = [
    ...GROUP_ORDER.filter((group) => groups.has(group)),
    ...Array.from(groups.keys()).filter((group) => !GROUP_ORDER.includes(group)),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website settings"
        description="Contact details, social profiles and default SEO. Empty values are honestly omitted from the public site rather than replaced with fake data."
      />

      {orderedGroups.map((group) => (
        <Card key={group} title={GROUP_LABELS[group] ?? group}>
          <div className="space-y-4">
            {(groups.get(group) ?? []).map((setting) => (
              <div key={setting.key} className="border-b border-ink/10 pb-4 last:border-0 last:pb-0">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink/50">{setting.key}</p>
                  <p className="font-mono text-[0.55rem] text-ink/35">Updated {formatDateTime(setting.updatedAt)}</p>
                </div>
                <EntityForm
                  action={saveSetting}
                  submitLabel="Save"
                  compact
                  fields={[
                    { name: "key", type: "hidden", label: "key", defaultValue: setting.key },
                    { name: "group", type: "hidden", label: "group", defaultValue: setting.group },
                    { name: "type", type: "hidden", label: "type", defaultValue: setting.type },
                    {
                      name: "value",
                      label: setting.type === "url" ? "URL" : "Value",
                      type:
                        setting.type === "textarea"
                          ? "textarea"
                          : setting.type === "url"
                            ? "url"
                            : setting.type === "email"
                              ? "email"
                              : "text",
                      rows: 3,
                      full: true,
                      defaultValue: setting.value,
                    },
                  ]}
                />
              </div>
            ))}
          </div>
        </Card>
      ))}

      <Card title="Legal pages" description="Privacy and terms text is seeded with an explicit placeholder. Replace it with reviewed copy before launch.">
        <div className="space-y-6">
          {pages.map((page) => (
            <div key={page.id} className="border-b border-ink/10 pb-6 last:border-0 last:pb-0">
              <p className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink/50">
                /{page.slug} · updated {formatDateTime(page.updatedAt)}
              </p>
              <EntityForm
                action={savePage}
                submitLabel="Save page"
                compact
                fields={[
                  { name: "id", type: "hidden", label: "id", defaultValue: page.id },
                  { name: "title", label: "Title", type: "text", required: true, full: true, defaultValue: page.title },
                  {
                    name: "body",
                    label: "Body",
                    type: "textarea",
                    rows: 12,
                    required: true,
                    full: true,
                    defaultValue: page.body,
                    help: "Plain text. Blank lines separate paragraphs.",
                  },
                  {
                    name: "status",
                    label: "Status",
                    type: "select",
                    required: true,
                    options: [
                      { value: "PUBLISHED", label: "Published" },
                      { value: "DRAFT", label: "Draft" },
                      { value: "ARCHIVED", label: "Archived" },
                    ],
                    defaultValue: page.status,
                  },
                ]}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Environment" description="Configuration is read from environment variables; it is not editable in the CMS.">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="mono-label text-[0.5rem] text-ink/45">Storage driver</dt>
            <dd className="font-mono text-xs">{process.env.STORAGE_DRIVER === "s3" ? "S3-compatible" : "Local disk"}</dd>
          </div>
          <div>
            <dt className="mono-label text-[0.5rem] text-ink/45">Email delivery</dt>
            <dd className="font-mono text-xs">{process.env.RESEND_API_KEY ? "Resend configured" : "Not configured"}</dd>
          </div>
          <div>
            <dt className="mono-label text-[0.5rem] text-ink/45">Google sign-in</dt>
            <dd className="font-mono text-xs">{process.env.GOOGLE_CLIENT_ID ? "Configured" : "Disabled"}</dd>
          </div>
          <div>
            <dt className="mono-label text-[0.5rem] text-ink/45">Site URL</dt>
            <dd className="truncate font-mono text-xs">{process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || "http://localhost:3000"}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
