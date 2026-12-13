"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { initialPublicState } from "@/lib/form-state";
import { submitInquiry, submitContact } from "@/lib/actions/public";
import { SubmitButton } from "@/components/site/SubmitButton";
import { PARTNERSHIP_TYPE_LABELS } from "@/lib/constants";

type Option = { id: string; label: string };

function Feedback({ state }: { state: { status: string; message: string } }) {
  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-2 border-2 border-ink bg-acid/50 p-3 text-sm">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{state.message}</span>
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div role="alert" className="flex items-start gap-2 border-2 border-ink bg-ember/15 p-3 text-sm">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{state.message}</span>
      </div>
    );
  }
  return null;
}

export function InquiryForm({
  events,
  packages,
}: {
  events: Option[];
  packages: Option[];
}) {
  const [state, action] = useActionState(submitInquiry, initialPublicState);

  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="companyName" className="field-label">Company / organisation *</label>
          <input id="companyName" name="companyName" required maxLength={160} className="input" />
          {state.fieldErrors?.companyName && <p className="error-text">{state.fieldErrors.companyName}</p>}
        </div>
        <div>
          <label htmlFor="contactName" className="field-label">Contact person *</label>
          <input id="contactName" name="contactName" required maxLength={120} className="input" />
          {state.fieldErrors?.contactName && <p className="error-text">{state.fieldErrors.contactName}</p>}
        </div>
        <div>
          <label htmlFor="email" className="field-label">Business email *</label>
          <input id="email" name="email" type="email" required maxLength={200} className="input" />
          {state.fieldErrors?.email && <p className="error-text">{state.fieldErrors.email}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="field-label">Phone</label>
          <input id="phone" name="phone" type="tel" maxLength={25} className="input" />
          {state.fieldErrors?.phone && <p className="error-text">{state.fieldErrors.phone}</p>}
        </div>
        <div>
          <label htmlFor="website" className="field-label">Website</label>
          <input id="website" name="website" type="url" maxLength={300} className="input" placeholder="https://" />
          {state.fieldErrors?.website && <p className="error-text">{state.fieldErrors.website}</p>}
        </div>
        <div>
          <label htmlFor="partnershipType" className="field-label">Partnership type *</label>
          <select id="partnershipType" name="partnershipType" className="select" defaultValue="CORPORATE">
            {Object.entries(PARTNERSHIP_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="eventId" className="field-label">Interested event</label>
          <select id="eventId" name="eventId" className="select" defaultValue="">
            <option value="">General partnership</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>{event.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="packageId" className="field-label">Sponsorship package</label>
          <select id="packageId" name="packageId" className="select" defaultValue="">
            <option value="">Not sure yet</option>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>{pkg.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="budget" className="field-label">Indicative budget</label>
          <input id="budget" name="budget" maxLength={80} className="input" placeholder="Optional" />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="field-label">What would you like to build together? *</label>
        <textarea id="message" name="message" required minLength={20} maxLength={4000} className="textarea" />
        {state.fieldErrors?.message && <p className="error-text">{state.fieldErrors.message}</p>}
      </div>
      <SubmitButton className="btn-violet w-full" pendingLabel="Sending inquiry">
        Send partnership inquiry
      </SubmitButton>
      <p className="text-xs leading-relaxed text-ink/55">
        Inquiries are stored in a private CRM. No contact details are published or shared publicly.
      </p>
    </form>
  );
}

export function ContactForm() {
  const [state, action] = useActionState(submitContact, initialPublicState);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">Name *</label>
          <input id="name" name="name" required maxLength={120} className="input" />
          {state.fieldErrors?.name && <p className="error-text">{state.fieldErrors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="field-label">Email *</label>
          <input id="email" name="email" type="email" required maxLength={200} className="input" />
          {state.fieldErrors?.email && <p className="error-text">{state.fieldErrors.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="field-label">Subject *</label>
        <input id="subject" name="subject" required maxLength={160} className="input" />
        {state.fieldErrors?.subject && <p className="error-text">{state.fieldErrors.subject}</p>}
      </div>
      <div>
        <label htmlFor="message" className="field-label">Message *</label>
        <textarea id="message" name="message" required minLength={10} maxLength={4000} className="textarea" />
        {state.fieldErrors?.message && <p className="error-text">{state.fieldErrors.message}</p>}
      </div>
      <SubmitButton className="btn-primary w-full" pendingLabel="Sending message">
        Send message
      </SubmitButton>
    </form>
  );
}
