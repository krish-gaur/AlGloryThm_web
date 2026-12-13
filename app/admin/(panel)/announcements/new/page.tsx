import { requireAdmin } from "@/lib/auth/session";
import { saveAnnouncement } from "@/lib/actions/admin/announcements";
import { PageHeader } from "@/components/admin/UI";
import { EntityForm } from "@/components/admin/EntityForm";
import { announcementFields } from "@/lib/admin/fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "New announcement — AlGloryThM Admin" };

export default async function NewAnnouncementPage() {
  await requireAdmin("announcements.manage");

  return (
    <div>
      <PageHeader
        title="New announcement"
        description="Write in plain language. Headings and paragraphs are rendered from the body text."
        secondary={{ label: "Back to announcements", href: "/admin/announcements" }}
      />
      <div className="admin-card max-w-3xl p-5">
        <EntityForm
          action={saveAnnouncement}
          cancelHref="/admin/announcements"
          submitLabel="Save announcement"
          fields={announcementFields()}
        />
      </div>
    </div>
  );
}
