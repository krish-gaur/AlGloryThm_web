"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { AdminState } from "@/lib/actions/admin/types";
import { cn } from "@/lib/utils";

export function PermissionForm({
  action,
  role,
  permissions,
  granted,
  disabled = false,
}: {
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  role: string;
  permissions: { key: string; label: string; group: string }[];
  granted: string[];
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });
  const grantedSet = new Set(granted);
  const groups = new Map<string, typeof permissions>();
  for (const permission of permissions) {
    const list = groups.get(permission.group) ?? [];
    list.push(permission);
    groups.set(permission.group, list);
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="role" value={role} />
      {state.message && (
        <div
          role={state.ok ? "status" : "alert"}
          className={cn(
            "flex items-start gap-2 border-2 border-ink p-2.5 text-xs",
            state.ok ? "bg-acid/40" : "bg-ember/15",
          )}
        >
          {state.ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
          <span>{state.message}</span>
        </div>
      )}
      <div className="space-y-4">
        {Array.from(groups.entries()).map(([group, rows]) => (
          <fieldset key={group}>
            <legend className="mono-label mb-1.5 text-[0.48rem] text-ink/40">{group}</legend>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {rows.map((permission) => (
                <label key={permission.key} className="flex items-start gap-2 text-[0.78rem]">
                  <input
                    type="checkbox"
                    name="permissions"
                    value={permission.key}
                    defaultChecked={disabled || grantedSet.has(permission.key)}
                    disabled={disabled}
                    className="checkbox mt-0.5"
                  />
                  <span>
                    {permission.label}
                    <span className="ml-1 font-mono text-[0.52rem] text-ink/35">{permission.key}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="border-t-2 border-ink/15 pt-3">
        <button type="submit" disabled={disabled || pending} className="btn btn-sm btn-primary">
          {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Save permissions
        </button>
        {disabled && <p className="mt-1.5 text-[0.62rem] text-ink/45">Super Admin always has every permission.</p>}
      </div>
    </form>
  );
}
