import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteContactMessage, markContactMessageRead } from "@/lib/actions/admin/leads";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contact messages — AlGloryThM Admin" };

export default async function AdminContactPage() {
  await requireAdmin("contact.manage");
  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  const unread = messages.filter((message) => !message.isRead).length;

  return (
    <div>
      <PageHeader
        title="Contact messages"
        description={`${messages.length} message${messages.length === 1 ? "" : "s"} · ${unread} unread. Replies happen from your own email client.`}
        secondary={{ label: "Contact page", href: "/contact" }}
      />

      {messages.length === 0 ? (
        <Card>
          <EmptyTable message="No contact messages yet. Submissions appear here as soon as the public form is used." />
        </Card>
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <article key={message.id} className={message.isRead ? "admin-card p-4" : "admin-card border-l-8 border-l-violet p-4"}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{message.subject}</p>
                  <p className="mt-0.5 text-xs text-ink/55">
                    {message.name} · <a href={`mailto:${message.email}`} className="underline">{message.email}</a>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={message.isRead ? "ARCHIVED" : "NEW"} />
                  <span className="font-mono text-[0.58rem] text-ink/40">{formatDateTime(message.createdAt)}</span>
                  <ToggleButton
                    action={markContactMessageRead}
                    id={message.id}
                    label="Mark read"
                    activeLabel="Mark unread"
                    active={message.isRead}
                  />
                  <DeleteButton action={deleteContactMessage} id={message.id} compact />
                </div>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink/50">
                  Read message
                </summary>
                <p className="mt-2 whitespace-pre-wrap border-t-2 border-ink/10 pt-3 text-sm leading-relaxed">
                  {message.message}
                </p>
              </details>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
