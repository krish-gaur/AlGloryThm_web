"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { AdminState } from "@/lib/actions/admin/types";
import { MediaField } from "@/components/admin/MediaField";
import { SubmitButton } from "@/components/site/SubmitButton";
import { cn } from "@/lib/utils";

export type AdminField = {
  name: string;
  label: string;
  type:
    | "text"
    | "email"
    | "url"
    | "textarea"
    | "number"
    | "checkbox"
    | "select"
    | "date"
    | "datetime"
    | "image"
    | "pdf"
    | "password"
    | "hidden";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  full?: boolean;
  defaultValue?: string | number | boolean | null;
  rows?: number;
  step?: string;
  min?: number;
  max?: number;
};

export function EntityForm({
  fields,
  action,
  submitLabel = "Save",
  cancelHref,
  children,
  compact = false,
  initial,
}: {
  fields: AdminField[];
  action: (state: AdminState, formData: FormData) => Promise<AdminState>;
  submitLabel?: string;
  cancelHref?: string;
  children?: React.ReactNode;
  compact?: boolean;
  initial?: AdminState;
}) {
  const [state, formAction] = useActionState(
    action,
    initial ?? { ok: false, message: "" },
  );

  return (
    <form action={formAction} className="space-y-5">
      {state.message && (
        <div
          role={state.ok ? "status" : "alert"}
          className={cn(
            "flex items-start gap-2 border-2 border-ink p-3 text-sm",
            state.ok ? "bg-acid/40" : "bg-ember/15",
          )}
        >
          {state.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{state.message}</span>
        </div>
      )}

      <div className={cn("grid gap-4", compact ? "" : "sm:grid-cols-2")}>
        {fields.map((field) => {
          if (field.type === "hidden") {
            return <input key={field.name} type="hidden" name={field.name} defaultValue={String(field.defaultValue ?? "")} />;
          }

          if (field.type === "image" || field.type === "pdf") {
            return (
              <div key={field.name} className={cn(field.full && "sm:col-span-2")}>
                <MediaField
                  name={field.name}
                  label={`${field.label}${field.required ? " *" : ""}`}
                  defaultValue={String(field.defaultValue ?? "")}
                  accept={field.type}
                  hint={field.help}
                />
              </div>
            );
          }

          if (field.type === "checkbox") {
            return (
              <div key={field.name} className={cn("flex items-center gap-2 pt-5", field.full && "sm:col-span-2")}>
                <input
                  id={field.name}
                  type="checkbox"
                  name={field.name}
                  defaultChecked={Boolean(field.defaultValue)}
                  className="checkbox"
                />
                <label htmlFor={field.name} className="text-sm font-medium">
                  {field.label}
                </label>
                {field.help && <span className="text-[0.65rem] text-ink/45">{field.help}</span>}
              </div>
            );
          }

          return (
            <div key={field.name} className={cn(field.full && "sm:col-span-2")}>
              <label htmlFor={field.name} className="field-label">
                {field.label} {field.required && "*"}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  id={field.name}
                  name={field.name}
                  rows={field.rows ?? 5}
                  required={field.required}
                  placeholder={field.placeholder}
                  defaultValue={String(field.defaultValue ?? "")}
                  className="textarea"
                />
              ) : field.type === "select" ? (
                <select
                  id={field.name}
                  name={field.name}
                  defaultValue={String(field.defaultValue ?? "")}
                  required={field.required}
                  className="select"
                >
                  {!field.required && <option value="">—</option>}
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  required={field.required}
                  placeholder={field.placeholder}
                  defaultValue={String(field.defaultValue ?? "")}
                  className="input"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  autoComplete={field.type === "password" ? "new-password" : undefined}
                />
              )}
              {field.help && <p className="mt-1 text-[0.68rem] text-ink/50">{field.help}</p>}
              {state.fieldErrors?.[field.name] && <p className="error-text">{state.fieldErrors[field.name]}</p>}
            </div>
          );
        })}
      </div>

      {state.fieldErrors?.form && <p className="error-text">{state.fieldErrors.form}</p>}
      {children}

      <div className="flex flex-wrap items-center gap-2 border-t-2 border-ink/15 pt-4">
        <SubmitButton className="btn-primary">{submitLabel}</SubmitButton>
        {cancelHref && (
          <Link href={cancelHref} className="btn">
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
