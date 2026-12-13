import Link from "next/link";
import { FileText } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteMediaAsset, toggleMediaPrivacy, updateMediaAsset } from "@/lib/actions/admin/media";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Media library — AlGloryThM Admin" };

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  await requireAdmin("media.manage");
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const category = params.category;

  const [assets, categories] = await Promise.all([
    db.mediaAsset.findMany({
      where: {
        ...(query
          ? {
              OR: [
                { originalName: { contains: query, mode: "insensitive" as const } },
                { altText: { contains: query, mode: "insensitive" as const } },
              ],
            }
          : {}),
        ...(category ? { category } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.mediaAsset.findMany({ distinct: ["category"], select: { category: true }, orderBy: { category: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media library"
        description="Images and PDFs used across the website. Deleting a record keeps the stored file so published pages never break."
      />

      <Card title="Upload">
        <MediaUploader />
      </Card>

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/media">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} className="input max-w-[15rem]" />
          </div>
          <div>
            <label htmlFor="category" className="field-label">Category</label>
            <select id="category" name="category" defaultValue={category ?? ""} className="select max-w-[13rem]">
              <option value="">All</option>
              {categories.map((entry) => (
                <option key={entry.category} value={entry.category}>{entry.category}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/media" className="btn btn-sm btn-ghost">Reset</Link>
          <span className="ml-auto font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink/40">
            {assets.length} asset{assets.length === 1 ? "" : "s"}
          </span>
        </form>

        {assets.length === 0 ? (
          <EmptyTable message="No media yet. Upload the official logo, event photos or sponsorship decks to get started." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => {
              const isImage = asset.mimeType.startsWith("image/");
              return (
                <article key={asset.id} className="border-2 border-ink bg-paper">
                  <div className="flex h-40 items-center justify-center overflow-hidden border-b-2 border-ink bg-bone">
                    {isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={asset.url} alt={asset.altText ?? ""} className="h-full w-full object-cover" />
                    ) : (
                      <FileText className="h-10 w-10 text-ink/30" />
                    )}
                  </div>
                  <div className="space-y-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold" title={asset.originalName}>{asset.originalName}</p>
                        <p className="font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ink/40">
                          {asset.category} · {Math.max(1, Math.round(asset.size / 1024))} KB
                        </p>
                      </div>
                      <StatusPill status={asset.isPrivate ? "DRAFT" : "PUBLISHED"} />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <a href={asset.url} target="_blank" rel="noreferrer" className="btn btn-sm">Open ↗</a>
                      <ToggleButton
                        action={toggleMediaPrivacy}
                        id={asset.id}
                        label="Make private"
                        activeLabel="Make public"
                        active={asset.isPrivate}
                      />
                      <DeleteButton action={deleteMediaAsset} id={asset.id} compact />
                    </div>

                    <details>
                      <summary className="cursor-pointer font-mono text-[0.58rem] uppercase tracking-[0.1em] text-ink/50">
                        Alt text & category
                      </summary>
                      <div className="mt-2 border-t-2 border-ink/10 pt-2">
                        <EntityForm
                          action={updateMediaAsset}
                          submitLabel="Save"
                          compact
                          fields={[
                            { name: "id", type: "hidden", label: "id", defaultValue: asset.id },
                            { name: "altText", label: "Alt text", type: "text", full: true, defaultValue: asset.altText },
                            { name: "category", label: "Category", type: "text", defaultValue: asset.category },
                          ]}
                        />
                      </div>
                    </details>

                    <p className="font-mono text-[0.52rem] text-ink/35">{formatDateTime(asset.createdAt)}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>

      <p className="text-xs leading-relaxed text-ink/45">
        Private assets are not served to signed-out visitors. The official AlGloryThM logo lives at{" "}
        <code className="font-mono">/brand/alglorythm-logo.jpeg</code> and should never be recreated or recoloured.
      </p>
    </div>
  );
}
