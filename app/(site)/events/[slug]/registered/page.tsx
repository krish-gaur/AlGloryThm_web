import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock3 } from "lucide-react";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Registration received",
  robots: { index: false, follow: false },
};

export default async function RegisteredPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const { slug } = await params;
  const { code } = await searchParams;
  if (!code) notFound();

  const registration = await db.eventRegistration.findFirst({
    where: { registrationCode: code, event: { slug } },
    include: { event: true },
  });
  if (!registration) notFound();

  const maskEmail = (email: string) => {
    const [local, domain] = email.split("@");
    if (!local || !domain) return "•••";
    return `${local.slice(0, 2)}${"•".repeat(Math.max(2, local.length - 2))}@${domain}`;
  };

  return (
    <section className="relative overflow-hidden">
      <div className="grid-lines absolute inset-0" aria-hidden="true" />
      <div className="container-x relative flex min-h-[70vh] items-center py-16">
        <div className="mx-auto w-full max-w-2xl">
          <div className="border-2 border-ink bg-paper shadow-[8px_8px_0_0_#171021]">
            <div className="flex items-center gap-3 border-b-2 border-ink bg-acid px-6 py-4">
              <CheckCircle2 className="h-5 w-5" />
              <p className="mono-label">Registration received</p>
            </div>
            <div className="p-6 md:p-9">
              <p className="mono-label text-violet">Confirmation ID</p>
              <p className="mt-1 font-mono text-2xl tracking-wide">{registration.registrationCode}</p>

              <h1 className="display mt-6 text-[clamp(1.8rem,4.5vw,3rem)]">{registration.event.title}</h1>
              <div className="mt-4 space-y-2 border-y-2 border-ink/15 py-4 text-sm">
                <p className="flex justify-between gap-4">
                  <span className="text-ink/55">Name</span>
                  <span className="font-semibold">{registration.fullName}</span>
                </p>
                <p className="flex justify-between gap-4">
                  <span className="text-ink/55">Email</span>
                  <span className="font-mono text-xs">{maskEmail(registration.email)}</span>
                </p>
                <p className="flex justify-between gap-4">
                  <span className="text-ink/55">Status</span>
                  <span className="font-mono text-xs uppercase">{registration.status}</span>
                </p>
                <p className="flex justify-between gap-4">
                  <span className="text-ink/55">When</span>
                  <span className="text-right">{formatDateTime(registration.event.startsAt)} IST</span>
                </p>
                <p className="flex justify-between gap-4">
                  <span className="text-ink/55">Where</span>
                  <span className="text-right">{registration.event.venue || registration.event.location || "To be announced"}</span>
                </p>
              </div>

              {registration.status === "PENDING" ? (
                <div className="mt-4 flex items-start gap-2 border-2 border-ink bg-bone/60 p-3 text-sm">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    Your registration is awaiting organiser approval. Keep this confirmation ID — the team may contact
                    you at the email provided.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-ink/65">
                  Your seat is confirmed. Save this confirmation ID. The organising team may contact you with final
                  logistics.
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/events/${slug}`} className="btn btn-sm btn-primary">
                  Event details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/events" className="btn btn-sm">
                  More events
                </Link>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center font-mono text-[0.58rem] uppercase tracking-wider text-ink/45">
            Participant records are private. This page is unlisted and not indexed.
          </p>
        </div>
      </div>
    </section>
  );
}
