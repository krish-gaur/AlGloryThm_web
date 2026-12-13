"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import type { AdminState } from "@/lib/actions/admin/types";
import { cn } from "@/lib/utils";

export function QuickStatus({
  action,
  id,
  current,
  options,
  submitLabel = "Set",
}: {
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  id: string;
  current: string;
  options: { value: string; label: string }[];
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });

  return (
    <form action={formAction} className="inline-flex flex-wrap items-center gap-1.5">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`status-${id}`}>
        Change status
      </label>
      <select
        id={`status-${id}`}
        name="status"
        defaultValue={current}
        className="select max-w-[9.5rem] !py-1 !text-[0.7rem]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit" disabled={pending} className="btn btn-sm !px-2 !py-1">
        {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : submitLabel}
      </button>
      {state.message && (
        <span
          title={state.message}
          className={cn("inline-block h-2 w-2 rounded-full", state.ok ? "bg-green-700" : "bg-red-700")}
          aria-label={state.message}
        />
      )}
    </form>
  );
}
