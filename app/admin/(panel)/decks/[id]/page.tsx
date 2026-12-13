import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteDeck, saveDeck, toggleDeckPublic } from "@/lib/actions/admin/partners";
import { PageHeader, StatusPill } from "@/components/admin/UI";
import { DeckForm } from "@/components/admin/DeckForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit sponsorship deck — AlGloryThM Admin" };

export default async function EditDeckPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("decks.manage");
  const { id } = await params;
  const [deck, events, decks] = await Promise.all([
    db.sponsorshipDeck.findUnique({ where: { id } }),
    db.event.findMany({ select: { id: true, title: true }, orderBy: { startsAt: "desc" } }),
    db.sponsorshipDeck.findMany({
      select: { id: true, title: true, version: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  if (!deck) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={deck.title}
        description={`Version ${deck.version} · ${deck.fileName} · ${Math.max(1, Math.round(deck.fileSize / 1024))} KB`}
        secondary={{ label: "Back to decks", href: "/admin/decks" }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={deck.isPublic ? "PUBLISHED" : "DRAFT"} />
        <a href={deck.fileUrl} target="_blank" rel="noreferrer" className="btn btn-sm">Open file ↗</a>
        <ToggleButton
          action={toggleDeckPublic}
          id={deck.id}
          label="Make public"
          activeLabel="Make private"
          active={deck.isPublic}
        />
        <DeleteButton action={deleteDeck} id={deck.id} />
        <Link href="/admin/decks" className="btn btn-sm btn-ghost">All decks</Link>
      </div>

      <div className="admin-card max-w-2xl p-5">
        <DeckForm
          action={saveDeck}
          events={events}
          decks={decks}
          initial={{
            id: deck.id,
            title: deck.title,
            description: deck.description,
            isPublic: deck.isPublic,
            eventId: deck.eventId,
            replacesId: deck.replacesId,
          }}
        />
      </div>
    </div>
  );
}
