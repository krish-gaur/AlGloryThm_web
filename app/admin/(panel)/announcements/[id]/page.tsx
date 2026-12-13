import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import {
  deleteAnnouncement,
  saveAnnouncement,
  setAnnouncementStatus,
  toggleAnnouncementFeatured,
} from "@/lib/actions/admin/announcements";
import { PageHeader, StatusPill } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { announcementFields, PUBLISH_STATUS_OPTIONS, withDefaults } from "@/lib/admin/fields";
import { formatDateTimeInput } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit announcement — AlGloryThM Admin" };

export default async function EditAnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("announcements.manage");
  const { id } = await params;
  const announcement = await db.announcement.findUnique({ where: { id } });
  if (!announcement) notFound();

  return (
    <div>
      <PageHeader
        title="Edit announcement"
        description={`Slug: /${announcement.slug}`}
        secondary={{ label: "Back to announcements", href: "/admin/announcements" }}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StatusPill status={announcement.status} />
        {announcement.isFeatured && <StatusPill status="FEATURED" />}
        <QuickStatus
          action={setAnnouncementStatus}
          id={announcement.id}
          current={announcement.status}
          options={PUBLISH_STATUS_OPTIONS}
        />
        <ToggleButton
          action={toggleAnnouncementFeatured}
          id={announcement.id}
          label="Feature"
          activeLabel="Unfeature"
          active={announcement.isFeatured}
        />
        {announcement.status === "PUBLISHED" && (
          <Link href={`/announcements/${announcement.slug}`} className="btn btn-sm" target="_blank">
            View public page ↗
          </Link>
        )}
        <DeleteButton action={deleteAnnouncement} id={announcement.id} confirmText="Permanently delete this announcement?" />
      </div>

      <div className="admin-card max-w-3xl p-5">
        <EntityForm
          action={saveAnnouncement}
          cancelHref="/admin/announcements"
          submitLabel="Save announcement"
          fields={[
            { name: "id", type: "hidden", label: "id", defaultValue: announcement.id },
            ...withDefaults(announcementFields(), {
              title: announcement.title,
              slug: announcement.slug,
              description: announcement.description,
              coverImageUrl: announcement.coverImageUrl,
              category: announcement.category,
              publishedAt: formatDateTimeInput(announcement.publishedAt),
              status: announcement.status,
              isFeatured: announcement.isFeatured,
              externalUrl: announcement.externalUrl,
            }),
          ]}
        />
      </div>
    </div>
  );
}
