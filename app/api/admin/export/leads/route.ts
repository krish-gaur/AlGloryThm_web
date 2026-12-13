import { NextResponse } from "next/server";
import { getSession, can } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { recordAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return new NextResponse("Unauthorised", { status: 401 });
  if (!(await can(session.user.role, "leads.manage"))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status");

  const inquiries = await db.partnershipInquiry.findMany({
    where: status && status !== "ALL" ? { status: status as never } : {},
    include: {
      event: { select: { title: true } },
      package: { select: { name: true, priceInPaise: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 10000,
  });

  const headers = [
    "Company",
    "Contact",
    "Email",
    "Phone",
    "Website",
    "Partnership type",
    "Event",
    "Package",
    "Budget",
    "Status",
    "Message",
    "Internal notes",
    "Created at",
  ];

  const rows = inquiries.map((inquiry) => [
    inquiry.companyName,
    inquiry.contactName,
    inquiry.email,
    inquiry.phone,
    inquiry.website,
    inquiry.partnershipType,
    inquiry.event?.title ?? "",
    inquiry.package?.name ?? "",
    inquiry.budget,
    inquiry.status,
    inquiry.message,
    inquiry.internalNotes,
    inquiry.createdAt.toISOString(),
  ]);

  await recordAudit({
    actor: session.user,
    action: "lead.export",
    entityType: "PartnershipInquiry",
    entityId: null,
    summary: `Exported ${inquiries.length} partnership lead(s) to CSV`,
  });

  const csv = toCsv(headers, rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="partnership-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
