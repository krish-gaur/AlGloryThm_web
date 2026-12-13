import { NextResponse } from "next/server";
import { getSession, can } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { recordAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return new NextResponse("Unauthorised", { status: 401 });
  if (!(await can(session.user.role, "registrations.manage"))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  const status = url.searchParams.get("status");

  const registrations = await db.eventRegistration.findMany({
    where: {
      ...(eventId ? { eventId } : {}),
      ...(status && status !== "ALL" ? { status: status as never } : {}),
    },
    include: { event: { select: { title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: 10000,
  });

  const headers = [
    "Registration ID",
    "Event",
    "Full name",
    "Email",
    "Phone",
    "Organisation",
    "Designation",
    "LinkedIn",
    "Status",
    "Created at",
    "Answers",
  ];

  const rows = registrations.map((registration) => [
    registration.registrationCode,
    registration.event.title,
    registration.fullName,
    registration.email,
    registration.phone,
    registration.organization,
    registration.designation,
    registration.linkedinUrl,
    registration.status,
    registration.createdAt.toISOString(),
    JSON.stringify(registration.answers ?? {}),
  ]);

  await recordAudit({
    actor: session.user,
    action: "registration.export",
    entityType: "EventRegistration",
    entityId: eventId,
    summary: `Exported ${registrations.length} registration(s) to CSV`,
  });

  const csv = toCsv(headers, rows);
  const filename = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
