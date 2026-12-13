"use client";

import { useActionState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import type { AdminState } from "@/lib/actions/admin/types";

export function DeleteButton({
  action,
  id,
  label = "Delete",
  confirmText = "This action cannot be undone. Continue?",
  compact = false,
}: {
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  id: string;
  label?: string;
  confirmText?: string;
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
      className="inline-flex flex-col items-end gap-1"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className={
          compact
            ? "inline-flex items-center gap-1 border border-ink/30 px-2 py-1 font-mono text-[0.58rem] uppercase text-ink/60 hover:border-ink hover:bg-ember/20 hover:text-ink"
            : "btn btn-sm border-ink bg-paper text-ink hover:bg-ember/25"
        }
      >
        {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
        {label}
      </button>
      {state.message && !state.ok && <span className="max-w-[220px] text-right text-[0.6rem] text-red-700">{state.message}</span>}
    </form>
  );
}
