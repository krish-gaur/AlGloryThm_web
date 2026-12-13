"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { initialPublicState } from "@/lib/form-state";
import { submitRegistration } from "@/lib/actions/public";
import { SubmitButton } from "@/components/site/SubmitButton";

type Field = {
  id: string;
  key: string;
  label: string;
  type: string;
  placeholder: string | null;
  helpText: string | null;
  options: unknown;
  required: boolean;
};

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="error-text">{message}</p>;
}

export function RegisterForm({
  eventSlug,
  fields,
  disabled,
  disabledReason,
}: {
  eventSlug: string;
  fields: Field[];
  disabled: boolean;
  disabledReason: string;
}) {
  const [state, action] = useActionState(submitRegistration, initialPublicState);

  if (disabled) {
    return (
      <div className="border-2 border-ink bg-bone/60 p-6">
        <p className="mono-label text-violet">Registration unavailable</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{disabledReason}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="eventSlug" value={eventSlug} />

      {state.status === "error" && (
        <div role="alert" className="flex items-start gap-2 border-2 border-ink bg-ember/15 p-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="field-label">
            Full name *
          </label>
          <input id="fullName" name="fullName" required maxLength={120} className="input" autoComplete="name" />
          <ErrorText message={state.fieldErrors?.fullName} />
        </div>
        <div>
          <label htmlFor="email" className="field-label">
            Email *
          </label>
          <input id="email" name="email" type="email" required maxLength={200} className="input" autoComplete="email" />
          <ErrorText message={state.fieldErrors?.email} />
        </div>
        <div>
          <label htmlFor="phone" className="field-label">
            Phone
          </label>
          <input id="phone" name="phone" type="tel" maxLength={25} className="input" autoComplete="tel" />
          <ErrorText message={state.fieldErrors?.phone} />
        </div>
        <div>
          <label htmlFor="organization" className="field-label">
            College / organisation
          </label>
          <input id="organization" name="organization" maxLength={160} className="input" />
          <ErrorText message={state.fieldErrors?.organization} />
        </div>
        <div>
          <label htmlFor="designation" className="field-label">
            Designation
          </label>
          <input id="designation" name="designation" maxLength={160} className="input" />
          <ErrorText message={state.fieldErrors?.designation} />
        </div>
        <div>
          <label htmlFor="linkedinUrl" className="field-label">
            LinkedIn
          </label>
          <input id="linkedinUrl" name="linkedinUrl" type="url" maxLength={300} className="input" placeholder="https://" />
          <ErrorText message={state.fieldErrors?.linkedinUrl} />
        </div>
      </div>

      {fields.length > 0 && (
        <div className="space-y-4 border-t-2 border-ink/15 pt-4">
          {fields.map((field) => {
            const options = Array.isArray(field.options) ? (field.options as string[]) : [];
            const id = `field_${field.key}`;
            return (
              <div key={field.id}>
                <label htmlFor={id} className="field-label">
                  {field.label} {field.required && "*"}
                </label>
                {field.type === "TEXTAREA" ? (
                  <textarea
                    id={id}
                    name={id}
                    required={field.required}
                    placeholder={field.placeholder ?? undefined}
                    className="textarea"
                  />
                ) : field.type === "SELECT" ? (
                  <select id={id} name={id} required={field.required} className="select" defaultValue="">
                    <option value="" disabled>
                      Select an option
                    </option>
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : field.type === "CHECKBOX" ? (
                  <label className="flex items-center gap-2 text-sm">
                    <input id={id} name={id} type="checkbox" className="checkbox" />
                    <span>{field.placeholder || field.label}</span>
                  </label>
                ) : (
                  <input
                    id={id}
                    name={id}
                    type={field.type === "EMAIL" ? "email" : field.type === "URL" ? "url" : field.type === "PHONE" ? "tel" : "text"}
                    required={field.required}
                    placeholder={field.placeholder ?? undefined}
                    className="input"
                  />
                )}
                {field.helpText && <p className="mt-1 text-xs text-ink/55">{field.helpText}</p>}
                <ErrorText message={state.fieldErrors?.[id]} />
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs leading-relaxed text-ink/55">
        By registering you agree to the event terms and consent to the organisers using these details to manage your
        participation. Participant records are never published.
      </p>

      <SubmitButton className="btn-primary w-full">Submit registration</SubmitButton>

      {state.status === "success" && (
        <div className="flex items-start gap-2 border-2 border-ink bg-acid/40 p-3 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}
    </form>
  );
}
