import Link from "next/link";
import { FileText } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteDeck, saveDeck, toggleDeckPublic } from "@/lib/actions/admin/partners";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { DeckForm } from "@/components/admin/DeckForm";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sponsorship decks — AlGloryThM Admin" };

export default async function AdminDecksPage() {
  await requireAdmin("decks.manage");
  const [decks, events] = await Promise.all([
    db.sponsorshipDeck.findMany({ include: { event: { select: { title: true } } }, orderBy: { createdAt: "desc" } }),
    db.event.findMany({ select: { id: true, title: true }, orderBy: { startsAt: "desc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sponsorship decks"
        description="PDF decks available to partners. Public decks appear on the Partner With Us page and relevant event pages."
        secondary={{ label: "View Partner With Us", href: "/partner-with-us" }}
      />

      <Card title="Decks" description="Only public decks are linked from the website.">
        {decks.length === 0 ? (
          <EmptyTable message="No decks uploaded yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Deck</th>
                  <th>Event</th>
                  <th>Version</th>
                  <th>Size</th>
                  <th>Visibility</th>
                  <th>Uploaded</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {decks.map((deck) => (
                  <tr key={deck.id}>
                    <td>
                      <div className="flex items-start gap-2">
                        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink/45" />
                        <div>
                          <p className="font-semibold">{deck.title}</p>
                          <p className="max-w-[16rem] truncate text-[0.66rem] text-ink/45">{deck.fileName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs">{deck.event?.title ?? "General"}</td>
                    <td className="font-mono text-xs">v{deck.version}</td>
                    <td className="font-mono text-xs">{Math.max(1, Math.round(deck.fileSize / 1024))} KB</td>
                    <td><StatusPill status={deck.isPublic ? "PUBLISHED" : "DRAFT"} /></td>
                    <td className="font-mono text-[0.6rem]">{formatDateTime(deck.createdAt)}</td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <a href={deck.fileUrl} target="_blank" rel="noreferrer" className="btn btn-sm">File ↗</a>
                        <ToggleButton
                          action={toggleDeckPublic}
                          id={deck.id}
                          label="Make public"
                          activeLabel="Make private"
                          active={deck.isPublic}
                        />
                        <Link href={`/admin/decks/${deck.id}`} className="btn btn-sm">Edit</Link>
                        <DeleteButton action={deleteDeck} id={deck.id} compact />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title="Upload a deck" description="Replacing a deck keeps the old version available in the media library.">
        <DeckForm
          action={saveDeck}
          events={events}
          decks={decks.map((deck) => ({ id: deck.id, title: deck.title, version: deck.version }))}
        />
      </Card>
    </div>
  );
}
