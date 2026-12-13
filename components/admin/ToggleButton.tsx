"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import type { AdminState } from "@/lib/actions/admin/types";
import { cn } from "@/lib/utils";

export function ToggleButton({
  action,
  id,
  label,
  activeLabel,
  active = false,
  tone = "default",
}: {
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  id: string;
  label: string;
  activeLabel?: string;
  active?: boolean;
  tone?: "default" | "danger";
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });

  return (
    <form action={formAction} className="inline-flex flex-col items-start gap-1">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className={cn(
          "inline-flex items-center gap-1 border border-ink/30 px-2 py-1 font-mono text-[0.58rem] uppercase hover:border-ink",
          tone === "danger" ? "text-ink/60 hover:bg-ember/20" : "text-ink/60 hover:bg-acid/40",
          active && "border-ink bg-acid/40 text-ink",
        )}
      >
        {pending && <Loader2 className="h-3 w-3 animate-spin" />}
        {active && activeLabel ? activeLabel : label}
      </button>
      {state.message && !state.ok && (
        <span className="max-w-[180px] text-[0.6rem] text-red-700">{state.message}</span>
      )}
    </form>
  );
}
