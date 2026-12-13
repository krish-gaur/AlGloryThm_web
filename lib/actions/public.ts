"use server";

import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  assertSameOrigin,
  clientMeta,
  enforceRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";
import {
  contactSchema,
  inquirySchema,
  registrationSchema,
} from "@/lib/validation";
import type { PublicFormState } from "@/lib/form-state";

function zodErrors(error: { issues: { path: (string | number)[]; message: string }[] }) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

function errorState(message: string, fieldErrors?: Record<string, string>): PublicFormState {
  return { status: "error", message, fieldErrors };
}

function registrationCode(): string {
  return `ALG-${randomBytes(6).toString("hex").toUpperCase()}`;
}

export async function submitRegistration(
  _prev: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  const slug = String(formData.get("eventSlug") ?? "");
  try {
    await assertSameOrigin();
    await enforceRateLimit("registration", 10, 3600);

    const event = await db.event.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: { fields: { orderBy: { order: "asc" } } },
    });
    if (!event) return errorState("This event is not available for registration.");

    const now = new Date();
    if (event.registrationStatus !== "OPEN") {
      return errorState("Registration is not open for this event.");
    }
    if (event.registrationOpensAt && now < event.registrationOpensAt) {
      return errorState("Registration has not opened yet.");
    }
    if (event.registrationClosesAt && now > event.registrationClosesAt) {
      return errorState("The registration deadline has passed.");
    }
    if (event.endsAt < now) return errorState("This event has already taken place.");

    const parsed = registrationSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phone: formData.get("phone") ?? "",
      organization: formData.get("organization") ?? "",
      designation: formData.get("designation") ?? "",
      linkedinUrl: formData.get("linkedinUrl") ?? "",
    });

    if (!parsed.success) {
      return errorState("Please check the highlighted fields.", zodErrors(parsed.error));
    }

    // Event-specific questions
    const answers: Record<string, string> = {};
    const customErrors: Record<string, string> = {};
    for (const field of event.fields) {
      const raw = formData.get(`field_${field.key}`);
      const value = typeof raw === "string" ? raw.trim() : "";
      if (field.required && !value) {
        customErrors[`field_${field.key}`] = `${field.label} is required.`;
        continue;
      }
      if (value) {
        const options = Array.isArray(field.options) ? (field.options as string[]) : [];
        if (field.type === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          customErrors[`field_${field.key}`] = "Enter a valid email address.";
        } else if (field.type === "URL" && !/^https?:\/\/[^\s]+$/i.test(value)) {
          customErrors[`field_${field.key}`] = "Enter a valid URL starting with http:// or https://.";
        } else if (field.type === "PHONE" && !/^[+()\-\s\d]{6,25}$/.test(value)) {
          customErrors[`field_${field.key}`] = "Enter a valid phone number.";
        } else if (field.type === "SELECT" && options.length > 0 && !options.includes(value)) {
          customErrors[`field_${field.key}`] = "Choose one of the listed options.";
        }
        answers[field.key] = value.slice(0, 2000);
      }
    }
    if (Object.keys(customErrors).length > 0) {
      return errorState("Please answer the event questions.", customErrors);
    }

    const existing = await db.eventRegistration.findUnique({
      where: { eventId_email: { eventId: event.id, email: parsed.data.email } },
    });
    if (existing) {
      return errorState("This email is already registered for this event.");
    }

    const meta = await clientMeta();
    const code = registrationCode();

    await db.$transaction(async (tx) => {
      // Serialise capacity checks per event to prevent overbooking.
      await tx.$queryRaw`SELECT "id" FROM "Event" WHERE "id" = ${event.id}::uuid FOR UPDATE`;

      if (event.capacity) {
        const taken = await tx.eventRegistration.count({
          where: { eventId: event.id, status: { in: ["PENDING", "APPROVED", "CHECKED_IN"] } },
        });
        if (taken >= event.capacity) {
          throw new CapacityError();
        }
      }

      await tx.eventRegistration.create({
        data: {
          registrationCode: code,
          eventId: event.id,
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          phone: parsed.data.phone ?? null,
          organization: parsed.data.organization ?? null,
          designation: parsed.data.designation ?? null,
          linkedinUrl: parsed.data.linkedinUrl ?? null,
          answers: answers as Prisma.InputJsonValue,
          status: event.approvalRequired ? "PENDING" : "APPROVED",
          ipHash: meta.ipHash,
          userAgent: meta.userAgent,
        },
      });
    });

    revalidatePath("/admin");
    revalidatePath("/admin/registrations");
    revalidatePath("/admin/events");
    redirect(`/events/${slug}/registered?code=${encodeURIComponent(code)}`);
  } catch (error) {
    if (error instanceof CapacityError) {
      return errorState("This event has reached capacity. Please contact the organisers.");
    }
    if (error instanceof RateLimitError) {
      return errorState(`Too many attempts. Please try again in ${error.retryAfterSeconds} seconds.`);
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return errorState("This email is already registered for this event.");
    }
    // Next.js redirect errors must propagate.
    if (error && typeof error === "object" && "digest" in error && String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("[registration] failed", error);
    return errorState("Something went wrong while registering. Please try again.");
  }
}

class CapacityError extends Error {}

export async function submitInquiry(
  _prev: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  try {
    await assertSameOrigin();
    await enforceRateLimit("inquiry", 5, 3600);

    const parsed = inquirySchema.safeParse({
      companyName: formData.get("companyName"),
      contactName: formData.get("contactName"),
      email: formData.get("email"),
      phone: formData.get("phone") ?? "",
      website: formData.get("website") ?? "",
      partnershipType: formData.get("partnershipType") || "CORPORATE",
      eventId: formData.get("eventId") ?? "",
      packageId: formData.get("packageId") ?? "",
      budget: formData.get("budget") ?? "",
      message: formData.get("message"),
    });

    if (!parsed.success) {
      return errorState("Please check the highlighted fields.", zodErrors(parsed.error));
    }

    const [event, pkg] = await Promise.all([
      parsed.data.eventId
        ? db.event.findFirst({ where: { id: parsed.data.eventId, status: "PUBLISHED" }, select: { id: true } })
        : Promise.resolve(null),
      parsed.data.packageId
        ? db.sponsorshipPackage.findFirst({ where: { id: parsed.data.packageId, isActive: true }, select: { id: true } })
        : Promise.resolve(null),
    ]);

    const meta = await clientMeta();
    await db.partnershipInquiry.create({
      data: {
        companyName: parsed.data.companyName,
        contactName: parsed.data.contactName,
        email: parsed.data.email,
        phone: parsed.data.phone ?? null,
        website: parsed.data.website ?? null,
        partnershipType: parsed.data.partnershipType,
        eventId: event?.id ?? null,
        packageId: pkg?.id ?? null,
        budget: parsed.data.budget ?? null,
        message: parsed.data.message,
        ipHash: meta.ipHash,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/leads");
    return {
      status: "success",
      message:
        "Thank you. Your partnership inquiry has been recorded and the team can now review it in the admin CRM.",
    };
  } catch (error) {
    if (error instanceof RateLimitError) {
      return errorState(`Too many submissions. Please try again in ${error.retryAfterSeconds} seconds.`);
    }
    console.error("[inquiry] failed", error);
    return errorState("Something went wrong while sending your inquiry. Please try again.");
  }
}

export async function submitContact(
  _prev: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  try {
    await assertSameOrigin();
    await enforceRateLimit("contact", 5, 3600);
    const parsed = contactSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    });
    if (!parsed.success) {
      return errorState("Please check the highlighted fields.", zodErrors(parsed.error));
    }
    const meta = await clientMeta();
    await db.contactMessage.create({
      data: { ...parsed.data, ipHash: meta.ipHash },
    });
    revalidatePath("/admin/contact");
    return { status: "success", message: "Message received. The team will respond using the details you provided." };
  } catch (error) {
    if (error instanceof RateLimitError) {
      return errorState(`Too many submissions. Please try again in ${error.retryAfterSeconds} seconds.`);
    }
    console.error("[contact] failed", error);
    return errorState("Something went wrong while sending your message. Please try again.");
  }
}

export async function subscribeNewsletter(): Promise<PublicFormState> {
  return errorState("Newsletter subscriptions are not enabled yet.");
}
