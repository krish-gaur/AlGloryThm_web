import Link from "next/link";
import { db } from "@/lib/db";
import { AnnouncementCategory } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/session";
import {
  deleteAnnouncement,
  setAnnouncementStatus,
  toggleAnnouncementFeatured,
} from "@/lib/actions/admin/announcements";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { PUBLISH_STATUS_OPTIONS } from "@/lib/admin/fields";
import { ANNOUNCEMENT_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Announcements — AlGloryThM Admin" };

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string; q?: string }>;
}) {
  await requireAdmin("announcements.manage");
  const params = await searchParams;
  const status = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(params.status ?? "") ? params.status : undefined;
  const category = params.category;
  const query = (params.q ?? "").trim();

  const announcements = await db.announcement.findMany({
    where: {
      ...(status ? { status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" } : {}),
      ...(category ? { category: category as AnnouncementCategory } : {}),
      ...(query ? { title: { contains: query } } : {}),
    },
    include: { author: { select: { name: true } } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="Announcements"
        description="News, opportunities and updates. Draft freely; nothing appears publicly until published."
        action={{ label: "New announcement", href: "/admin/announcements/new" }}
        secondary={{ label: "View public page", href: "/announcements" }}
      />

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/announcements">
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" name="q" type="search" defaultValue={query} className="input max-w-[14rem]" />
          </div>
          <div>
            <label htmlFor="status" className="field-label">Status</label>
            <select id="status" name="status" defaultValue={status ?? ""} className="select max-w-[10rem]">
              <option value="">All</option>
              {PUBLISH_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="category" className="field-label">Category</label>
            <select id="category" name="category" defaultValue={category ?? ""} className="select max-w-[13rem]">
              <option value="">All</option>
              {Object.entries(ANNOUNCEMENT_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-sm">Filter</button>
          <Link href="/admin/announcements" className="btn btn-sm btn-ghost">Reset</Link>
        </form>

        {announcements.length === 0 ? (
          <EmptyTable
            message="No announcements match these filters."
            action={{ label: "Write an announcement", href: "/admin/announcements/new" }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Announcement</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th>Status</th>
                  <th>Status change</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {announcements.map((announcement) => (
                  <tr key={announcement.id}>
                    <td>
                      <Link href={`/admin/announcements/${announcement.id}`} className="font-semibold hover:underline">
                        {announcement.title}
                      </Link>
                      <p className="mt-0.5 font-mono text-[0.56rem] text-ink/40">
                        /{announcement.slug} · /*{announcement.author?.name ?? "Unknown author" }*/{"—"}
                      </p>
                    </td>
                    <td className="text-xs">{ANNOUNCEMENT_CATEGORY_LABELS[announcement.category]}</td>
                    <td className="font-mono text-[0.62rem]">{formatDate(announcement.publishedAt)}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <StatusPill status={announcement.status} />
                        {announcement.isFeatured && <StatusPill status="FEATURED" />}
                      </div>
                    </td>
                    <td>
                      <QuickStatus
                        action={setAnnouncementStatus}
                        id={announcement.id}
                        current={announcement.status}
                        options={PUBLISH_STATUS_OPTIONS}
                      />
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <ToggleButton
                          action={toggleAnnouncementFeatured}
                          id={announcement.id}
                          label="Feature"
                          activeLabel="Unfeature"
                          active={announcement.isFeatured}
                        />
                        <Link href={`/admin/announcements/${announcement.id}`} className="btn btn-sm">Edit</Link>
                        <DeleteButton action={deleteAnnouncement} id={announcement.id} compact />
                      </div>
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
