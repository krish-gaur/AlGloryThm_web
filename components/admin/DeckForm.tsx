"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, FileUp } from "lucide-react";
import type { AdminState } from "@/lib/actions/admin/types";
import { SubmitButton } from "@/components/site/SubmitButton";
import { cn } from "@/lib/utils";

export function DeckForm({
  action,
  events,
  decks,
  initial,
}: {
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  events: { id: string; title: string }[];
  decks: { id: string; title: string; version: number }[];
  initial?: {
    id?: string;
    title?: string;
    description?: string | null;
    isPublic?: boolean;
    eventId?: string | null;
    replacesId?: string | null;
  };
}) {
  const [state, formAction] = useActionState(action, { ok: false, message: "" });
  const editing = Boolean(initial?.id);

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-4">
      {state.message && (
        <div
          role={state.ok ? "status" : "alert"}
          className={cn(
            "flex items-start gap-2 border-2 border-ink p-3 text-sm",
            state.ok ? "bg-acid/40" : "bg-ember/15",
          )}
        >
          {state.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{state.message}</span>
        </div>
      )}

      {initial?.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="deck-title" className="field-label">
            Title *
          </label>
          <input
            id="deck-title"
            name="title"
            required
            defaultValue={initial?.title ?? ""}
            className="input"
            placeholder="AlGloryThM sponsorship deck"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="deck-description" className="field-label">
            Description
          </label>
          <textarea
            id="deck-description"
            name="description"
            rows={3}
            defaultValue={initial?.description ?? ""}
            className="textarea"
          />
        </div>

        <div>
          <label htmlFor="deck-event" className="field-label">
            Attach to event
          </label>
          <select id="deck-event" name="eventId" defaultValue={initial?.eventId ?? ""} className="select">
            <option value="">General deck (no event)</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="deck-replaces" className="field-label">
            Replaces previous deck
          </label>
          <select id="deck-replaces" name="replacesId" defaultValue={initial?.replacesId ?? ""} className="select">
            <option value="">Not a replacement</option>
            {decks
              .filter((deck) => deck.id !== initial?.id)
              .map((deck) => (
                <option key={deck.id} value={deck.id}>
                  {deck.title} (v{deck.version})
                </option>
              ))}
          </select>
          <p className="mt-1 text-[0.68rem] text-ink/50">Version numbers increment automatically.</p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="deck-file" className="field-label">
            PDF file {editing ? "" : "*"}
          </label>
          <div className="flex flex-col gap-2 border-2 border-dashed border-ink/30 bg-paper p-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              id="deck-file"
              name="file"
              type="file"
              accept="application/pdf"
              required={!editing}
              className="block w-full text-sm file:mr-3 file:border-2 file:border-ink file:bg-acid file:px-3 file:py-1.5 file:font-mono file:text-[0.65rem] file:uppercase"
            />
            <span className="flex items-center gap-1 text-[0.65rem] text-ink/45">
              <FileUp className="h-3.5 w-3.5" /> PDF up to 20 MB
            </span>
          </div>
          {editing && (
            <p className="mt-1 text-[0.68rem] text-ink/50">
              Leave empty to keep the current file and only update details.
            </p>
          )}
          {state.fieldErrors?.file && <p className="error-text">{state.fieldErrors.file}</p>}
        </div>

        <label className="flex items-center gap-2 pt-2 sm:col-span-2">
          <input type="checkbox" name="isPublic" defaultChecked={initial?.isPublic ?? false} className="checkbox" />
          <span className="text-sm">Publicly downloadable from the website</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t-2 border-ink/15 pt-4">
        <SubmitButton className="btn-primary">{editing ? "Save deck" : "Upload deck"}</SubmitButton>
        {editing && (
          <Link href="/admin/decks" className="btn">
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
